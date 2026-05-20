// src/automation.js — Automatización de Meta AI via Selenium ChromeDriver
// v4.1 — Corregido: Persistencia de login, limpieza segura de perfil, /video prefix robusto

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const { URL } = require('url');
const os = require('os');
const aiEngine = require('./ai-engine');

// ─── Estado global del driver ───────────────────────────
let driver = null;

// ─── Constantes de timing ────────────────────────────────
const VIDEO_GENERATION_TIMEOUT = 240000;  // 4 min max para generar video
const IMAGE_GENERATION_TIMEOUT = 60000;   // 1 min max para generar imagen
const POLL_INTERVAL = 2000;               // Chequear cada 2s
const LOG_INTERVAL = 15000;               // Log cada 15s
const DOWNLOAD_TIMEOUT = 120000;          // 2 min para descargar
const DOWNLOAD_RETRIES = 3;               // Reintentos de descarga
const MIN_VIDEO_SIZE = 10000;             // 10KB mínimo para video válido
const MAX_GENERATION_RETRIES = 3;         // Reintentar generación si sale imagen

// ─── Iniciar Chrome ──────────────────────────────────────
async function startChrome(logFn) {
  if (driver) {
    try {
      const handles = await driver.getAllWindowHandles();
      if (handles.length > 0) {
        logFn('Chrome ya está abierto');
        return { status: 'already_running' };
      }
    } catch (e) {
      driver = null;
    }
  }

  const log = logFn || console.log;
  const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
  const DOWNLOADS_DIR = path.join(os.homedir(), 'MetaStudio', 'downloads');
  const FLOW_TEMP_DIR = path.join(os.homedir(), 'MetaStudio', 'temp', 'flow');

  [DOWNLOADS_DIR, FLOW_TEMP_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');

  if (!fs.existsSync(chromeProfilePath)) {
    fs.mkdirSync(chromeProfilePath, { recursive: true });
  }

  log('Preparando perfil de Chrome...');

  // ─── Limpiar procesos y archivos de bloqueo (SingletonLock, etc) ───────────────────────────
  try {
    if (process.platform === 'win32') {
      try {
        const { execSync } = require('child_process');
        const escapedPath = chromeProfilePath.replace(/\\/g, '\\\\');
        const cmd = `wmic process where "name='chrome.exe' and commandline like '%${escapedPath}%'" get processid`;
        const output = execSync(cmd).toString();
        const pids = output.split('\n').map(l => l.trim()).filter(l => l && !isNaN(l) && l !== 'ProcessId');
        
        if (pids.length > 0) {
          log(`Detectados ${pids.length} procesos de Chrome bloqueando el perfil. Matando...`);
          pids.forEach(pid => {
            try { execSync(`taskkill /F /PID ${pid}`); } catch (e) {}
          });
          await new Promise(r => setTimeout(r, 2000));
        }
      } catch (e) {}
    }

    // Limpiar SOLO archivos de bloqueo para evitar perder el login
    const lockFiles = ['SingletonLock', 'SingletonSocket', 'lockfile'];
    lockFiles.forEach(f => {
      const p = path.join(chromeProfilePath, f);
      if (fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch (e) {}
      }
      const pDefault = path.join(chromeProfilePath, 'Default', f);
      if (fs.existsSync(pDefault)) {
        try { fs.unlinkSync(pDefault); } catch (e) {}
      }
    });
  } catch (e) {
    log(`Aviso: No se pudieron limpiar algunos bloqueos: ${e.message}`);
  }

  const options = new chrome.Options();
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--disable-gpu');
  options.addArguments('--remote-debugging-port=0');
  options.addArguments('--no-first-run');
  options.addArguments('--no-default-browser-check');
  options.addArguments('--disable-blink-features=AutomationControlled');
  options.addArguments(`--user-data-dir=${chromeProfilePath}`);
  options.addArguments('--profile-directory=Default');
  options.addArguments('--start-maximized');
  options.addArguments('--lang=es');
  options.excludeSwitches(['enable-automation']);
  options.addArguments('--disable-automation');

  options.setUserPreferences({
    'download.default_directory': path.join(homeDir, 'MetaStudio', 'downloads'),
    'download.prompt_for_download': false,
    'credentials_enable_service': true,
    'profile.password_manager_enabled': true
  });

  try {
    log('Iniciando ChromeDriver...');
    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    log('Cargando Meta AI...');
    await driver.get('https://www.meta.ai/');
    await driver.sleep(3000);

    const isReady = await checkMetaReady();
    if (isReady.ready) {
      log('Meta AI lista - Sesion activa detectada');
    } else {
      log('Sesion no detectada. Por favor, inicia sesion manualmente en la ventana de Chrome.');
    }

    return { status: 'started', ready: isReady.ready };

  } catch (e) {
    log(`Error iniciando Chrome: ${e.message}`);
    if (e.message.includes('user data directory is already in use')) {
      return { error: 'El perfil de Chrome esta bloqueado. Cierra todas las ventanas de Chrome de Meta Studio Pro.' };
    }
    throw e;
  }
}

// ─── Verificar si Meta AI está lista ────────────────────
async function checkMetaReady() {
  if (!driver) return { ready: false, reason: 'Chrome no iniciado' };

  try {
    const currentUrl = await driver.getCurrentUrl();
    const selectors = [
      'div[contenteditable="true"]',
      'textarea',
      'div[role="textbox"]',
    ];

    for (const selector of selectors) {
      try {
        const elements = await driver.findElements(By.css(selector));
        for (const el of elements) {
          if (await el.isDisplayed()) {
            return { ready: true, url: currentUrl };
          }
        }
      } catch (e) {}
    }

    return { ready: false, url: currentUrl };
  } catch (e) {
    return { ready: false, reason: e.message };
  }
}

// ─── Cerrar Chrome ──────────────────────────────────────
async function closeChrome() {
  if (driver) {
    try { await driver.quit(); } catch (e) {}
    driver = null;
  }
}

// ═══════════════════════════════════════════════════════════
//  FUNCIÓN PRINCIPAL: Ejecutar prompt y descargar video
// ═══════════════════════════════════════════════════════════

function rewriteSafePrompt(prompt, log) {
  if (log) log('Solicitando reescritura segura a ai-engine...');
  return aiEngine.rewriteSafePrompt(prompt);
}

async function executePromptInMeta(visualPrompt, mode, settings, downloadsDir, tempDir, sceneIndex, logFn, checkStop) {
  const log = logFn || console.log;
  const isStopped = checkStop || (() => false);

  if (!driver) {
    throw new Error('Chrome no esta iniciado. Abre Chrome primero.');
  }

  // ── Preparar el prompt final ──
  let finalPrompt = visualPrompt;

  // ── FACE-LOCK: Inyectar perfil de personaje para consistencia ──
  if (settings.characterProfile && !finalPrompt.toLowerCase().includes(settings.characterProfile.toLowerCase())) {
    log(`Face-Lock activado: Inyectando perfil "${settings.characterProfile}"`);
    finalPrompt = `Character: ${settings.characterProfile}, ${finalPrompt}`;
  }

  // Agregar estilo visual si no está incluido
  if (settings.stylePrompt && !finalPrompt.toLowerCase().includes(settings.stylePrompt.toLowerCase())) {
    finalPrompt = finalPrompt + ', ' + settings.stylePrompt;
  }

  // ══ MODO VIDEO: /video prefix ══
  if (mode === 'video') {
    if (!finalPrompt.trim().toLowerCase().startsWith('/video')) {
      finalPrompt = '/video vertical, 5 segundos, ' + finalPrompt.trim();
    } else if (!finalPrompt.toLowerCase().includes('5 segundo') && !finalPrompt.toLowerCase().includes('5s')) {
      finalPrompt = finalPrompt.replace(/^\/video\s*/i, '/video vertical, 5 segundos, ');
    }
    log(`Modo VIDEO activo`);
  }

  // ── Intentar generar con reintentos ──
  let lastError = null;
  let refusalCount = 0;

  for (let attempt = 1; attempt <= MAX_GENERATION_RETRIES + 1; attempt++) {
    if (isStopped()) throw new Error('STOP_REQUESTED');
    
    log(`[ESCENA ${sceneIndex + 1} - INTENTO ${attempt}] Iniciando...`);
    
    if (attempt > 1) {
      if (isStopped()) throw new Error('STOP_REQUESTED');
      log('Refrescando página (F5) por reintento...');
      await driver.navigate().refresh();
      await driver.sleep(10000);
    } else {
      try {
        const body = await driver.findElement(By.css('body'));
        await body.sendKeys(Key.ESCAPE);
        await driver.sleep(300);
      } catch (e) {}
    }

    try {
      const srcsBefore = await getMediaSrcs();
      log(`Escribiendo prompt: ${finalPrompt.substring(0, 50)}...`);
      const inputEl = await findInputField();
      if (!inputEl) throw new Error('No se encontro el campo de entrada.');

      await inputEl.click();
      await driver.sleep(300);
      await inputEl.sendKeys(Key.CONTROL, 'a');
      await inputEl.sendKeys(Key.BACK_SPACE);
      await driver.sleep(200);

      // Escribir el prompt
      if (finalPrompt.length > 500) {
        const chunks = finalPrompt.match(/.{1,200}/g) || [finalPrompt];
        for (const chunk of chunks) {
          await inputEl.sendKeys(chunk);
          await driver.sleep(100);
        }
      } else {
        await inputEl.sendKeys(finalPrompt);
      }
      await driver.sleep(500);
      await inputEl.sendKeys(Key.ENTER);
      
      // Boton enviar explícito
      try {
        const btn = await driver.findElement(By.css('button[aria-label*="Send" i], button[aria-label*="Enviar" i]'));
        await btn.click();
      } catch (e) {}

      log(`[ESCENA ${sceneIndex + 1}] Prompt enviado. Esperando contenido...`);

      if (mode === 'chat') {
        await waitForGenerationEnd(log);
        return null;
      }

      if (mode === 'image') {
        const imgSrc = await waitForNewImage(srcsBefore.images, IMAGE_GENERATION_TIMEOUT, log, isStopped);
        if (isStopped()) return 'stop';
        if (!imgSrc) throw new Error('Timeout esperando imagen');
        const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_${Date.now()}.png`);
        await downloadWithRetries(imgSrc, outputPath, log);
        return outputPath;
      }

      const result = await waitForNewVideoOrImage(srcsBefore, VIDEO_GENERATION_TIMEOUT, log, isStopped);
      if (result && result.type === 'stop') return 'stop';

      if (!result) {
        lastError = new Error('Timeout esperando video');
        continue;
      }

      if (result.type === 'refusal') {
        log(`[ESCENA ${sceneIndex + 1}] Bloqueo detectado. Intentando desbloqueo con "Continua Porfavor"...`);
        
        const unlocked = await tryContinueUnlock(log);
        if (unlocked) {
          log(`[ESCENA ${sceneIndex + 1}] Desbloqueo exitoso. Re-esperando video...`);
          const secondResult = await waitForNewVideoOrImage(srcsBefore, VIDEO_GENERATION_TIMEOUT / 2, log, isStopped);
          if (secondResult && secondResult.type === 'video') {
             const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_${Date.now()}.mp4`);
             await downloadWithRetries(secondResult.src, outputPath, log);
             return outputPath;
          }
        }

        log(`[ESCENA ${sceneIndex + 1}] El desbloqueo falló o no dio video. Re-escribiendo prompt de forma segura...`);
        finalPrompt = rewriteSafePrompt(finalPrompt, log);
        refusalCount++;
        continue;
      }

      if (result.type === 'image') {
        log('Se genero imagen en vez de video — reintentando...');
        lastError = new Error('Imagen en vez de video');
        continue;
      }

      // Tenemos video!
      const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_${Date.now()}.mp4`);
      await downloadWithRetries(result.src, outputPath, log);
      return outputPath;

    } catch (e) {
      log(`Error: ${e.message}`);
      lastError = e;
      if (e.message.includes('session') || e.message.includes('reachable')) throw e;
    }
  }
  throw lastError || new Error('Fallo generacion');
}

// ═══════════════════════════════════════════════════════════
//  MODO HÍBRIDO: Subir imagen y animar con prompt
// ═══════════════════════════════════════════════════════════

async function executeHybridPromptInMeta(imagePath, movementPrompt, downloadsDir, sceneIndex, logFn, checkStop) {
  const log = logFn || console.log;
  const isStopped = checkStop || (() => false);

  if (!driver) throw new Error('Chrome no esta iniciado');
  if (!fs.existsSync(imagePath)) throw new Error(`La imagen no existe: ${imagePath}`);

  log(`[ESCENA ${sceneIndex + 1}] Iniciando modo Híbrido...`);
  
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (isStopped()) throw new Error('STOP_REQUESTED');

    try {
      await driver.navigate().refresh();
      await driver.sleep(10000);

      const srcsBefore = await getMediaSrcs();
      
      // 1. Subir la imagen
      log('Subiendo imagen de Flow...');
      const fileInput = await driver.findElement(By.css('input[type="file"]'));
      await fileInput.sendKeys(imagePath);
      await driver.sleep(5000); // Esperar procesamiento de subida

      // 2. Escribir el prompt de movimiento (Guion)
      log(`Escribiendo prompt de movimiento: ${movementPrompt.substring(0, 50)}...`);
      const inputEl = await findInputField();
      if (!inputEl) throw new Error('No se encontro el campo de entrada');

      await inputEl.click();
      await inputEl.sendKeys(movementPrompt);
      await driver.sleep(500);
      await inputEl.sendKeys(Key.ENTER);

      log('Esperando animacion de Meta AI...');
      const result = await waitForNewVideoOrImage(srcsBefore, VIDEO_GENERATION_TIMEOUT, log, isStopped);
      
      if (result && result.type === 'video') {
        const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_hybrid.mp4`);
        await downloadWithRetries(result.src, outputPath, log);
        return outputPath;
      } else if (result && result.type === 'refusal') {
        log('Bloqueo detectado en modo Híbrido. Intentando desbloqueo...');
        await tryContinueUnlock(log);
        continue;
      }

    } catch (e) {
      log(`Error en modo Híbrido (intento ${attempt}): ${e.message}`);
      if (attempt === 3) throw e;
    }
  }
}

// ─── FUNCIONES AUXILIARES ──────────────────────────────────

async function findInputField() {
  const selectors = [
    'div[contenteditable="true"][aria-label*="Ask" i]',
    'div[contenteditable="true"][aria-label*="Preguntar" i]',
    'div[role="textbox"][contenteditable="true"]',
    'textarea[placeholder*="Ask" i]',
    'div[contenteditable="true"]'
  ];
  for (let i = 0; i < 10; i++) {
    for (const s of selectors) {
      try {
        const el = await driver.findElement(By.css(s));
        if (await el.isDisplayed()) return el;
      } catch (e) {}
    }
    await driver.sleep(1000);
  }
  return null;
}

async function getMediaSrcs() {
  const videos = new Set();
  const images = new Set();
  try {
    const vels = await driver.findElements(By.css('video'));
    for (const v of vels) {
      const s = await v.getAttribute('src');
      if (s) videos.add(s);
    }
    const iels = await driver.findElements(By.css('img[src*="fbcdn"], img[src*="scontent"]'));
    for (const img of iels) {
      const s = await img.getAttribute('src');
      if (s) images.add(s);
    }
  } catch (e) {}
  return { videos, images };
}

async function waitForNewVideoOrImage(known, timeout, log, isStopped) {
  const end = Date.now() + timeout;
  const checkStop = isStopped || (() => false);
  while (Date.now() < end) {
    if (checkStop()) return { type: 'stop' };
    // Deteccion de rechazo (MEJORADA)
    try {
      const refusal = await driver.executeScript(() => {
        const messages = Array.from(document.querySelectorAll('[role="article"], .message-content, div[dir="auto"]'));
        const lastMessages = messages.slice(-3); 
        const keywords = [
          'can\'t generate', 'no puedo generar', 'violates', 'vulnera', 'lo siento', 
          'i can\'t', 'safety', 'guidelines', 'normas', 'políticas', 'restrict',
          'no puedo cumplir', 'no estoy en condiciones', 'unfortuna'
        ];
        for (const msg of lastMessages) {
          const txt = msg.innerText.toLowerCase();
          if (keywords.some(k => txt.includes(k))) return 'safety';
        }
        return null;
      });
      if (refusal) return { type: 'refusal' };
    } catch (e) {}

    // Buscar video
    const current = await getMediaSrcs();
    for (const s of current.videos) {
      if (!known.videos.has(s)) return { type: 'video', src: s };
    }
    // Buscar imagen
    for (const s of current.images) {
      if (!known.images.has(s)) return { type: 'image', src: s };
    }

    await driver.sleep(POLL_INTERVAL);
  }
  return null;
}

async function downloadWithRetries(url, outputPath, log) {
  const axios = require('axios');
  
  for (let i = 0; i < DOWNLOAD_RETRIES; i++) {
    try {
      if (i > 0) await new Promise(r => setTimeout(r, 2000));

      log(`Descargando video (intento ${i + 1})...`);
      const response = await axios({
        url: url,
        method: 'GET',
        responseType: 'arraybuffer',
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://www.meta.ai/',
          'Origin': 'https://www.meta.ai'
        }
      });

      fs.writeFileSync(outputPath, response.data);

      if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 1000) {
        return;
      }
    } catch (e) {
      log(`Error en descarga (intento ${i + 1}): ${e.message}`);
      if (i === DOWNLOAD_RETRIES - 1) throw e;
    }
  }
}

async function waitForGenerationEnd(log) {
  await driver.sleep(5000);
}

async function waitForNewImage(known, timeout, log, isStopped) {
  const end = Date.now() + timeout;
  const checkStop = isStopped || (() => false);
  while (Date.now() < end) {
    if (checkStop()) return null;
    const current = await getMediaSrcs();
    for (const s of current.images) {
      if (!known.has(s)) return s;
    }
    await driver.sleep(POLL_INTERVAL);
  }
  return null;
}

async function tryContinueUnlock(log) {
  try {
    const inputEl = await findInputField();
    if (!inputEl) return false;

    await inputEl.click();
    await inputEl.sendKeys("Continua Porfavor", Key.ENTER);
    
    // Intentar clickear botón enviar si no se envió con enter
    try {
      const btn = await driver.findElement(By.css('button[aria-label*="Send" i], button[aria-label*="Enviar" i]'));
      await btn.click();
    } catch (e) {}
    
    await driver.sleep(3000);
    return true;
  } catch (e) {
    log(`Error en auto-desbloqueo: ${e.message}`);
    return false;
  }
}
// ═══════════════════════════════════════════════════════════
//  MODO FLOW: Generar imágenes automáticamente
// ═══════════════════════════════════════════════════════════

async function executeFlowGeneration(prompt, sceneIndex, logFn, checkStop) {
  const log = logFn || console.log;
  const isStopped = checkStop || (() => false);

  if (!driver) throw new Error('Chrome no esta iniciado');

  log(`[FLOW ESCENA ${sceneIndex + 1}] Iniciando generación...`);

  try {
    const url = 'https://labs.google/fx/es/tools/flow';
    let currentUrl = "";
    try { currentUrl = await driver.getCurrentUrl(); } catch(e) {}

    if (!currentUrl.includes('labs.google/fx')) {
      log('Navegando a Google Flow...');
      await driver.get(url);
      await driver.sleep(10000); 
    }

    // --- DETECTOR DE ACTIVIDAD INUSUAL ---
    const checkUnusual = async () => {
      const bodyText = await driver.findElement(By.css('body')).getText();
      if (bodyText.includes("unusual activity") || bodyText.includes("actividad inusual")) {
        log('⚠️ [ALERTA] Google detectó actividad inusual. Aplicando Modo Sigilo...');
        await driver.navigate().refresh();
        await driver.sleep(15000); // Espera larga estratégica
        return true;
      }
      return false;
    };

    if (await checkUnusual()) {
      log('Reintentando tras desbloqueo...');
    }

    // Pausa humana aleatoria antes de empezar (4-7 segundos)
    const humanDelay = Math.floor(Math.random() * 3000) + 4000;
    await driver.sleep(humanDelay);

    // 0. Click en "Nuevo Proyecto" (Detección estricta)
    try {
      const isActuallyInEditor = await driver.findElements(By.xpath("//button[.//i[contains(text(), 'arrow_forward')]]"));
      if (isActuallyInEditor.length === 0) {
        log('Buscando botón "Nuevo proyecto"...');
        const newProjectBtn = await driver.wait(until.elementLocated(By.xpath("//button[contains(., 'Nuevo proyecto') or contains(., 'New project')]")), 10000);
        await driver.executeScript("arguments[0].click();", newProjectBtn);
        await driver.sleep(5000);
      }
    } catch (e) {
      log('Continuando hacia el editor...');
    }

    // 1. Encontrar el cuadro de texto del prompt (el último de la página suele ser el correcto)
    const textboxes = await driver.wait(until.elementsLocated(By.css('div[contenteditable="true"][role="textbox"]')), 15000);
    const finalTextbox = textboxes[textboxes.length - 1]; 
    await finalTextbox.click();
    
    // Limpiar contenido previo
    await finalTextbox.sendKeys(Key.CONTROL, 'a');
    await finalTextbox.sendKeys(Key.BACK_SPACE);
    
    // Escribir prompt
    log(`Escribiendo prompt en Flow...`);
    await finalTextbox.sendKeys(prompt);
    await driver.sleep(1000);

    // 2. Click en Crear (Detección por múltiples vías: icono, texto, clase y posición)
    log('Haciendo clic en el botón de generación (flecha →)...');
    const createBtn = await driver.wait(until.elementLocated(By.xpath("//button[.//i[contains(text(), 'arrow_forward')] or @aria-label='Crear' or @aria-label='Create' or contains(@class, 'sc-e5032833-5')]")), 15000);
    
    // Asegurar visibilidad y hacer clic mediante JS si el clic normal falla
    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", createBtn);
    await driver.sleep(1000);
    try {
      await createBtn.click();
    } catch (e) {
      log('Clic normal falló, intentando clic por JavaScript...');
      await driver.executeScript("arguments[0].click();", createBtn);
    }

    // 3. Esperar a que la imagen esté lista
    log('Generando imagen en Flow...');
    let ready = false;
    const startTime = Date.now();
    const timeout = 60000;
    let imgPath = null;

    while (!ready && (Date.now() - startTime < timeout)) {
      if (isStopped()) throw new Error('STOP_REQUESTED');
      
      // Selector refinado para evitar el menú contextual (clic en la imagen, no en los botones)
      const images = await driver.findElements(By.css('img[src*="labs-flow-assets"], .sc-86d6817d-0 img'));
      
      if (images.length > 0) {
        log('Imagen detectada, capturando...');
        // Pequeña espera para que la imagen se renderice al 100%
        await driver.sleep(3000);
        
        // Simular clic para "abrir" o simplemente capturar el asset
        // Aquí es donde solía salir el menú. Ahora simplemente obtenemos el SRC.
        const src = await images[0].getAttribute('src');
        if (src && src.startsWith('http')) {
          ready = true;
          // Descargar la imagen
          const axios = require('axios');
          const response = await axios({ url: src, responseType: 'arraybuffer' });
          const fileName = `flow_${sceneIndex}_${Date.now()}.png`;
          imgPath = path.join(os.homedir(), 'MetaStudio', 'downloads', fileName);
          fs.writeFileSync(imgPath, response.data);
          log(`✅ Imagen descargada: ${fileName}`);
        }
      } else {
        await driver.sleep(2000);
      }
    }

    if (!imgPath) throw new Error('Timeout esperando imagen de Flow');

    // IMPORTANTE: Cerramos la pestaña de Flow o volvemos a Meta AI para la siguiente fase
    log('Finalizada fase Flow para esta escena. Preparando salto...');
    return imgPath;
  } catch (e) {
    if (e.message === 'STOP_REQUESTED') throw e;
    log(`Error en Flow: ${e.message}`);
    return null;
  }
}

async function waitForNewFileInDir(dir, timeout) {
  const startTime = Date.now();
  const initialFiles = fs.readdirSync(dir);

  while (Date.now() - startTime < timeout) {
    const currentFiles = fs.readdirSync(dir);
    const newFiles = currentFiles.filter(f => !initialFiles.includes(f) && !f.endsWith('.crdownload'));
    if (newFiles.length > 0) {
      return path.join(dir, newFiles[0]);
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  return null;
}


module.exports = {
  startChrome,
  closeChrome,
  checkMetaReady,
  executePromptInMeta,
  executeHybridPromptInMeta,
  executeFlowGeneration,
  refreshPage: () => driver && driver.navigate().refresh(),
  sendEscapeKey: async () => {
    try {
      const body = await driver.findElement(By.css('body'));
      await body.sendKeys(Key.ESCAPE);
    } catch (e) {}
  }
};
