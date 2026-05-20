// src/automation.js â€” AutomatizaciÃ³n de Meta AI via Selenium ChromeDriver
// v4.1 â€” Corregido: Persistencia de login, limpieza segura de perfil, /video prefix robusto

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const { URL } = require('url');
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);
const aiEngine = require('./ai-engine');

// â”€â”€â”€ Estado global del driver â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
let driver = null;

// â”€â”€â”€ Constantes de timing â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const VIDEO_GENERATION_TIMEOUT = 300000;  // 5 min max para generar video
const HYBRID_ANIM_TIMEOUT = 120000;       // 2 min max para animar imagen en modo hibrido
const IMAGE_GENERATION_TIMEOUT = 120000;  // 2 min max para generar imagen
const POLL_INTERVAL = 3000;               // Chequear cada 3s
const LOG_INTERVAL = 15000;               // Log cada 15s
const DOWNLOAD_TIMEOUT = 120000;          // 2 min para descargar
const DOWNLOAD_RETRIES = 3;               // Reintentos de descarga
const MIN_VIDEO_SIZE = 10000;             // 10KB mÃ­nimo para video vÃ¡lido
const MAX_GENERATION_RETRIES = 3;         // Reintentar generaciÃ³n si sale imagen

// â”€â”€â”€ Iniciar Chrome â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const MEDIA_STABLE_POLLS = 3;             // Confirmar media estable antes de descargar
const MIN_IMAGE_BYTES = 5000;             // 5KB mÃƒÂ­nimo para imagen vÃƒÂ¡lida

const MIN_FLOW_IMAGE_WIDTH = 700;         // Evitar thumbnails / previews pequenos
const MIN_FLOW_IMAGE_HEIGHT = 1100;       // Evitar verticales de baja calidad

async function startChrome(logFn) {
  if (driver) {
    try {
      const handles = await driver.getAllWindowHandles();
      if (handles.length > 0) {
        logFn('Chrome ya estÃ¡ abierto');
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

  // â”€â”€â”€ Limpiar procesos y archivos de bloqueo (SingletonLock, etc) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  try {
    if (process.platform === 'win32') {
      try {
        const { execSync } = require('child_process');
        const matchPath = chromeProfilePath.replace(/\\/g, '\\'); 
        // Usar PowerShell para encontrar y matar procesos de Chrome que usen nuestro perfil
        const psCmd = `gps chrome -ErrorAction SilentlyContinue | ? { (gwmi win32_process -filter "processid=$($_.id)").commandline -like "*${matchPath}*" } | stop-process -f`;
        execSync(`powershell -Command "${psCmd.replace(/"/g, '\\"')}"`, { stdio: 'ignore' });
        log('Procesos de Chrome bloqueantes eliminados via PowerShell.');
        await new Promise(r => setTimeout(r, 2000));
      } catch (e) {
        log(`Aviso: No se pudieron matar procesos via PowerShell: ${e.message}`);
      }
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
    try {
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;
    const halfWidth = Math.floor(width / 2);
    options.addArguments(`--window-size=${halfWidth},${height}`);
    options.addArguments(`--window-position=0,0`);
  } catch(e) {
    options.addArguments('--start-maximized');
  }
  options.addArguments('--lang=es');
  options.addArguments('--disable-infobars');
  options.addArguments('--disable-notifications');
  options.addArguments('--disable-popup-blocking');
  options.addArguments('--disable-features=InProductHelp');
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

    // Aplicar Modo Sigilo inicial
    await applyStealth();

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

// â”€â”€â”€ Aplicar Modo Sigilo (Stealth) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function applyStealth() {
  if (!driver) return;
  try {
    const stealthScript = `
      // 1. Borrar navigator.webdriver
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });

      // 2. Ocultar trazas de ChromeDriver
      window.chrome = { runtime: {} };
      
      // 3. Modificar lenguajes y plugins
      Object.defineProperty(navigator, 'languages', { get: () => ['es-ES', 'es', 'en-US', 'en'] });
      Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });

      // 4. Falsear WebGL para evitar fingerprinting bÃ¡sico
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) return 'Intel Inc.';
        if (parameter === 37446) return 'Intel(R) Iris(TM) Plus Graphics 640';
        return getParameter.apply(this, arguments);
      };
    `;
    await driver.executeScript(stealthScript);
  } catch (e) {}
}

// â”€â”€â”€ Verificar si Meta AI estÃ¡ lista â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

// â”€â”€â”€ Cerrar Chrome â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function closeChrome() {
  if (driver) {
    try { await driver.quit(); } catch (e) {}
    driver = null;
  }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  FUNCIÃ“N PRINCIPAL: Ejecutar prompt y descargar video
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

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

  // â”€â”€ Preparar el prompt final â”€â”€
  let finalPrompt = visualPrompt;

  // â”€â”€ FACE-LOCK: Inyectar perfil de personaje para consistencia â”€â”€
  if (settings.characterProfile && !finalPrompt.toLowerCase().includes(settings.characterProfile.toLowerCase())) {
    log(`Face-Lock activado: Inyectando perfil "${settings.characterProfile}"`);
    finalPrompt = `Character: ${settings.characterProfile}, ${finalPrompt}`;
  }

  // Agregar estilo visual si no estÃ¡ incluido
  if (settings.stylePrompt && !finalPrompt.toLowerCase().includes(settings.stylePrompt.toLowerCase())) {
    finalPrompt = finalPrompt + ', ' + settings.stylePrompt;
  }

  // â•â• MODO VIDEO: /video prefix â•â•
  if (mode === 'video') {
    if (!finalPrompt.trim().toLowerCase().startsWith('/video')) {
      finalPrompt = '/video vertical, 5 segundos, ' + finalPrompt.trim();
    } else if (!finalPrompt.toLowerCase().includes('5 segundo') && !finalPrompt.toLowerCase().includes('5s')) {
      finalPrompt = finalPrompt.replace(/^\/video\s*/i, '/video vertical, 5 segundos, ');
    }
    log(`Modo VIDEO activo`);
  }

  // â”€â”€ Intentar generar con reintentos â”€â”€
  let lastError = null;
  let refusalCount = 0;

  for (let attempt = 1; attempt <= MAX_GENERATION_RETRIES + 1; attempt++) {
    if (isStopped()) throw new Error('STOP_REQUESTED');
    
    log(`[ESCENA ${sceneIndex + 1} - INTENTO ${attempt}] Iniciando...`);
    
    if (attempt > 1) {
      if (isStopped()) throw new Error('STOP_REQUESTED');
      log('Limpiando estado de la página (sin F5)...');
      try {
        const body = await driver.findElement(By.css('body'));
        await body.sendKeys(Key.ESCAPE);
        await driver.sleep(500);
        await driver.executeScript('window.scrollTo(0,0);');
        await driver.sleep(1000);
      } catch(e) {}
      await applyStealth();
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
      } else if (!imgPath) {
        await inputEl.sendKeys(finalPrompt);
      }
      await driver.sleep(500);
      await inputEl.sendKeys(Key.ENTER);
      
      // Boton enviar explÃ­cito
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
        const imgResult = await waitForNewImageHQ(srcsBefore.images, IMAGE_GENERATION_TIMEOUT, log, isStopped);
        if (isStopped()) return 'stop';
        if (!imgResult) throw new Error('Timeout esperando imagen');
        const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_${Date.now()}.png`);
        // Intentar primero hover sobre la card para revelar botón de descarga nativo
        await tryHoverAndDownloadCard(imgResult.src, outputPath, downloadsDir, log);
        if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < MIN_IMAGE_BYTES) {
          await downloadWithRetries(imgResult.bestSrc || imgResult.src, outputPath, log);
        }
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

        log(`[ESCENA ${sceneIndex + 1}] El desbloqueo fallÃ³ o no dio video. Re-escribiendo prompt de forma segura...`);
        finalPrompt = rewriteSafePrompt(finalPrompt, log);
        refusalCount++;
        continue;
      }

      if (result.type === 'image') {
        log('Se genero imagen en vez de video â€” reintentando...');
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

async function generateStaticVideoFallback(imagePath, outputPath, log) {
  try {
    log('  [FALLBACK 100%] -> Generando video estático de respaldo usando FFmpeg...');
    let ffmpegCmd = 'ffmpeg';
    try {
      const ffmpegStatic = require('ffmpeg-static');
      if (ffmpegStatic) ffmpegCmd = `"${ffmpegStatic}"`;
    } catch(e) {}
    
    // Zoom in lento para simular parallax sutil
    const cmd = `${ffmpegCmd} -loop 1 -i "${imagePath}" -t 5 -vf "scale=8000:-1,zoompan=z='min(zoom+0.0015,1.5)':d=125:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=768x1376" -c:v libx264 -pix_fmt yuv420p -y "${outputPath}"`;
    await execAsync(cmd);
    log('  ✅ [FALLBACK] Video generado exitosamente (bypassed Meta AI).');
    return outputPath;
  } catch (err) {
    log('  -> Falló zoompan: ' + err.message + '. Usando estático puro...');
    try {
      let ffmpegCmd = 'ffmpeg';
      try { const ffmpegStatic = require('ffmpeg-static'); if (ffmpegStatic) ffmpegCmd = `"${ffmpegStatic}"`; } catch(e) {}
      const cmdBasic = `${ffmpegCmd} -loop 1 -i "${imagePath}" -t 5 -c:v libx264 -pix_fmt yuv420p -y "${outputPath}"`;
      await execAsync(cmdBasic);
      log('  ✅ [FALLBACK] Video estático generado.');
      return outputPath;
    } catch(e) {
      throw new Error('Fallo total al crear video de respaldo: ' + e.message);
    }
  }
}


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  MODO HÃBRIDO: Subir imagen y animar con prompt
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

// Acumulado de medios conocidos en el chat hibrido actual — se resetea por proyecto (sceneIndex===0)
let _hybridKnownMedia = { videos: new Set(), images: new Set() };

async function executeHybridPromptInMeta(imagePath, movementPrompt, downloadsDir, sceneIndex, logFn, checkStop, options = {}) {
  const log = logFn || console.log;
  const isStopped = checkStop || (() => false);

  if (!driver) throw new Error('Chrome no esta iniciado');
  if (!fs.existsSync(imagePath)) throw new Error(`La imagen no existe: ${imagePath}`);
  if (isStopped()) return null;

  try {
    // Primera escena del proyecto: navegar a Meta AI UNA VEZ y resetear medios conocidos
    if (sceneIndex === 0) {
      log('[ESCENA 1] Iniciando sesion hibrida en Meta AI...');
      _hybridKnownMedia = { videos: new Set(), images: new Set() };
      await driver.get('https://www.meta.ai/');
      await driver.sleep(5000);
      await applyStealth();
      // Esperar input visible
      for (let w = 0; w < 15; w++) {
        const inp = await findInputField();
        if (inp) break;
        await driver.sleep(1000);
      }
      // Registrar medios iniciales de la pagina como "conocidos"
      const initial = await getMediaSrcs();
      initial.videos.forEach(v => _hybridKnownMedia.videos.add(v));
      initial.images.forEach(i => _hybridKnownMedia.images.add(i));
    } else {
      log(`[ESCENA ${sceneIndex + 1}] Continuando en el mismo chat de Meta AI...`);
      await driver.sleep(3000); // pausa entre escenas
    }

    // 1. Subir imagen al chat actual
    log(`[ESCENA ${sceneIndex + 1}] Subiendo imagen...`);
    const fileInput = await driver.findElement(By.css('input[type="file"]'));
    await fileInput.sendKeys(imagePath);
    await driver.sleep(4000);
    await waitForUploadedImageReady(30000, log);

    // Registrar los medios que aparecen tras subir la imagen (la imagen subida misma)
    const afterUpload = await getMediaSrcs();
    afterUpload.videos.forEach(v => _hybridKnownMedia.videos.add(v));
    afterUpload.images.forEach(i => _hybridKnownMedia.images.add(i));

    // 2. Enviar prompt de animacion
    let safeAnimPrompt = movementPrompt && movementPrompt.length > 100
      ? movementPrompt.split(',')[0].trim() + ', 5 seconds'
      : (movementPrompt || 'slow zoom in, 5 seconds');

    log(`[ESCENA ${sceneIndex + 1}] Prompt: ${safeAnimPrompt.substring(0, 60)}...`);
    const inputEl = await findInputField();
    if (!inputEl) throw new Error('No se encontro el campo de entrada');

    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'}); arguments[0].focus();", inputEl);
    try { await inputEl.click(); } catch (_) {}
    await driver.sleep(500);
    await inputEl.sendKeys(Key.CONTROL, 'a');
    await inputEl.sendKeys(Key.BACK_SPACE);
    await driver.sleep(200);
    await inputEl.sendKeys(safeAnimPrompt);
    await driver.sleep(500);
    await inputEl.sendKeys(Key.ENTER);

    // Boton enviar como fallback
    try {
      const btn = await driver.findElement(By.css('button[aria-label*="Send" i], button[aria-label*="Enviar" i]'));
      await btn.click();
    } catch (e) {}

    // 3. Esperar 10s minimo antes de buscar nuevo video — Meta AI necesita tiempo para procesar
    log(`[ESCENA ${sceneIndex + 1}] Esperando que Meta AI procese el prompt...`);
    await driver.sleep(10000);

    // Tomar snapshot post-espera y sumar a conocidos (captura loading states, etc.)
    const afterWait = await getMediaSrcs();
    afterWait.videos.forEach(v => _hybridKnownMedia.videos.add(v));
    afterWait.images.forEach(i => _hybridKnownMedia.images.add(i));

    // 4. Detectar SOLO medios NUEVOS no vistos en este chat
    log(`[ESCENA ${sceneIndex + 1}] Esperando animacion de Meta AI...`);
    const knownSnapshot = {
      videos: new Set(_hybridKnownMedia.videos),
      images: new Set(_hybridKnownMedia.images)
    };
    const result = await waitForNewVideoOrImage(knownSnapshot, HYBRID_ANIM_TIMEOUT, log, isStopped);

    if (result && result.type === 'video') {
      const outputPath = path.join(downloadsDir, `scene_${String(sceneIndex + 1).padStart(2, '0')}_hybrid.mp4`);
      try {
        await downloadWithRetries(result.src, outputPath, log);
        await driver.sleep(2000);
        if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 50000) {
          log(`[ESCENA ${sceneIndex + 1}] Video OK (${(fs.statSync(outputPath).size / 1024).toFixed(0)} KB).`);
          // Marcar este video como conocido para que la siguiente escena no lo reclame
          _hybridKnownMedia.videos.add(result.src);
          return outputPath;
        }
        log(`[ESCENA ${sceneIndex + 1}] Archivo corrupto o vacio.`);
        try { fs.unlinkSync(outputPath); } catch (_) {}
      } catch (dlErr) {
        log(`[ESCENA ${sceneIndex + 1}] Descarga fallo: ${dlErr.message}`);
      }
    }

    if (result && result.type === 'stop') {
      log(`[ESCENA ${sceneIndex + 1}] Detenido por el usuario.`);
      return null;
    }

    log(`[ESCENA ${sceneIndex + 1}] No se detecto video (timeout).`);
    return null;

  } catch (e) {
    log(`[ESCENA ${sceneIndex + 1}] Error: ${e.message}`);
    return null;
  }
}

// ─── FUNCIONES AUXILIARES ──────────────────────────────────

async function findInputField() {
  const selectors = [
    'div[contenteditable="true"][aria-label*="Ask" i]',
    'div[contenteditable="true"][aria-label*="Preguntar" i]',
    'div[data-lexical-editor="true"]',
    'div[role="textbox"][contenteditable="true"]',
    'div[role="textbox"]',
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

async function tryContinueUnlock(log) {
  try {
    const inputEl = await findInputField();
    if (inputEl) {
      log('Enviando prompt de desbloqueo ("Please continue safely...")...');
      await inputEl.sendKeys("Please continue with a safe, subtle artistic animation, removing any restricted elements.");
      await driver.sleep(500);
      await inputEl.sendKeys(require('selenium-webdriver').Key.ENTER);
      await driver.sleep(5000);
      return true;
    }
  } catch (e) {
    if (log) log("  tryContinueUnlock falló: " + e.message);
  }
  return false;
}

function normalizeMediaSrc(src) {
  if (!src) return '';
  try {
    const parsed = new URL(src);
    return `${parsed.origin}${parsed.pathname}${parsed.search}`;
  } catch (e) {
    return String(src).split('#')[0];
  }
}

async function getMetaMediaSnapshot() {
  try {
    const snapshot = await driver.executeScript(() => {
      const normalize = (src) => {
        if (!src) return '';
        try {
          const parsed = new URL(src, window.location.href);
          return `${parsed.origin}${parsed.pathname}${parsed.search}`;
        } catch (e) {
          return String(src).split('#')[0];
        }
      };

      return {
        videos: Array.from(document.querySelectorAll('video')).map((video, index) => {
          const src = video.currentSrc || video.src || '';
          return {
            src,
            normalizedSrc: normalize(src),
            readyState: video.readyState || 0,
            width: video.videoWidth || video.clientWidth || 0,
            height: video.videoHeight || video.clientHeight || 0,
            index
          };
        }).filter(item => item.src),
        images: Array.from(document.querySelectorAll('img')).map((img, index) => {
          const src = img.currentSrc || img.src || '';
          return {
            src,
            normalizedSrc: normalize(src),
            complete: !!img.complete,
            width: img.naturalWidth || img.clientWidth || 0,
            height: img.naturalHeight || img.clientHeight || 0,
            index
          };
        }).filter(item => item.src)
      };
    });
    return snapshot || { videos: [], images: [] };
  } catch (e) {
    return { videos: [], images: [] };
  }
}

async function getMediaSrcs() {
  const snapshot = await getMetaMediaSnapshot();
  return {
    videos: new Set(snapshot.videos.map(v => v.src).filter(Boolean)),
    images: new Set(snapshot.images.map(i => i.src).filter(Boolean))
  };
}

async function waitForNewVideoOrImage(known, timeout, log, isStopped) {
  const checkStop = isStopped || (() => false);
  
  // Usar MutationObserver para detectar el video NI BIEN aparece en el DOM
  // Esto es 100% fiable — no depende de polling
  const observerPromise = driver.executeScript((knownSrcs, pollInterval) => {
    return new Promise((resolve) => {
      const knownSet = new Set(knownSrcs);
      const startTime = Date.now();
      
      // Primero: buscar videos YA existentes que no esten en known
      const checkExisting = () => {
        const videos = document.querySelectorAll('video');
        for (const v of videos) {
          const src = v.currentSrc || v.src || '';
          if (src && !knownSet.has(src) && src.length > 10) {
            resolve({ type: 'video', src: src });
            return true;
          }
        }
        // Tambien imagenes grandes
        const images = document.querySelectorAll('img');
        for (const img of images) {
          const src = img.currentSrc || img.src || '';
          if (src && !knownSet.has(src) && img.complete && img.naturalWidth > 400 && img.naturalHeight > 400) {
            resolve({ type: 'image', src: src });
            return true;
          }
        }
        return false;
      };
      
      if (checkExisting()) return;
      
      // Observer para DETECTAR nuevos elementos
      let found = false;
      const observer = new MutationObserver(() => {
        if (found) return;
        if (checkExisting()) {
          found = true;
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
      
      // Polling de respaldo cada N ms
      const poll = setInterval(() => {
        if (found) { clearInterval(poll); return; }
        if (checkExisting()) {
          found = true;
          observer.disconnect();
          clearInterval(poll);
        }
      }, pollInterval);
      
      // Timeout para evitar que la Promise se quede colgada
      setTimeout(() => {
        if (!found) {
          observer.disconnect();
          clearInterval(poll);
          resolve(null);
        }
      }, 180000); // 3 min max
    });
  }, [...known.videos, ...known.images].filter(Boolean), POLL_INTERVAL);
  
  // Esperar el resultado del observer o el timeout global
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    if (checkStop()) return { type: 'stop' };
    
    // Chequear si el observer ya encontro algo
    try {
      const result = await Promise.race([
        observerPromise,
        new Promise(r => setTimeout(() => r('timeout'), POLL_INTERVAL * 2))
      ]);
      if (result && result !== 'timeout' && (result.type === 'video' || result.type === 'image')) {
        log(`${result.type === 'video' ? 'Video' : 'Imagen'} detectado via MutationObserver.`);
        return result;
      }
    } catch (e) {
      // Si el script fallo, caer en polling tradicional
      break;
    }
    
    // Verificar que el observer no haya superado su timeout interno
    if (Date.now() - startTime > timeout) break;
  }
  
  // Fallback: polling tradicional si el observer fallo
  log('MutationObserver fallo o timeout, usando polling tradicional...');
  const end = Date.now() + timeout;
  const stability = new Map();
  let iterations = 0;
  while (Date.now() < end) {
    if (checkStop()) return { type: 'stop' };
    iterations++;
    
    const current = await getMetaMediaSnapshot();
    
    for (const video of current.videos) {
      if (known.videos.has(video.src)) continue;
      if (!video.src || video.src.length < 10) continue;
      const key = `video:${normalizeMediaSrc(video.src)}:${video.width || 0}x${video.height || 0}`;
      const count = (stability.get(key) || 0) + 1;
      stability.set(key, count);
      if (count >= MEDIA_STABLE_POLLS) return { type: 'video', src: video.src };
    }
    for (const image of current.images) {
      if (known.images.has(image.src)) continue;
      if (!image.complete || image.width < 200 || image.height < 200) continue;
      const key = `image:${normalizeMediaSrc(image.src)}:${image.width}x${image.height}`;
      const count = (stability.get(key) || 0) + 1;
      stability.set(key, count);
      if (count >= MEDIA_STABLE_POLLS && image.width > 400) return { type: 'image', src: image.src };
    }
    
    await driver.sleep(POLL_INTERVAL);
  }
  log(`Timeout tras ${iterations} iteraciones.`);
  return null;
}

async function downloadWithRetries(url, outputPath, log) {
  for (let i = 0; i < DOWNLOAD_RETRIES; i++) {
    try {
      if (i > 0) await new Promise(r => setTimeout(r, 2000));

      log(`Descargando media (intento ${i + 1})...`);
      const bytes = await downloadMediaWithBrowserSession(url, outputPath);
      const minBytes = /\.mp4(\?|$)/i.test(url) || /\.mp4$/i.test(outputPath) ? MIN_VIDEO_SIZE : MIN_IMAGE_BYTES;
      if (fs.existsSync(outputPath) && bytes >= minBytes) {
        return;
      }
      throw new Error(`Archivo demasiado pequeÃƒÂ±o (${bytes} bytes)`);
    } catch (e) {
      log(`Error en descarga (intento ${i + 1}): ${e.message}`);
      if (i === DOWNLOAD_RETRIES - 1) throw e;
    }
  }
}

async function downloadMediaWithBrowserSession(mediaUrl, outputPath) {
  const cookies = driver ? await driver.manage().getCookies() : [];
  const cookieStr = cookies.map(c => `${c.name}=${c.value}`).join('; ');

  return new Promise((resolve, reject) => {
    const parsed = new URL(mediaUrl);
    const client = parsed.protocol === 'http:' ? http : https;

    const req = client.get({
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      protocol: parsed.protocol,
      headers: {
        'Cookie': cookieStr,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
        'Referer': parsed.hostname.includes('meta.ai') || parsed.hostname.includes('fbcdn') || parsed.hostname.includes('scontent')
          ? 'https://www.meta.ai/'
          : 'https://labs.google/',
        'Accept': '*/*'
      }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, mediaUrl).toString();
        res.resume();
        return downloadMediaWithBrowserSession(nextUrl, outputPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(outputPath, buffer);
        resolve(buffer.length);
      });
    });

    req.on('error', reject);
    req.setTimeout(DOWNLOAD_TIMEOUT, () => {
      req.destroy(new Error('Timeout descarga'));
    });
  });
}

async function waitForUploadedImageReady(timeout, log) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try {
      const ready = await driver.executeScript(() => {
        const hasBusy = !!document.querySelector('[aria-busy="true"]');
        const fileInput = document.querySelector('input[type="file"]');
        const images = Array.from(document.querySelectorAll('img')).filter(img =>
          img.src &&
          !img.src.startsWith('data:') &&
          img.complete &&
          (img.naturalWidth || 0) >= 64 &&
          (img.naturalHeight || 0) >= 64
        );
        return !hasBusy && (!!fileInput || images.length > 0);
      });
      if (ready) return true;
    } catch (e) {}
    await driver.sleep(1000);
  }
  if (log) log('Aviso: la subida de imagen no confirmo estado listo, continuando con cautela...');
  return false;
}

async function waitForGenerationEnd(log) {
  await driver.sleep(5000);
}

async function waitForNewImage(known, timeout, log, isStopped) {
  const end = Date.now() + timeout;
  const checkStop = isStopped || (() => false);
  const stability = new Map();
  while (Date.now() < end) {
    if (checkStop()) return null;
    const current = await getMetaMediaSnapshot();
    for (const image of current.images) {
      if (known.has(image.src)) continue;
      if (!image.complete || image.width < 128 || image.height < 128) continue;
      const key = `image:${normalizeMediaSrc(image.src)}:${image.width}x${image.height}`;
      const count = (stability.get(key) || 0) + 1;
      stability.set(key, count);
      if (count >= MEDIA_STABLE_POLLS) return image.src;
    }
    await driver.sleep(POLL_INTERVAL);
  }
  return null;
}

// Versión mejorada que retorna { src, bestSrc } para descargar en alta calidad
async function waitForNewImageHQ(knownSet, timeout, log, isStopped) {
  const end = Date.now() + timeout;
  const checkStop = isStopped || (() => false);
  const stability = new Map();
  while (Date.now() < end) {
    if (checkStop()) return null;
    // Obtener snapshot con srcset para extraer URL de mayor resolución
    const hqSnapshot = await driver.executeScript(() => {
      const pickBestSrc = (img) => {
        if (img.srcset) {
          let bestW = 0, bestUrl = '';
          img.srcset.split(',').forEach(entry => {
            const parts = entry.trim().split(/\s+/);
            const url = parts[0];
            const w = parts[1] ? parseInt(parts[1].replace('w',''), 10) : 0;
            if (url && w > bestW) { bestW = w; bestUrl = url; }
          });
          if (bestUrl) return bestUrl;
        }
        if (img.currentSrc) return img.currentSrc;
        return img.src || '';
      };
      return Array.from(document.querySelectorAll('img'))
        .filter(img => img.src && !img.src.startsWith('data:') && img.complete &&
                       (img.naturalWidth || 0) >= 128 && (img.naturalHeight || 0) >= 128)
        .map(img => ({
          src: img.src,
          bestSrc: pickBestSrc(img),
          width: img.naturalWidth,
          height: img.naturalHeight,
          complete: img.complete
        }));
    });
    for (const image of (hqSnapshot || [])) {
      if (knownSet.has(image.src)) continue;
      const key = `image:${normalizeMediaSrc(image.src)}:${image.width}x${image.height}`;
      const count = (stability.get(key) || 0) + 1;
      stability.set(key, count);
      if (count >= MEDIA_STABLE_POLLS) return image;
    }
    await driver.sleep(POLL_INTERVAL);
  }
  return null;
}

// Intenta hacer hover sobre la card de imagen de Meta AI para revelar y clicar el botón de descarga nativo
async function tryHoverAndDownloadCard(imgSrc, outputPath, downloadsDir, log) {
  try {
    // Localizar el elemento imagen
    const allImgs = await driver.findElements(By.css('img'));
    let imgEl = null;
    for (const el of allImgs) {
      try {
        const src = await el.getAttribute('src');
        if (src === imgSrc) { imgEl = el; break; }
      } catch(e) {}
    }
    if (!imgEl) return false;

    await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", imgEl);
    await driver.sleep(300);

    // Hover sobre la imagen para revelar los botones de la card (corazón, reciclar, descarga, etc.)
    const actions = driver.actions({ async: true });
    await actions.move({ origin: imgEl }).perform();
    await driver.sleep(1000); // esperar que aparezcan los botones

    // Snapshot de archivos antes de descargar
    const filesBefore = new Set(fs.readdirSync(downloadsDir));

    // Buscar botón de descarga que apareció con el hover
    const clicked = await driver.executeScript(`
      const selectors = [
        '[aria-label*="download" i]',
        '[aria-label*="descargar" i]',
        '[aria-label*="Download image" i]',
        '[aria-label*="Descargar imagen" i]',
        '[title*="download" i]',
        '[title*="descargar" i]',
        'a[download]',
      ];
      for (const sel of selectors) {
        const btns = document.querySelectorAll(sel);
        for (const btn of btns) {
          if (btn && btn.offsetWidth > 0 && btn.offsetHeight > 0) {
            btn.click();
            return 'clicked:' + sel;
          }
        }
      }
      // Material icons de descarga
      const dlIcons = ['download', 'file_download', 'cloud_download', 'save_alt'];
      for (const btn of document.querySelectorAll('button, [role="button"]')) {
        const txt = (btn.innerText || '').trim();
        if (dlIcons.includes(txt) && btn.offsetWidth > 0) { btn.click(); return 'mat:' + txt; }
      }
      return null;
    `);

    if (clicked) {
      log(`  Card hover: botón descarga clicado (${clicked})`);
      // Esperar que el archivo aparezca
      const dlEnd = Date.now() + 15000;
      while (Date.now() < dlEnd) {
        await driver.sleep(400);
        const newFiles = fs.readdirSync(downloadsDir).filter(f =>
          !filesBefore.has(f) && !f.endsWith('.crdownload') &&
          (f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.webp'))
        );
        if (newFiles.length > 0) {
          const downloaded = path.join(downloadsDir, newFiles[0]);
          const size = fs.statSync(downloaded).size;
          if (size > MIN_IMAGE_BYTES) {
            if (downloaded !== outputPath) fs.renameSync(downloaded, outputPath);
            log(`  ✅ Imagen descargada via botón nativo de card (${Math.round(size/1024)}KB — calidad original)`);
            return true;
          }
        }
      }
    }
  } catch (e) {
    log(`  tryHoverAndDownloadCard falló: ${e.message}`);
  }
  return false;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  MODO FLOW: Generar imÃ¡genes automÃ¡ticamente
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

// Descarga imagen de Flow usando element.takeScreenshot() â€” imagen ya en memoria del browser
// Descarga imagen de Flow en ALTA CALIDAD - prioriza descarga HTTPS directa del recurso real.
// element.takeScreenshot() solo como ultimo recurso (captura resolucion de pantalla = baja calidad).
async function downloadFlowImage(imgUrl, outputPath, log) {
  // Metodo 1 (PRIMARIO): HTTPS directo con cookies de sesion - calidad original
  try {
    const allCookies = await driver.manage().getCookies();
    const cookieStr = allCookies.map(c => c.name + '=' + c.value).join('; ');

    const bytes = await new Promise((resolve, reject) => {
      const urlObj = new URL(imgUrl);
      const req = https.get({
        hostname: urlObj.hostname,
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
          'Cookie': cookieStr,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
          'Referer': 'https://labs.google/',
          'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          'Accept-Encoding': 'identity',
          'sec-fetch-dest': 'image',
          'sec-fetch-mode': 'no-cors',
          'sec-fetch-site': 'cross-site',
        }
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          return downloadFlowImage(res.headers.location, outputPath, log).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error('HTTP ' + res.statusCode));
        }
        const chunks = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          fs.writeFileSync(outputPath, buf);
          resolve(buf.length);
        });
      });
      req.on('error', reject);
      req.setTimeout(60000, () => { req.destroy(); reject(new Error('Timeout descarga')); });
    });

    if (bytes >= MIN_IMAGE_BYTES) {
      log('  (descargada via HTTPS directo - ' + Math.round(bytes / 1024) + 'KB, calidad original)');
      return bytes;
    }
    log('  HTTPS devolvio ' + bytes + 'B (muy pequeno), intentando fallback screenshot...');
  } catch (e) {
    log('  HTTPS directo fallo: ' + e.message + ' - intentando element screenshot...');
  }

  // Metodo 2 (FALLBACK): element screenshot - resolucion de pantalla
  try {
    const allImgs = await driver.findElements(By.css('img'));
    let targetEl = null;
    for (const el of allImgs) {
      const src = await el.getAttribute('src');
      if (src === imgUrl) { targetEl = el; break; }
    }
    if (targetEl) {
      await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", targetEl);
      await driver.sleep(300);
      const b64 = await targetEl.takeScreenshot();
      const buf = Buffer.from(b64, 'base64');
      if (buf.length > 5000) {
        fs.writeFileSync(outputPath, buf);
        log('  Fallback screenshot - resolucion de pantalla, calidad reducida');
        return buf.length;
      }
    }
  } catch (e) {
    log('  element.takeScreenshot tambien fallo: ' + e.message);
  }

  throw new Error('No se pudo descargar la imagen por ningun metodo');
}
async function executeFlowGeneration(prompt, sceneIndex, log, isStopped) {
  try {
    const isStoppedCb = isStopped || (() => false);

    // 0. Navegar a Flow SOLO si no estamos ya ahÃ­
    const currentUrl = await driver.getCurrentUrl();
    if (!currentUrl.includes('labs.google/fx')) {
      log('Navegando a Google Flow...');
      await driver.get('https://labs.google/fx/es/tools/flow');
      await driver.sleep(2500);
    }

    // 1. Solo crear nuevo proyecto en la PRIMERA escena (sceneIndex === 0)
    //    o si NO estamos dentro de un proyecto activo
    const urlNow = await driver.getCurrentUrl();
    const inProject = /\/project\/[a-zA-Z0-9_-]+/.test(urlNow);

    if (!inProject) {
      log('Buscando botÃ³n "Nuevo proyecto"...');
      try {
        const newBtn = await driver.wait(
          until.elementLocated(By.xpath(
            "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'nuevo proyecto')" +
            " or contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'new project')" +
            " or contains(@aria-label, 'Nuevo') or contains(@aria-label, 'New')]"
          )), 8000
        );
        await driver.executeScript("arguments[0].scrollIntoView(); arguments[0].click();", newBtn);
        await driver.sleep(1500);
      } catch (e) {
        log('No se hallÃ³ botÃ³n de nuevo proyecto, usando editor actual...');
      }
    } else {
      log(`Reutilizando proyecto activo para escena ${sceneIndex + 1}...`);
    }

    // 2. Localizar el cuadro de texto
    let target = null;
    try {
      target = await driver.wait(
        until.elementLocated(By.css('div[contenteditable="true"], [role="textbox"], textarea')), 8000
      );
    } catch (e) {
      throw new Error('Cuadro de texto de Flow no encontrado');
    }

    // 3. Capturar snapshot de imÃ¡genes ANTES de generar (todos los dominios)
    const knownSrcs = await driver.executeScript(`
      return Array.from(document.querySelectorAll('img'))
        .map(i => i.src)
        .filter(src => src && !src.startsWith('data:') && !src.startsWith('chrome-extension:'));
    `);

    // 4. Escribir el prompt
    log(`Enviando prompt (Escena ${sceneIndex + 1})...`);
    const finalPrompt = prompt + ", single frame, one single image, no multi-panel, no storyboard, no comic strip, no grid";

    // Esperar a que el campo sea interactable (hasta 10s)
    for (let w = 0; w < 20; w++) {
      try {
        await driver.executeScript(
          "arguments[0].scrollIntoView({block:'center'}); arguments[0].focus();", target
        );
        await driver.sleep(200);
        const hasFocus = await driver.executeScript(
          "return document.activeElement === arguments[0] || arguments[0].contains(document.activeElement);", target
        );
        if (hasFocus) break;
        await driver.executeScript("arguments[0].click();", target);
        await driver.sleep(300);
      } catch(e) { await driver.sleep(500); }
    }

    // Limpiar campo y escribir (SIN tocar innerText â€” rompe el estado de React)
    await target.sendKeys(Key.CONTROL, 'a');
    await driver.sleep(100);
    await target.sendKeys(Key.BACK_SPACE);
    await driver.sleep(150);

    const chunks = finalPrompt.match(/.{1,200}/g) || [finalPrompt];
    for (const chunk of chunks) {
      await target.sendKeys(chunk);
      await driver.sleep(30);
    }
    await driver.sleep(400);

    const checkLen = await driver.executeScript("return arguments[0].innerText.length;", target);
    log(`Prompt inyectado (${checkLen} chars).`);

    // 5. Enviar â€” Selenium Actions (click nativo real que React sÃ­ escucha)
    log('Buscando botÃ³n de envÃ­o en Flow...');
    let sendBtn = null;
    const btnSelectors = [
      "//button[not(@disabled) and (.//text()='arrow_forward' or contains(.,'arrow_forward'))]",
      "//button[not(@disabled) and (contains(translate(@aria-label,'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'create') or contains(translate(@aria-label,'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'send') or contains(translate(@aria-label,'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'generate') or contains(translate(@aria-label,'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'crear'))]",
    ];

    for (let w = 0; w < 10 && !sendBtn; w++) {
      for (const xp of btnSelectors) {
        try {
          const els = await driver.findElements(By.xpath(xp));
          for (const el of els) {
            if (await el.isDisplayed()) { sendBtn = el; break; }
          }
        } catch (e) {}
        if (sendBtn) break;
      }
      if (!sendBtn) await driver.sleep(500);
    }

    if (sendBtn) {
      try {
        await driver.executeScript("arguments[0].scrollIntoView({block:'center'});", sendBtn);
        await driver.sleep(200);
        const actions = driver.actions({ async: true });
        await actions.move({ origin: sendBtn }).click().perform();
        log('âœ… BotÃ³n enviado via Selenium Actions (click nativo).');
      } catch (actErr) {
        log(`âš ï¸ Actions fallÃ³ â€” usando WebElement.click()...`);
        try {
          await sendBtn.click();
          log('âœ… WebElement.click() ejecutado.');
        } catch (wce) {
          await driver.executeScript(`
            const el = arguments[0];
            ['mousedown','mouseup','click'].forEach(evt =>
              el.dispatchEvent(new MouseEvent(evt, { bubbles: true, cancelable: true, view: window }))
            );
          `, sendBtn);
          log('âœ… MouseEvent dispatch ejecutado.');
        }
      }
    } else {
      log('âš ï¸ BotÃ³n no localizado â€” disparando Enter via KeyboardEvent...');
      await driver.executeScript(`
        const el = arguments[0];
        ['keydown','keypress','keyup'].forEach(type =>
          el.dispatchEvent(new KeyboardEvent(type, { key:'Enter', code:'Enter', keyCode:13, bubbles:true, cancelable:true }))
        );
      `, target);
      await driver.sleep(300);
      await target.sendKeys(Key.ENTER);
      log('Fallback Enter enviado.');
    }

    // 6. Esperar generaciÃ³n completa y descargar via botÃ³n nativo de Flow
    log('Generando...');
    const startTime = Date.now();
    const timeout = 120000;
    let imgPath = null;
    let pollCount = 0;
    const dlAttempts = {}; // cuenta intentos fallidos por URL
    let stableFlowKey = null;
    let stableFlowCount = 0;

    // Directorio de descarga del browser (configurado en startChrome)
    const BROWSER_DL_DIR = path.join(os.homedir(), 'MetaStudio', 'downloads');
    if (!fs.existsSync(BROWSER_DL_DIR)) fs.mkdirSync(BROWSER_DL_DIR, { recursive: true });

    // Snapshot de archivos existentes para detectar el nuevo
    const filesBefore = new Set(fs.readdirSync(BROWSER_DL_DIR));

    while (!imgPath && (Date.now() - startTime < timeout)) {
      if (isStoppedCb()) throw new Error('STOP_REQUESTED');
      pollCount++;

      // â”€â”€ A. Detectar nueva imagen: buscar por URL nueva, hacer scroll para cargar, esperar complete
      const genDone = await driver.executeScript(`
        try {
          const known = arguments[0];

          // Sin aria-busy activo
          if (document.querySelector('[aria-busy="true"]')) return { done: false, reason: 'busy' };

          // Detectar bloqueo de actividad inusual â€” parar inmediatamente
          const pageText = document.body.innerText || '';
          if (pageText.includes('unusual activity') || pageText.includes('actividad inusual') || pageText.includes('Help Center')) {
            return { done: false, reason: 'UNUSUAL_ACTIVITY' };
          }

          // Sin progreso visible
          const bodyTxt = pageText;
          if (/\\b\\d{1,3}%/.test(bodyTxt) && !/\\b100%/.test(bodyTxt)) return { done: false, reason: 'pct' };
          if (/generating|generando/i.test(bodyTxt)) return { done: false, reason: 'gen_text' };

          // Buscar CUALQUIER img nueva por URL (sin restricciÃ³n de tamaÃ±o â€” lazy load = 0px inicialmente)
          const allImgs = Array.from(document.querySelectorAll('img'));
          const newImgs = allImgs.filter(img =>
            img.src &&
            !img.src.startsWith('data:') &&
            !img.src.startsWith('chrome-extension:') &&
            !known.includes(img.src)
          );

          if (newImgs.length === 0) return { done: false, reason: 'no_new_img' };

          const pickBestSrc = (img) => {
            const candidates = [];
            if (img.currentSrc) candidates.push(img.currentSrc);
            if (img.src) candidates.push(img.src);
            if (img.srcset) {
              img.srcset.split(',').forEach(entry => {
                const clean = entry.trim().split(/\s+/)[0];
                if (clean) candidates.push(clean);
              });
            }
            return candidates[candidates.length - 1] || img.currentSrc || img.src || '';
          };

          // Ordenar: priorizar las que ya tienen dimensiÃ³n; si todas=0, tomar la Ãºltima (mÃ¡s reciente)
          newImgs.sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));
          const best = newImgs[0].naturalWidth > 0 ? newImgs[0] : newImgs[newImgs.length - 1];

          // Scroll para forzar lazy loading del browser
          try { best.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch(e) {}

          // Si aÃºn no cargÃ³ (lazy), esperar siguiente poll
          if (!best.complete) return { done: false, reason: 'loading' };
          if (best.naturalWidth < 50) return { done: false, reason: 'too_small_' + best.naturalWidth };
          if (best.naturalWidth < arguments[1] || best.naturalHeight < arguments[2]) {
            return { done: false, reason: 'low_res_' + best.naturalWidth + 'x' + best.naturalHeight };
          }

          return {
            done: true,
            imgSrc: best.src,
            bestDownloadSrc: pickBestSrc(best),
            imgW: best.naturalWidth,
            imgH: best.naturalHeight
          };
        } catch(e) { return { done: false, reason: e.message }; }
      `, knownSrcs, MIN_FLOW_IMAGE_WIDTH, MIN_FLOW_IMAGE_HEIGHT);


      // Log cada ~10s
      if (pollCount % 33 === 1) {
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        log(`[${elapsed}s] Esperando nueva imagen... (${genDone.reason || 'ok'})`);
      }

      // Bloqueo de actividad inusual â€” fallar esta escena y seguir con la siguiente
      if (genDone.reason === 'UNUSUAL_ACTIVITY') {
        log('âš ï¸ Flow detectÃ³ actividad inusual. Pausando 30s y pasando a siguiente escena...');
        await driver.sleep(30000);
        throw new Error('Flow bloqueÃ³ por actividad inusual');
      }

      if (!genDone.done) {
        stableFlowKey = null;
        stableFlowCount = 0;
        await driver.sleep(300);
        continue;
      }

      log(`âœ… Nueva imagen lista (${genDone.imgW}x${genDone.imgH}) â€” descargando...`);

      // â”€â”€ B. Encontrar el elemento de la imagen y hacer hover para revelar botones
      const currentFlowKey = `${genDone.imgSrc}|${genDone.imgW}x${genDone.imgH}`;
      if (stableFlowKey === currentFlowKey) {
        stableFlowCount++;
      } else {
        stableFlowKey = currentFlowKey;
        stableFlowCount = 1;
      }

      if (stableFlowCount < MEDIA_STABLE_POLLS) {
        await driver.sleep(700);
        continue;
      }

      log(`Nueva imagen lista (${genDone.imgW}x${genDone.imgH}) - descargando...`);

      let newImgEl = null;
      try {
        const imgEls = await driver.findElements(By.css('img'));
        for (const el of imgEls) {
          const src = await el.getAttribute('src');
          if (src === genDone.imgSrc) { newImgEl = el; break; }
        }
        if (newImgEl) {
          await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", newImgEl);
          await driver.sleep(300);
          // Hover sobre la imagen para revelar botones de acciÃ³n del card
          const actions = driver.actions({ async: true });
          await actions.move({ origin: newImgEl }).perform();
          await driver.sleep(800); // esperar que los botones aparezcan
        }
      } catch (e) { log(`âš ï¸ Hover fallÃ³: ${e.message}`); }

      // â”€â”€ C. Buscar botÃ³n de descarga (hover revela botones de acciÃ³n del card)
      if (!imgPath && (genDone.bestDownloadSrc || genDone.imgSrc)) {
        try {
          log('  Intentando descarga directa del recurso real...');
          const targetName = `scene_${String(sceneIndex + 1).padStart(2, '0')}.png`;
          const targetPath = path.join(BROWSER_DL_DIR, targetName);
          const size = await downloadFlowImage(genDone.bestDownloadSrc || genDone.imgSrc, targetPath, log);
          if (size > MIN_IMAGE_BYTES) {
            imgPath = targetPath;
            log(`Escena ${sceneIndex + 1} guardada via recurso directo: ${targetName} (${Math.round(size / 1024)}KB)`);
          }
        } catch (e) {
          log(`  Recurso directo fallo: ${e.message}`);
        }
      }

      const clickedBtn = await driver.executeScript(`
        // Selectores ESPECÃFICOS de descarga (evitar botones genÃ©ricos de save/guardar proyecto)
        const selectors = [
          '[aria-label*="download" i]',
          '[aria-label*="descargar imagen" i]',
          '[aria-label*="download image" i]',
          '[title*="download" i]',
          '[title*="descargar" i]',
          'a[download]',
        ];
        for (const sel of selectors) {
          const all = document.querySelectorAll(sel);
          for (const btn of all) {
            if (btn && btn.offsetWidth > 0) { btn.click(); return 'btn:' + sel; }
          }
        }
        // Ãconos Material EXACTOS de descarga (no 'save' que puede ser guardar proyecto)
        const dlIcons = ['download', 'file_download', 'cloud_download'];
        const allBtns = Array.from(document.querySelectorAll('button, [role="button"]'));
        for (const btn of allBtns) {
          const txt = btn.innerText?.trim();
          if (txt && dlIcons.includes(txt) && btn.offsetWidth > 0) { btn.click(); return 'mat_icon:' + txt; }
        }
        // DiagnÃ³stico
        const visible = allBtns
          .filter(b => b.offsetWidth > 0 && b.offsetHeight > 0)
          .map(b => (b.getAttribute('aria-label') || b.innerText?.trim() || '').substring(0, 40))
          .filter(t => t).slice(0, 15);
        return 'NO_BTN|' + visible.join('|');
      `);

      let clickedBtnFinal = clickedBtn;
      if ((!clickedBtnFinal || clickedBtnFinal.startsWith('NO_BTN')) && newImgEl) {
        try {
          clickedBtnFinal = await driver.executeScript(`
            const img = arguments[0];
            let scope = img;
            for (let i = 0; i < 6 && scope; i++) {
              const selectors = [
                '[aria-label*="download" i]',
                '[aria-label*="descargar imagen" i]',
                '[aria-label*="download image" i]',
                '[title*="download" i]',
                '[title*="descargar" i]',
                'a[download]',
              ];
              for (const sel of selectors) {
                const all = scope.querySelectorAll ? scope.querySelectorAll(sel) : [];
                for (const btn of all) {
                  if (btn && btn.offsetWidth > 0 && btn.offsetHeight > 0) {
                    btn.click();
                    return 'scoped:' + sel;
                  }
                }
              }
              scope = scope.parentElement;
            }
            return null;
          `, newImgEl);
        } catch (e) {}
      }
      if (!imgPath && clickedBtnFinal && !clickedBtnFinal.startsWith('NO_BTN')) {
        log(`  BotÃ³n clicado: ${clickedBtn} â€” esperando archivo...`);
        log(`  Boton clicado: ${clickedBtnFinal} - esperando archivo...`);
        const dlWaitStart = Date.now();
        while (Date.now() - dlWaitStart < 20000) {
          await driver.sleep(400);
          const filesNow = fs.readdirSync(BROWSER_DL_DIR);
          const newFiles = filesNow.filter(f =>
            !filesBefore.has(f) && !f.endsWith('.crdownload') &&
            (f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.webp'))
          );
          if (newFiles.length > 0) {
            const downloaded = path.join(BROWSER_DL_DIR, newFiles[0]);
            const size = fs.statSync(downloaded).size;
            if (size > 5000) {
              const targetName = `scene_${String(sceneIndex + 1).padStart(2, '0')}.png`;
              imgPath = path.join(BROWSER_DL_DIR, targetName);
              if (downloaded !== imgPath) fs.renameSync(downloaded, imgPath);
              log(`âœ… Escena ${sceneIndex + 1} guardada: ${targetName} (${Math.round(size / 1024)}KB)`);
              break;
            }
          }
        }
      } else {
        // DiagnÃ³stico: mostrar quÃ© botones existen en la pÃ¡gina
        log(`âš ï¸ BotÃ³n descarga no encontrado. Botones visibles: ${(clickedBtn || '').replace('NO_BTN|', '')}`);
      }

      // â”€â”€ D. Fallback: Node.js https con cookies (descarga directa sin CORS)
      if (!imgPath && (genDone.bestDownloadSrc || genDone.imgSrc)) {
        try {
          log('  Intentando descarga via Node https...');
          const targetName = `scene_${String(sceneIndex + 1).padStart(2, '0')}.png`;
          const targetPath = path.join(BROWSER_DL_DIR, targetName);
          const size = await downloadFlowImage(genDone.bestDownloadSrc || genDone.imgSrc, targetPath, log);
          if (size > 1000) {  // threshold bajo: acepta incluso imÃ¡genes pequeÃ±as
            imgPath = targetPath;
            log(`âœ… Escena ${sceneIndex + 1} guardada via https: ${targetName} (${Math.round(size / 1024)}KB)`);
          } else {
            log(`  âš ï¸ https: archivo muy pequeÃ±o (${size}B), puede ser pÃ¡gina de error`);
          }
        } catch (e) {
          log(`  âš ï¸ https fallÃ³: ${e.message}`);
        }
      }

      // â”€â”€ E. Ãšltimo recurso: element screenshot (baja calidad pero algo)
      if (!imgPath && newImgEl && false) {
        try {
          log('  Ãšltimo recurso: element screenshot...');
          const b64 = await newImgEl.takeScreenshot();
          const buf = Buffer.from(b64, 'base64');
          if (buf.length > 5000) {
            const targetName = `scene_${String(sceneIndex + 1).padStart(2, '0')}.png`;
            imgPath = path.join(BROWSER_DL_DIR, targetName);
            fs.writeFileSync(imgPath, buf);
            log(`âœ… Escena ${sceneIndex + 1} guardada via screenshot: ${targetName} (${Math.round(buf.length / 1024)}KB)`);
          }
        } catch (e) { log(`  âš ï¸ Screenshot fallÃ³: ${e.message}`); }
      }

      if (!imgPath) {
        if (genDone.imgSrc) {
          const key = genDone.imgSrc.split('?')[0];
          dlAttempts[key] = (dlAttempts[key] || 0) + 1;
          if (dlAttempts[key] >= 5) {
            log(`  âš ï¸ URL fallida ${dlAttempts[key]}x â€” descartando.`);
            knownSrcs.push(key);
          }
        }
        await driver.sleep(300);
      }
    }




    if (!imgPath) throw new Error('Timeout esperando imagen de Flow');
    return imgPath;


  } catch (e) {
    if (e.message === 'STOP_REQUESTED') throw e;
    log(`Error Flow: ${e.message}`);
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


