// preload.js — Puente IPC seguro entre renderer y proceso principal v3.0
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('studioAPI', {
  // Chrome / Selenium
  openMetaAI: () => ipcRenderer.invoke('openMetaAI'),
  checkMetaReady: () => ipcRenderer.invoke('checkMetaReady'),
  closeMetaAI: () => ipcRenderer.invoke('closeMetaAI'),

  // Generación con IA
  generateScript: (args) => ipcRenderer.invoke('generateScript', args),
  generatePrompts: (args) => ipcRenderer.invoke('generatePrompts', args),
  generateNarration: (args) => ipcRenderer.invoke('generateNarration', args),

  // TTS Nativo
  checkTTS: () => ipcRenderer.invoke('checkTTS'),

  // Prompt Engine Masivo
  generateMassivePrompts: (args) => ipcRenderer.invoke('generateMassivePrompts', args),
  getPromptStats: () => ipcRenderer.invoke('getPromptStats'),
  getAvailableThemes: () => ipcRenderer.invoke('getAvailableThemes'),

  // Subtítulos
  generateSubtitles: (args) => ipcRenderer.invoke('generateSubtitles', args),

  // Automatización
  startBatch: (args) => ipcRenderer.invoke('startBatch', args),
  stopBatch: () => ipcRenderer.invoke('stopBatch'),

  // Datos
  getStylesData:  () => ipcRenderer.invoke('getStylesData'),
  getMemoryStats: () => ipcRenderer.invoke('getMemoryStats'),
  resetMemory:    () => ipcRenderer.invoke('resetMemory'),
  isStoryUsed:    (tema) => ipcRenderer.invoke('isStoryUsed', tema),

  // Utilidades
  openOutputFolder: () => ipcRenderer.invoke('openOutputFolder'),
  openExternal: (url) => ipcRenderer.invoke('openExternal', url),
  getOutputDir: () => ipcRenderer.invoke('getOutputDir'),
  checkFFmpeg: () => ipcRenderer.invoke('checkFFmpeg'),
  openLogFile: () => ipcRenderer.invoke('openLogFile'),
  selectFolder: () => ipcRenderer.invoke('selectFolder'),

  // Eventos desde el main process
  onLog: (callback) => {
    ipcRenderer.on('log', (event, text) => callback(text));
  },
  onProgress: (callback) => {
    ipcRenderer.on('progress', (event, data) => callback(data));
  }
});
