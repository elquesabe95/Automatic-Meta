const fs = require('fs');
const file = 'c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js';
let code = fs.readFileSync(file, 'utf8');

const oldFn = `async function executeHybridPromptInMeta(imagePath, movementPrompt, downloadsDir, sceneIndex, logFn, checkStop, options = {}) {\r\n  const log = logFn || console.log;\r\n  const isStopped = checkStop || (() => false);\r\n\r\n  if (!driver) throw new Error('Chrome no esta iniciado');\r\n  if (!fs.existsSync(imagePath)) throw new Error(\`La imagen no existe: \${imagePath}\`);\r\n  if (isStopped()) return null;\r\n\r\n  log(\`[ESCENA \${sceneIndex + 1}] Modo Hibrido — navegando a Meta AI...\`);\r\n\r\n  try {\r\n    // Navegar SIEMPRE a Meta AI fresco entre escenas para limpiar el DOM y el historial del chat\r\n    await driver.get('https://www.meta.ai/');\r\n    await driver.sleep(5000);\r\n    await applyStealth();\r\n    // Esperar a que el campo de entrada este visible antes de subir la imagen\r\n    for (let w = 0; w < 10; w++) {\r\n      const inp = await findInputField();\r\n      if (inp) break;\r\n      await driver.sleep(1000);\r\n    }\r\n    // 1. Subir imagen\r\n    log('Subiendo imagen...');\r\n    const fileInput = await driver.findElement(By.css('input[type="file"]'));\r\n    await fileInput.sendKeys(imagePath);\r\n    await driver.sleep(5000);\r\n    await waitForUploadedImageReady(30000, log);\r\n\r\n    // Capturar los elementos multimedia del DOM después de subir la imagen\r\n    // Esto asegura que la imagen recién subida ya esté registrada en known.images (srcsBefore.images)\r\n    // y no sea detectada erróneamente como un nuevo elemento generado.\r\n    const srcsBefore = await getMediaSrcs();\r\n    \r\n    // 2. Prompt corto\r\n    let safeAnimPrompt = movementPrompt && movementPrompt.length > 100 \r\n      ? movementPrompt.split(',')[0].trim() + ', 5 seconds'\r\n      : (movementPrompt || 'slow zoom in, 5 seconds');\r\n\r\n    log(\`Prompt: \${safeAnimPrompt.substring(0, 60)}...\`);\r\n    const inputEl = await findInputField();\r\n    if (!inputEl) throw new Error('No se encontro el campo de entrada');\r\n\r\n    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'}); arguments[0].focus();", inputEl);\r\n    try { await inputEl.click(); } catch (_) {}\r\n    await driver.sleep(500);\r\n    \r\n    // Limpiar input por si acaso\r\n    await inputEl.sendKeys(Key.CONTROL, 'a');\r\n    await inputEl.sendKeys(Key.BACK_SPACE);\r\n    await driver.sleep(200);\r\n\r\n    await inputEl.sendKeys(safeAnimPrompt);\r\n    await driver.sleep(500);\r\n    await inputEl.sendKeys(Key.ENTER);\r\n    \r\n    // Boton enviar explicito como fallback\r\n    try {\r\n      const btn = await driver.findElement(By.css('button[aria-label*="Send" i], button[aria-label*="Enviar" i]'));\r\n      await btn.click();\r\n    } catch (e) {}\r\n\r\n    // Esperar minimo 10s para que Meta AI empiece a procesar antes de detectar medios\r\n    // Esto evita detectar videos fantasma del DOM anterior\r\n    log('Esperando que Meta AI procese el prompt...');\r\n    await driver.sleep(10000);\r\n\r\n    // Capturar snapshot ACTUAL despues del wait, para asegurarse de que el baseline es correcto\r\n    const srcsAfterSend = await getMediaSrcs();\r\n    // Unir con srcsBefore para que no haya falsos positivos\r\n    const combinedKnown = {\r\n      videos: new Set([...srcsBefore.videos, ...srcsAfterSend.videos]),\r\n      images: new Set([...srcsBefore.images, ...srcsAfterSend.images])\r\n    };\r\n\r\n    // 3. Esperar video\r\n    log('Esperando animacion de Meta AI...');\r\n    const result = await waitForNewVideoOrImage(combinedKnown, HYBRID_ANIM_TIMEOUT, log, isStopped);\r\n    \r\n    if (result && result.type === 'video') {\r\n      const outputPath = path.join(downloadsDir, \`scene_\${String(sceneIndex + 1).padStart(2, '0')}_hybrid.mp4\`);\r\n      try {\r\n        await downloadWithRetries(result.src, outputPath, log);\r\n        await driver.sleep(3000);\r\n        if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 50000) {\r\n          log(\`[ESCENA \${sceneIndex + 1}] Video descargado y verificado (\${(fs.statSync(outputPath).size / 1024).toFixed(0)} KB).\`);\r\n          return outputPath;\r\n        }\r\n        log(\`[ESCENA \${sceneIndex + 1}] Archivo corrupto o vacio.\`);\r\n        try { fs.unlinkSync(outputPath); } catch (_) {}\r\n      } catch (dlErr) {\r\n        log(\`Descarga fallo: \${dlErr.message}\`);\r\n      }\r\n    }\r\n\r\n    // Timeout o stop — no se detecto video\r\n    if (result && result.type === 'stop') {\r\n      log(\`[ESCENA \${sceneIndex + 1}] Detenido por el usuario.\`);\r\n      return null;\r\n    }\r\n    \r\n    // La funcion waitForNewVideoOrImage ya loguea el motivo\r\n    return null;\r\n\r\n  } catch (e) {\r\n    log(\`Error: \${e.message}\`);\r\n    return null;\r\n}\r\n}`;

const newFn = `// Acumulado de medios conocidos en el chat hibrido actual — se resetea por proyecto (sceneIndex===0)
let _hybridKnownMedia = { videos: new Set(), images: new Set() };

async function executeHybridPromptInMeta(imagePath, movementPrompt, downloadsDir, sceneIndex, logFn, checkStop, options = {}) {
  const log = logFn || console.log;
  const isStopped = checkStop || (() => false);

  if (!driver) throw new Error('Chrome no esta iniciado');
  if (!fs.existsSync(imagePath)) throw new Error(\`La imagen no existe: \${imagePath}\`);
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
      log(\`[ESCENA \${sceneIndex + 1}] Continuando en el mismo chat de Meta AI...\`);
      await driver.sleep(3000); // pausa entre escenas
    }

    // 1. Subir imagen al chat actual
    log(\`[ESCENA \${sceneIndex + 1}] Subiendo imagen...\`);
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

    log(\`[ESCENA \${sceneIndex + 1}] Prompt: \${safeAnimPrompt.substring(0, 60)}...\`);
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
    log(\`[ESCENA \${sceneIndex + 1}] Esperando que Meta AI procese el prompt...\`);
    await driver.sleep(10000);

    // Tomar snapshot post-espera y sumar a conocidos (captura loading states, etc.)
    const afterWait = await getMediaSrcs();
    afterWait.videos.forEach(v => _hybridKnownMedia.videos.add(v));
    afterWait.images.forEach(i => _hybridKnownMedia.images.add(i));

    // 4. Detectar SOLO medios NUEVOS no vistos en este chat
    log(\`[ESCENA \${sceneIndex + 1}] Esperando animacion de Meta AI...\`);
    const knownSnapshot = {
      videos: new Set(_hybridKnownMedia.videos),
      images: new Set(_hybridKnownMedia.images)
    };
    const result = await waitForNewVideoOrImage(knownSnapshot, HYBRID_ANIM_TIMEOUT, log, isStopped);

    if (result && result.type === 'video') {
      const outputPath = path.join(downloadsDir, \`scene_\${String(sceneIndex + 1).padStart(2, '0')}_hybrid.mp4\`);
      try {
        await downloadWithRetries(result.src, outputPath, log);
        await driver.sleep(2000);
        if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 50000) {
          log(\`[ESCENA \${sceneIndex + 1}] Video OK (\${(fs.statSync(outputPath).size / 1024).toFixed(0)} KB).\`);
          // Marcar este video como conocido para que la siguiente escena no lo reclame
          _hybridKnownMedia.videos.add(result.src);
          return outputPath;
        }
        log(\`[ESCENA \${sceneIndex + 1}] Archivo corrupto o vacio.\`);
        try { fs.unlinkSync(outputPath); } catch (_) {}
      } catch (dlErr) {
        log(\`[ESCENA \${sceneIndex + 1}] Descarga fallo: \${dlErr.message}\`);
      }
    }

    if (result && result.type === 'stop') {
      log(\`[ESCENA \${sceneIndex + 1}] Detenido por el usuario.\`);
      return null;
    }

    log(\`[ESCENA \${sceneIndex + 1}] No se detecto video (timeout).\`);
    return null;

  } catch (e) {
    log(\`[ESCENA \${sceneIndex + 1}] Error: \${e.message}\`);
    return null;
  }
}`;

if (code.includes(oldFn)) {
  code = code.replace(oldFn, newFn);
  fs.writeFileSync(file, code);
  console.log('SUCCESS: hybrid function rewritten');
} else {
  console.log('NOT FOUND - trying partial match...');
  // Find the function by start marker and rewrite it
  const startMarker = 'async function executeHybridPromptInMeta(';
  const endMarker = '\r\n}\r\n\r\n// ─── FUNCIONES AUXILIARES';
  const start = code.indexOf(startMarker);
  const end = code.indexOf(endMarker);
  if (start !== -1 && end !== -1) {
    code = code.slice(0, start) + newFn + code.slice(end);
    fs.writeFileSync(file, code);
    console.log('SUCCESS via partial match');
  } else {
    console.log('FAILED - markers not found');
    console.log('start:', start, 'end:', end);
  }
}
