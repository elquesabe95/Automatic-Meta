// main.js — Orquestador Principal de Meta Studio Pro v5.0
'use strict';

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Módulos internos
const automation = require('./src/automation');
const aiEngine   = require('./src/ai-engine');
const videoEditor = require('./src/video-editor');
const promptEngine = require('./src/prompt-engine');
const nativeTTS  = require('./src/native-tts');
const memory     = require('./src/memory');

// Directorios base
const APP_DIR = path.join(os.homedir(), 'MetaStudio');
const OUTPUT_DIR = path.join(APP_DIR, 'videos');
const TEMP_DIR = path.join(APP_DIR, 'temp');
const DOWNLOADS_DIR = path.join(APP_DIR, 'downloads');
const LOG_FILE = path.join(APP_DIR, 'studio-pro.log');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });
if (!fs.existsSync(DOWNLOADS_DIR)) fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });

let mainWindow;
let automationRunning = false;
let stopRequested = false;

function createMainWindow() {
  const primaryDisplay = require('electron').screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  const halfWidth = Math.floor(width / 2);
  
  mainWindow = new BrowserWindow({
    width: halfWidth, 
    height: height,
    x: halfWidth,
    y: 0,
    backgroundColor: '#0f172a',
    title: 'Meta Studio Pro v5.0',
    webPreferences: {
      nodeIntegration: false, contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function logToUI(text) {
  const time = new Date().toLocaleTimeString();
  if (mainWindow) mainWindow.webContents.send('log', `[${time}] ${text}`);
  fs.appendFileSync(LOG_FILE, `[${time}] ${text}\n`);
}

function sendProgress(current, total, prompt = '') {
  if (mainWindow) mainWindow.webContents.send('progress', { current, total, prompt });
}

// ─── Handlers IPC: Selenium / Chrome ─────────────────────
ipcMain.handle('openMetaAI', async () => {
  try {
    logToUI('Iniciando ChromeDriver...');
    await automation.startChrome(); // NOMBRE CORRECTO
    logToUI('Meta AI lista - Sesión activa detectada');
    return { status: 'ok' };
  } catch (err) {
    logToUI(`Error: ${err.message}`);
    return { error: err.message };
  }
});

ipcMain.handle('checkMetaReady', async () => await automation.checkMetaReady());
ipcMain.handle('closeMetaAI', async () => await automation.closeChrome());

// ─── Handlers IPC: Generación con IA ─────────────────────
ipcMain.handle('generateScript', async (event, args) => {
  try {
    const script = await aiEngine.generateFullScript(
      args.prompts, args.style, args.niche, args.provider, args.config, args.targetScenes, args.settings
    );
    return { script };
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('generatePrompts', async (event, args) => {
  try {
    const p = await aiEngine.generatePromptsWithAI(
      args.provider, 
      args.config, 
      args.niche, 
      args.count || 12, 
      false, 
      args.topic || ''
    );
    return { prompts: p };
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('generateNarration', async (event, args) => {
  try {
    const buffer = await aiEngine.generateNarration(args.text, args.apiKey, args.voice);
    if (buffer) {
      return { success: true, data: buffer.toString('base64') };
    }
    return { success: false };
  } catch (err) {
    return { error: err.message };
  }
});

// ─── Handlers IPC: TTS y Subtítulos ──────────────────────
ipcMain.handle('checkTTS', async () => nativeTTS.isAvailable());
ipcMain.handle('generateSubtitles', async (event, args) => {
  try {
    const ass = videoEditor.generateASS(args.narrationText, args.duration, args);
    const assPath = path.join(TEMP_DIR, `subs_${Date.now()}.ass`);
    fs.writeFileSync(assPath, ass);
    return { assPath };
  } catch (err) {
    return { error: err.message };
  }
});

// ─── Handlers IPC: Datos y Memoria ───────────────────────
ipcMain.handle('getStylesData', async () => {
  try {
    const { ESTILOS, NICHOS } = require('./src/styles-data');
    return JSON.parse(JSON.stringify({
      estilos: ESTILOS, nichos: NICHOS, 
      subtitleStyles: videoEditor.SUBTITLE_STYLES || {},
      ttsAvailable: true,
      promptCombinations: promptEngine.getStats().total
    }, (k, v) => v instanceof RegExp ? v.toString() : v));
  } catch (e) { return { estilos: {}, nichos: {} }; }
});

ipcMain.handle('getMemoryStats', async () => {
  try {
    const stats = memory.getStats();
    return { 
      totalStoriesUsed: stats.totalStoriesUsed || 0,
      totalPromptsUsed: stats.totalPromptsUsed || 0,
      byNiche: stats.byNiche || {},
      variantCounts: stats.variantCounts || {}
    };
  } catch (e) {
    return { totalStoriesUsed: 0, totalPromptsUsed: 0, byNiche: {}, variantCounts: {} };
  }
});

ipcMain.handle('resetMemory', async () => {
  try {
    memory.reset();
    if (promptEngine.RECENTLY_USED && typeof promptEngine.RECENTLY_USED.clear === 'function') {
      promptEngine.RECENTLY_USED.clear();
    }
    return { status: 'ok' };
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('isStoryUsed', async (event, tema) => {
  try {
    return memory.isStoryUsed(tema);
  } catch (e) {
    return false;
  }
});

// ─── Handlers IPC: Lote y Automatización ─────────────────
ipcMain.handle('startBatch', async (event, args) => {
  if (automationRunning) return { error: 'Ya hay una automatizacion en curso' };
  const metaReady = await automation.checkMetaReady();
  if (!metaReady.ready) return { error: 'Primero abre Chrome e inicia sesion en Meta AI' };

  automationRunning = true;
  stopRequested = false;
  const { prompts, scripts, mode, settings } = args;
  const masterScript = (scripts && scripts.length > 0 && scripts[0] && scripts[0].escenas) ? scripts[0] : null;

  try {
    if (masterScript) {
      const totalEscenas = masterScript.escenas.length;
      logToUI(`Iniciando: "${masterScript.titulo}" (${totalEscenas} escenas)`);
      const downloadedClips = [];
      const downloadedSceneNumbers = [];
      const failedScenes = [];
      const flowImages = [];

      if (mode === 'hybrid') {
        logToUI(`[FASE 1: FLOW] Generando imagenes...`);
        for (let i = 0; i < totalEscenas; i++) {
          if (stopRequested) break;
          sendProgress(i + 1, totalEscenas, `Flow: ${i + 1}/${totalEscenas}`);
          
          let img = null;
          // Sin reintentos: cada escena se intenta 1 sola vez en Flow
          // Los reintentos generaban proyectos duplicados
          try {
            let vp = masterScript.escenas[i].prompt_visual || masterScript.escenas[i].narracion_escena || masterScript.escenas[i].narracion || '';
            if (typeof aiEngine.cleanPromptForFlow === 'function') {
              vp = aiEngine.cleanPromptForFlow(vp);
            }
            if (vp.length < 100 || /[\u00C0-\u017F]/.test(vp)) {
              vp = await aiEngine.rewriteSafePrompt(vp);
            }
            logToUI(`[SCENA ${i+1}] Generando imagen en Flow...`);
            img = await automation.executeFlowGeneration(vp, i, logToUI, () => stopRequested);
          } catch (e) {
            logToUI(`[SCENA ${i+1}] Error Flow: ${e.message}`);
          }
          
          if (img) {
            flowImages[i] = img;
            logToUI(`[SCENA ${i+1}] Imagen Flow lista: ${path.basename(img)}`);
          } else {
            logToUI(`[SCENA ${i+1}] Fallo tras 3 reintentos. Escena saltada.`);
            failedScenes.push(i);
          }
        }
      }

      if (stopRequested) return { status: 'stopped' };

      logToUI(`[FASE 2: META AI] Generando videos...`);
      for (let i = 0; i < totalEscenas; i++) {
        if (stopRequested) break;
        try {
          let cp = null;
          if (mode === 'hybrid') {
            if (failedScenes.includes(i) || !flowImages[i]) {
              logToUI(`[SCENA ${i+1}] Saltando: No se generó la imagen necesaria en la Fase 1.`);
              continue;
            }
            sendProgress(i + 1, totalEscenas, `Meta AI: Animando ${i + 1}...`);
            
            let animPrompt = 'animate smoothly';
            if (typeof aiEngine.buildDetailedHybridMotionPrompt === 'function') {
              animPrompt = aiEngine.buildDetailedHybridMotionPrompt(
                masterScript.escenas[i].prompt_visual,
                masterScript.escenas[i].narracion_escena || masterScript.escenas[i].narracion,
                'ACTO 2',
                i,
                settings.stylePrompt,
                masterScript.personaje || ''
              );
            } else {
              animPrompt = masterScript.escenas[i].prompt_movimiento || 'animate smoothly';
            }
            
            cp = await automation.executeHybridPromptInMeta(flowImages[i], animPrompt, DOWNLOADS_DIR, i, logToUI, () => stopRequested, {
              visualPrompt: masterScript.escenas[i].prompt_visual || ''
            });
            
            // Sin reintento: si fallo, la escena se salta
            if (!cp || cp === 'stop') {
              logToUI(`[SCENA ${i+1}] Meta AI no pudo animar. Escena saltada.`);
            }
          } else {
            sendProgress(i + 1, totalEscenas, `Meta AI: Escena ${i + 1}...`);
            cp = await automation.executePromptInMeta(masterScript.escenas[i].prompt_visual, mode, settings, DOWNLOADS_DIR, TEMP_DIR, i, logToUI, () => stopRequested);
          }
          if (cp && cp !== 'stop') {
            if (fs.existsSync(cp) && fs.statSync(cp).size > 5000) { 
              downloadedClips.push(cp); 
              downloadedSceneNumbers.push(i + 1); 
              logToUI(`[SCENA ${i+1}] Video listo: ${path.basename(cp)}`);
            } else {
              logToUI(`[SCENA ${i+1}] ⚠️ El video descargado parece estar corrupto o vacío.`);
            }
          }
        } catch (e) { 
          logToUI(`[SCENA ${i+1}] ❌ Error en fase Meta AI: ${e.message}`);
          failedScenes.push(i); 
        }
      }

      if (downloadedClips.length > 0 && !stopRequested) {
        logToUI(`[MONTAJE] ${downloadedClips.length}/${totalEscenas} escenas descargadas exitosamente.`);
        if (downloadedClips.length < 2) {
          logToUI('⚠️ Muy pocas escenas disponibles. Verifica los errores anteriores.');
        }
        logToUI(`[FASE 3: MONTAJE] Ensamblando video final...`);
        const out = path.join(OUTPUT_DIR, `${(masterScript.titulo || 'video').replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.mp4`);
        const audios = [], durations = [], clips = [];
        for (let i = 0; i < totalEscenas; i++) {
          if (!downloadedSceneNumbers.includes(i + 1)) continue;
          const idx = downloadedSceneNumbers.indexOf(i + 1);
          const clipPath = downloadedClips[idx];
          // Verificar que el archivo existe y tiene contenido antes de usarlo
          if (!clipPath || !fs.existsSync(clipPath) || fs.statSync(clipPath).size < 10000) {
            logToUI(`[SCENA ${i+1}] Clip no encontrado o vacio, saltando en el montaje.`);
            continue;
          }
          clips.push(clipPath);
          const audioP = path.join(TEMP_DIR, `audio_${i + 1}_${Date.now()}.mp3`);
          if (!settings.skipNarration) {
            try {
              const buf = await aiEngine.generateNarration(masterScript.escenas[i].narracion_escena, settings.ttsApiKey, settings.ttsVoice);
              if (buf) { fs.writeFileSync(audioP, buf); const info = await videoEditor.getVideoInfo(audioP); audios.push(audioP); durations.push(info.duration || 5); }
              else { audios.push(null); durations.push(5); }
            } catch (e) { audios.push(null); durations.push(5); }
          } else {
            audios.push(null); durations.push(5);
          }
        }
        
        if (clips.length === 0) {
          logToUI('❌ Ningun clip valido para montar. Abortando montaje.');
          return { status: 'completed', error: 'No hay clips validos' };
        }
        
        logToUI(`[MONTAJE] ${clips.length} clips validos para ensamblar.`);
        let sp = null;
        if (!settings.skipSubtitles) {
          const desc = masterScript.escenas.filter((_, idx) => downloadedSceneNumbers.includes(idx + 1));
          const validScenes = [];
          const validDurations = [];
          for (let j = 0; j < desc.length; j++) {
            if (j < clips.length) {
              validScenes.push(desc[j]);
              validDurations.push(durations[j] || 5);
            }
          }
          if (validScenes.length > 0) {
            const scenesT = validScenes.map((esc, idx) => ({ narracion: esc.narracion_escena, duracion: validDurations[idx] }));
            const ass = videoEditor.generateASSByScene(scenesT, validDurations.reduce((a,b)=>a+b, 0), { 
              style: settings.subtitleStyle,
              fontSize: settings.subtitleSize || 46,
              marginV: settings.subtitlePosition || 130
            });
            sp = path.join(TEMP_DIR, `subs_${Date.now()}.ass`);
            fs.writeFileSync(sp, ass);
          }
        }
        await videoEditor.combineVideos(clips, null, sp, out, { ...settings, sceneAudios: audios, durations: durations });
        logToUI(`¡Video completado!: ${path.basename(out)}`);
        // Sonido de notificacion
        try { shell.beep(); } catch (_) {}
        
        logToUI('[LIMPIEZA] Eliminando imágenes de Flow usadas...');
        for (const imgPath of flowImages) {
          if (imgPath && fs.existsSync(imgPath)) {
            try { fs.unlinkSync(imgPath); } catch (e) {}
          }
        }
        logToUI('[LIMPIEZA] Eliminando videos y audios temporales...');
        for (const clip of downloadedClips) {
          if (clip && fs.existsSync(clip)) {
            try { fs.unlinkSync(clip); } catch (e) {}
          }
        }
        for (const audio of audios) {
          if (audio && fs.existsSync(audio)) {
            try { fs.unlinkSync(audio); } catch (e) {}
          }
        }
        if (sp && fs.existsSync(sp)) {
          try { fs.unlinkSync(sp); } catch (e) {}
        }
        logToUI('[LIMPIEZA] Archivos temporales eliminados.');
      } else if (!stopRequested) {
        logToUI('⚠️ No se descargaron suficientes clips para montar el video.');
      }
    } else {
      // MODO SIMPLE
      logToUI(`Modo simple: ${prompts.length} prompts`);
      if (mode === 'hybrid') {
        const simpleFlowImages = [];

        logToUI('[MODO SIMPLE][FASE 1: FLOW] Generando todas las imagenes...');
        for (let i = 0; i < prompts.length; i++) {
          if (stopRequested) break;
          try {
            sendProgress(i + 1, prompts.length, `Flow: ${i + 1}/${prompts.length}`);
            simpleFlowImages[i] = await automation.executeFlowGeneration(prompts[i], i, logToUI, () => stopRequested);
          } catch (e) {
            logToUI(`[Prompt ${i + 1}] Error en Flow: ${e.message}`);
          }
        }

        logToUI('[MODO SIMPLE][FASE 2: META AI] Animando imagenes en secuencia...');
        for (let i = 0; i < prompts.length; i++) {
          if (stopRequested) break;
          if (!simpleFlowImages[i]) {
            logToUI(`[Prompt ${i + 1}] Saltado: no hubo imagen valida de Flow.`);
            continue;
          }
          try {
            sendProgress(i + 1, prompts.length, `Meta AI: ${i + 1}/${prompts.length}`);
            const movementPrompt = prompts[i];
            const cp = await automation.executeHybridPromptInMeta(simpleFlowImages[i], movementPrompt, DOWNLOADS_DIR, i, logToUI, () => stopRequested);
            if (cp && cp !== 'stop') {
              const outP = path.join(OUTPUT_DIR, `simple_${i}_${Date.now()}.mp4`);
              fs.copyFileSync(cp, outP);
              logToUI(`Video: ${path.basename(outP)}`);
            }
          } catch (e) {
            logToUI(`[Prompt ${i + 1}] Error en Meta AI: ${e.message}`);
          }
        }
      } else {
        for (let i = 0; i < prompts.length; i++) {
          if (stopRequested) break;
          try {
            const cp = await automation.executePromptInMeta(prompts[i], mode, settings, DOWNLOADS_DIR, TEMP_DIR, i, logToUI, () => stopRequested);
            if (cp && cp !== 'stop') {
              const outP = path.join(OUTPUT_DIR, `simple_${i}_${Date.now()}.mp4`);
              fs.copyFileSync(cp, outP);
              logToUI(`Video: ${path.basename(outP)}`);
            }
          } catch (e) { logToUI(`Error: ${e.message}`); }
        }
      }
    }
  } catch (err) { logToUI(`Error general: ${err.message}`); }
  automationRunning = false; sendProgress(0,0,'Finalizado');
  return { status: 'done' };
});

ipcMain.handle('stopBatch', async () => { stopRequested = true; automationRunning = false; return { status: 'stopped' }; });

// ─── Handlers IPC: Utilidades ────────────────────────────
ipcMain.handle('openOutputFolder', async () => shell.openPath(OUTPUT_DIR));
ipcMain.handle('openLogFile', async () => shell.openPath(LOG_FILE));
ipcMain.handle('getOutputDir', async () => OUTPUT_DIR);
ipcMain.handle('openExternal', async (e, url) => shell.openExternal(url));
ipcMain.handle('checkFFmpeg', async () => { try { return { available: true, path: videoEditor.getFFmpegPath() }; } catch (e) { return { available: false }; } });
ipcMain.handle('selectFolder', async () => { const r = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] }); return r.canceled ? null : r.filePaths[0]; });

app.whenReady().then(() => { createMainWindow(); logToUI('Meta Studio Pro v5.0 listo'); });
app.on('window-all-closed', () => { automation.closeChrome().catch(() => {}); app.quit(); });
app.on('before-quit', () => { automation.closeChrome().catch(() => {}); });
