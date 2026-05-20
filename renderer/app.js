// renderer/app.js — Logica de la UI de Meta Studio Pro v3.0
// Calcula cuántas escenas generar según la duración objetivo
// Meta AI genera clips de ~5 segundos → ajustar escenas acorde
// 12 escenas × 5s = 60s | 18 × 5s = 90s | 24 × 5s = 120s | 36 × 5s = 180s | 48 × 5s = 240s
function computeSceneCount(durationValue, promptsCount = 0) {
  const map = {
    '60':   12,   // 1 min   (12 clips × 5s)
    '90':   18,   // 1.5 min (18 clips × 5s)
    '120':  24,   // 2 min   (24 clips × 5s)
    '180':  36,   // 3 min   (36 clips × 5s)
    '240':  48,   // 4 min   (48 clips × 5s)
  };
  if (durationValue === 'auto' && promptsCount > 0) return promptsCount;
  return map[durationValue] || 12;
}

document.addEventListener('DOMContentLoaded', async () => {
  // ─── Referencias DOM ───────────────────────────────────
  const openMetaBtn = document.getElementById('openMetaBtn');
  const metaStatus = document.getElementById('metaStatus');
  const ffmpegStatusEl = document.getElementById('ffmpegStatus');
  const ttsStatusEl = document.getElementById('ttsStatus');
  const promptStatsEl = document.getElementById('promptStats');
  const providerSelect = document.getElementById('providerSelect');
  const openaiConfig = document.getElementById('openaiConfig');
  const cloudflareConfig = document.getElementById('cloudflareConfig');
  const openaiKey = document.getElementById('openaiKey');
  const cloudflareAccountId = document.getElementById('cloudflareAccountId');
  const cloudflareToken = document.getElementById('cloudflareToken');
  const ttsApiKey = document.getElementById('ttsApiKey');
  const getGeminiKey = document.getElementById('getGeminiKey');
  const styleSelect = document.getElementById('styleSelect');
  const styleDescription = document.getElementById('styleDescription');
  const nicheSelect = document.getElementById('nicheSelect');
  const targetDuration = document.getElementById('targetDuration');
  const sceneEstimate  = document.getElementById('sceneEstimate');
  const promptList = document.getElementById('promptList');
  const promptCount = document.getElementById('promptCount');
  const customTopic = document.getElementById('customTopic');
  const generatePromptsBtn = document.getElementById('generatePromptsBtn');
  const generateCustomScriptBtn = document.getElementById('generateCustomScriptBtn');
  const generateMassiveBtn = document.getElementById('generateMassiveBtn');
  const importPromptsBtn = document.getElementById('importPromptsBtn');
  const fileInput = document.getElementById('fileInput');
  const generationStatus = document.getElementById('generationStatus');
  const modeSelect = document.getElementById('modeSelect');
  const enableNarration = document.getElementById('enableNarration');
  const useNativeTTS = document.getElementById('useNativeTTS');
  const ttsVoice = document.getElementById('ttsVoice');
  const previewVoiceBtn = document.getElementById('previewVoiceBtn');
  const ttsRate = document.getElementById('ttsRate');
  const ttsMethodInfo = document.getElementById('ttsMethodInfo');
  const enableSubtitles = document.getElementById('enableSubtitles');
  const animateSubtitles = document.getElementById('animateSubtitles');
  const subtitleStyle  = document.getElementById('subtitleStyle');
  const memoryStatsEl  = document.getElementById('memoryStats');
  const subtitleSize     = document.getElementById('subtitleSize');
  const subtitleSizeLabel    = document.getElementById('subtitleSizeLabel');
  const subtitlePosition     = document.getElementById('subtitlePosition');
  const subtitlePositionLabel = document.getElementById('subtitlePositionLabel');
  const combineVideos = document.getElementById('combineVideos');
  const autoRefresh = document.getElementById('autoRefresh');
  const waitTime = document.getElementById('waitTime');
  const maxRetries = document.getElementById('maxRetries');
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const openFolderBtn = document.getElementById('openFolderBtn');
  const openLogBtn = document.getElementById('openLogBtn');
  const progressFill = document.getElementById('progressFill');
  const statusText = document.getElementById('statusText');
  const consoleOutput = document.getElementById('consoleOutput');
  const clearLogBtn = document.getElementById('clearLogBtn');
  const hybridFolderConfig = document.getElementById('hybridFolderConfig');
  const hybridFolderPath   = document.getElementById('hybridFolderPath');
  const selectHybridFolderBtn = document.getElementById('selectHybridFolderBtn');

  let estilosData = {};
  let nichosData = {};
  let subtitleStylesData = {};
  let isRunning = false;

  // ─── Cargar datos ──────────────────────────────────────
  // Primero usar datos embebidos (siempre disponibles, sin IPC)
  if (window.EMBEDDED_ESTILOS && Object.keys(window.EMBEDDED_ESTILOS).length > 0) {
    estilosData = window.EMBEDDED_ESTILOS;
    nichosData  = window.EMBEDDED_NICHOS || {};
    subtitleStylesData = window.EMBEDDED_SUBTITLE_STYLES || {};
    populateStyles();
    populateNiches();
    populateSubtitleStyles();
  }

  // Cargar estadísticas de memoria
  async function refreshMemoryStats() {
    try {
      const stats = await window.studioAPI.getMemoryStats();
      const total = stats.totalStoriesUsed || 0;
      memoryStatsEl.textContent = `🧠 Memoria: ${total} historias usadas`;
      memoryStatsEl.title = `Prompts usados: ${stats.totalPromptsUsed || 0} | Click para resetear memoria`;
    } catch (e) { memoryStatsEl.textContent = '🧠 Memoria: OK'; }
  }
  refreshMemoryStats();

  // Click en memoryStats → preguntar si resetear
  memoryStatsEl.addEventListener('click', async () => {
    if (confirm('¿Resetear la memoria? Esto permitirá volver a usar historias y variantes ya generadas.')) {
      await window.studioAPI.resetMemory();
      refreshMemoryStats();
      log('Memoria reseteada — todas las historias y variantes están disponibles de nuevo.');
    }
  });

  // Luego intentar IPC para datos adicionales (subtitleStyles, promptCombinations)
  try {
    const data = await window.studioAPI.getStylesData();
    // Actualizar con datos del IPC si vienen con más info
    if (data.estilos && Object.keys(data.estilos).length > 0) {
      estilosData = data.estilos;
      populateStyles();
    }
    if (data.nichos && Object.keys(data.nichos).length > 0) {
      nichosData = data.nichos;
      populateNiches();
    }
    if (data.subtitleStyles) {
      subtitleStylesData = data.subtitleStyles;
      populateSubtitleStyles();
    }
    if (data.promptCombinations) {
      promptStatsEl.textContent = data.promptCombinations + ' combinaciones';
      promptStatsEl.className = 'ffmpeg-status info';
    }
  } catch (e) {
    log('[Info] IPC getStylesData no disponible — usando datos embebidos: ' + e.message);
  }

  // ─── Verificar FFmpeg ─────────────────────────────────
  try {
    const ffmpegInfo = await window.studioAPI.checkFFmpeg();
    if (ffmpegInfo.available) {
      ffmpegStatusEl.textContent = 'FFmpeg OK';
      ffmpegStatusEl.className = 'ffmpeg-status ok';
    } else {
      ffmpegStatusEl.textContent = 'FFmpeg NO';
      ffmpegStatusEl.className = 'ffmpeg-status error';
    }
  } catch (e) {
    ffmpegStatusEl.textContent = 'FFmpeg?';
  }

  // ─── Verificar TTS ─────────────────────────────────────
  try {
    const ttsInfo = await window.studioAPI.checkTTS();
    const avail = ttsInfo.available || {};
    if (avail.best) {
      ttsStatusEl.textContent = 'TTS: ' + avail.best;
      ttsStatusEl.className = 'ffmpeg-status ok';
      ttsMethodInfo.textContent = `TTS nativo disponible: ${avail.best}. No necesitas API Key para narracion.`;
    } else {
      ttsStatusEl.textContent = 'TTS: solo Gemini';
      ttsStatusEl.className = 'ffmpeg-status warn';
      ttsMethodInfo.textContent = 'TTS nativo no disponible. Instala edge-tts: pip install edge-tts';
    }
  } catch (e) {
    ttsStatusEl.textContent = 'TTS: verificando...';
  }

  // ─── Poblar selectores ─────────────────────────────────
  function populateStyles() {
    styleSelect.innerHTML = '';
    for (const [name, info] of Object.entries(estilosData)) {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      styleSelect.appendChild(opt);
    }
    styleSelect.dispatchEvent(new Event('change'));
  }

  function populateNiches() {
    nicheSelect.innerHTML = '';
    for (const category of Object.keys(nichosData)) {
      const nicheInfo = nichosData[category];
      const opt = document.createElement('option');
      opt.value = category;
      // Mostrar RPM si disponible
      const rpm = nicheInfo?.rpm || '';
      opt.textContent = category + (rpm ? ` (${rpm})` : '');
      nicheSelect.appendChild(opt);
    }
  }

  function populateSubtitleStyles() {
    subtitleStyle.innerHTML = '';
    for (const [key, style] of Object.entries(subtitleStylesData)) {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = style.name || key;
      subtitleStyle.appendChild(opt);
    }
  }

  // ─── Target duration selector ───────────────────────────
  targetDuration && targetDuration.addEventListener('change', () => {
    saveConfig();
  });

  // ─── Subtitle size + position sliders ──────────────────
  subtitleSize.addEventListener('input', () => {
    subtitleSizeLabel.textContent = subtitleSize.value + 'px';
    saveConfig();
  });
  subtitlePosition.addEventListener('input', () => {
    subtitlePositionLabel.textContent = subtitlePosition.value;
    saveConfig();
  });

  // ─── Abrir Chrome + Meta AI ────────────────────────────
  openMetaBtn.addEventListener('click', async () => {
    openMetaBtn.disabled = true;
    openMetaBtn.textContent = 'Abriendo Chrome...';
    metaStatus.textContent = 'Iniciando...';
    metaStatus.className = 'status-badge connecting';

    try {
      const result = await window.studioAPI.openMetaAI();

      if (result.error) {
        metaStatus.textContent = 'Error: ' + result.error;
        metaStatus.title = result.error; // Tooltip con el error completo
        metaStatus.className = 'status-badge error';
        log('Error abriendo Chrome: ' + result.error);
      } else if (result.status === 'already_running') {
        metaStatus.textContent = 'Chrome ya abierto';
        metaStatus.className = 'status-badge connected';
      } else {
        metaStatus.textContent = result.ready ? 'Conectado' : 'Inicia sesion en Chrome';
        metaStatus.className = result.ready ? 'status-badge connected' : 'status-badge waiting';
      }
    } catch (e) {
      metaStatus.textContent = 'Error';
      metaStatus.className = 'status-badge error';
      log('Error: ' + e.message);
    }

    openMetaBtn.disabled = false;
    openMetaBtn.textContent = 'Abrir Chrome + Meta AI';
  });

  // ─── Eventos de la UI ──────────────────────────────────
  providerSelect.addEventListener('change', () => {
    openaiConfig.style.display = providerSelect.value === 'openai' ? 'block' : 'none';
    cloudflareConfig.style.display = providerSelect.value === 'cloudflare' ? 'block' : 'none';
    saveConfig();
  });

  modeSelect.addEventListener('change', () => {
    hybridFolderConfig.style.display = modeSelect.value === 'hybrid' ? 'block' : 'none';
    saveConfig();
  });

  selectHybridFolderBtn.addEventListener('click', async () => {
    const folder = await window.studioAPI.selectFolder();
    if (folder) {
      hybridFolderPath.value = folder;
      saveConfig();
    }
  });

  styleSelect.addEventListener('change', () => {
    const style = estilosData[styleSelect.value];
    if (style) styleDescription.textContent = style.desc;
    saveConfig();
  });

  nicheSelect.addEventListener('change', () => {
    const nicho = nicheSelect.value;
    const nicheInfo = nichosData[nicho];

    // Auto-seleccionar estilo recomendado
    if (nicheInfo?.recommendedStyle) {
      // Buscar el estilo recomendado en el select
      const recStyle = nicheInfo.recommendedStyle;
      for (const opt of styleSelect.options) {
        if (opt.value === recStyle || opt.textContent.includes(recStyle.replace(/[^[\w\s]/g, '').trim())) {
          styleSelect.value = opt.value;
          break;
        }
      }
    } else if (nicho.includes('Bunker')) {
      styleSelect.value = 'Time-lapse Bunker';
    } else if (nicho.includes('Skeleton')) {
      styleSelect.value = 'Skeleton Shorts';
    }
    styleSelect.dispatchEvent(new Event('change'));

    // Cargar prompts del nicho
    const prompts = nicheInfo?.prompts || (Array.isArray(nichosData[nicho]) ? nichosData[nicho] : []);
    if (prompts.length > 0) {
      promptList.value = prompts.join('\n');
      updatePromptCount();
    }

    // Mostrar info del nicho
    if (nicheInfo?.description) {
      generationStatus.textContent = nicheInfo.description;
    }

    saveConfig();
  });

  getGeminiKey.addEventListener('click', (e) => {
    e.preventDefault();
    window.studioAPI.openExternal('https://aistudio.google.com/apikey');
  });

  // Previsualizar voz TTS
  let previewAudio = null;
  previewVoiceBtn.addEventListener('click', async () => {
    if (previewAudio) { previewAudio.pause(); previewAudio = null; }
    const voice = ttsVoice.value;
    const apiKey = ttsApiKey.value.trim();
    previewVoiceBtn.textContent = '...';
    previewVoiceBtn.disabled = true;
    try {
      const buf = await window.studioAPI.generateNarration({ text: 'Hola, esta es una prueba de sonido con esta voz.', apiKey, voice });
      if (buf && buf.success) {
        previewAudio = new Audio(`data:audio/mp3;base64,${buf.data}`);
        previewAudio.onended = () => { previewAudio = null; previewVoiceBtn.textContent = 'Probar'; };
        previewAudio.play();
        previewVoiceBtn.textContent = 'Reproduciendo...';
      } else {
        alert('No se pudo generar la voz.');
        previewVoiceBtn.textContent = 'Probar';
      }
    } catch (e) {
      alert('Error: ' + e.message);
      previewVoiceBtn.textContent = 'Probar';
    }
    previewVoiceBtn.disabled = false;
  });

  promptList.addEventListener('input', updatePromptCount);

  function updatePromptCount() {
    const prompts = promptList.value.split('\n').filter(p => p.trim());
    promptCount.textContent = prompts.length + ' prompts';
  }

  importPromptsBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { promptList.value = ev.target.result; updatePromptCount(); };
      reader.readAsText(file);
    }
    fileInput.value = '';
  });

  // Generar prompts con IA (API)
  generatePromptsBtn.addEventListener('click', async () => {
    const niche = nicheSelect.value;
    if (!niche) return alert('Selecciona un nicho primero.');
    const { provider, config } = getApiConfig();
    if (provider === 'openai' && !config.openaiKey) return alert('Falta API Key de OpenAI.');
    if (provider === 'cloudflare' && (!config.cloudflareAccountId || !config.cloudflareToken)) return alert('Faltan credenciales de Cloudflare.');

    const count = 1; // Generar 1 solo tema, no 12 hooks
    const userTopic = customTopic.value.trim();
    
    generationStatus.textContent = userTopic 
      ? `Generando contenido sobre "${userTopic}"...`
      : `Generando ${count} prompts con IA...`;
    
    generatePromptsBtn.disabled = true;

    const nicheInfo = nichosData[niche];
    const nicheCategory = nicheInfo?.category || '';
    const esSecuencial = niche.includes('Construccion') || niche.includes('Time') ||
                         niche.includes('Bunker') || niche.includes('Skeleton') ||
                         nicheCategory === 'construccion';

    try {
      const result = await window.studioAPI.generatePrompts({
        provider, config, niche, count, sequential: esSecuencial,
        topic: userTopic // Pasar el tema personalizado
      });
      if (result.error) {
        generationStatus.textContent = 'Error: ' + result.error;
      } else {
        const fresh = result.prompts || [];
        promptList.value = fresh.join('\n');
        updatePromptCount();
        generationStatus.textContent = fresh.length + ' prompts generados';
      }
    } catch (e) {
      generationStatus.textContent = 'Error: ' + e.message;
    }
    generatePromptsBtn.disabled = false;
    promptList.disabled = false;
    promptList.readOnly = false;
  });

  if (generateCustomScriptBtn) {
    generateCustomScriptBtn.addEventListener('click', async () => {
      const userTopic = customTopic.value.trim();
      if (!userTopic) return alert('Ingresa un tema en la caja de Tema personalizado.');
      promptList.value = userTopic;
      updatePromptCount();
      // Opcionalmente podemos disparar el inicio automático:
      // startBtn.click();
      generationStatus.textContent = `Tema fijado: "${userTopic}". Haz clic en Iniciar Producción.`;
    });
  }


  // Generar prompts masivos (SIN API)
  generateMassiveBtn.addEventListener('click', async () => {
    const count = parseInt(sceneCount.value, 10) || 10;
    const niche = nicheSelect.value || 'curiosidad';
    const style = styleSelect.value || '';

    generationStatus.textContent = `Generando ${count} prompts masivos (sin API)...`;
    generateMassiveBtn.disabled = true;

    try {
      const result = await window.studioAPI.generateMassivePrompts({
        count, niche, style
      });
      if (result.error) {
        generationStatus.textContent = 'Error: ' + result.error;
      } else {
        const fresh = result.prompts || [];
        promptList.value = fresh.join('\n');
        updatePromptCount();
        generationStatus.textContent = `${fresh.length} prompts generados — ${result.totalCombinations || 'infinitas'} combinaciones posibles`;
      }
    } catch (e) {
      generationStatus.textContent = 'Error: ' + e.message;
    }
    generateMassiveBtn.disabled = false;
  });

  // ─── Iniciar produccion ────────────────────────────────
  startBtn.addEventListener('click', async () => {
    let prompts = promptList.value.split('\n').map(p => p.trim()).filter(Boolean);
    if (!prompts.length) return alert('Ingresa al menos un prompt.');

    // Verificar Chrome
    const ready = await window.studioAPI.checkMetaReady();
    if (!ready.ready) {
      alert('Primero abre Chrome e inicia sesion en Meta AI (Paso 1).');
      return;
    }

    metaStatus.textContent = 'Conectado';
    metaStatus.className = 'status-badge connected';

    const styleKey = styleSelect.value;
    const niche = nicheSelect.value;
    const { provider, config } = getApiConfig();

    const styleObj = estilosData[styleKey] || {};
    const nicheInfoCheck = nichosData[niche];
    const isTimelapse = !!(styleObj.timelapse || styleObj.skeletonMode ||
                           niche.includes('Bunker') || niche.includes('Skeleton') || niche.includes('Time') ||
                           nicheInfoCheck?.category === 'construccion');

    const settings = {
      waitTime: parseInt(waitTime.value, 10) || 8,
      stylePrompt: styleObj.prompt || '',
      skipNarration: !enableNarration.checked,
      skipSubtitles: !enableSubtitles.checked,
      ttsApiKey: ttsApiKey.value.trim(),
      combineVideos: combineVideos.checked,
      isTimelapse,
      styleKey: styleSelect.value,
      useNativeTTS: useNativeTTS.checked,
      ttsVoice: ttsVoice.value,
      ttsRate: ttsRate.value,
      subtitleStyle: subtitleStyle.value,
      subtitleSize: parseInt(subtitleSize.value, 10) || 38,
      subtitlePosition: parseInt(subtitlePosition.value, 10) || 120,
      kenBurns: document.getElementById('kenBurns')?.checked !== false,
      autoRefresh: autoRefresh.checked,
      animateSubtitles: animateSubtitles.checked,
      maxRetries: parseInt(maxRetries.value, 10) || 2,
      hybridFolder: hybridFolderPath.value,
      mode: modeSelect.value // MODO HIBRIDO O NORMAL
    };

    const runProduction = async (promptText, videoIndex, totalVideos) => {
      // Guion maestro
      let masterScript = null;
      const canGenerateScript = (provider === 'openai' && config.openaiKey) ||
                                (provider === 'cloudflare' && config.cloudflareAccountId && config.cloudflareToken);

      if (canGenerateScript) {
        log(`[Video ${videoIndex}/${totalVideos}] Generando guion maestro para: "${promptText}"`);
        try {
          const response = await window.studioAPI.generateScript({
            prompts: [promptText], 
            style: styleObj.prompt || '', 
            niche, 
            provider, 
            config,
            settings,
            targetScenes: computeSceneCount(targetDuration?.value || '90', 1)
          });
          if (response?.script) {
            masterScript = response.script;
            log(`[Video ${videoIndex}/${totalVideos}] Guion listo: "${masterScript.titulo}" (${masterScript.escenas.length} escenas)`);
          } else {
            log(`[Video ${videoIndex}/${totalVideos}] Sin guion: ` + (response?.error || 'desconocido'));
            return false;
          }
        } catch (e) {
          log(`[Video ${videoIndex}/${totalVideos}] Error guion: ` + e.message);
          return false;
        }
      } else {
        log(`[Video ${videoIndex}/${totalVideos}] Sin API — usando prompt directamente (modo sin guion).`);
      }

      const scripts = masterScript ? [masterScript] : [null];
      const promptsParaBatch = masterScript ? [masterScript.titulo || promptText] : [promptText];

      try {
        const batchResult = await window.studioAPI.startBatch({
          prompts: promptsParaBatch, scripts, mode: modeSelect.value, settings
        });
        if (batchResult?.error) {
          log(`[Video ${videoIndex}/${totalVideos}] Error: ` + batchResult.error);
          return false;
        }
      } catch (e) {
        log(`[Video ${videoIndex}/${totalVideos}] Error: ` + e.message);
        return false;
      }
      return true;
    };

    isRunning = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    progressFill.style.width = '0%';

    const sequenceCount = document.getElementById('sequenceCount');
    let maxVids = 1;
    if (sequenceCount) {
      maxVids = sequenceCount.value === 'all' ? prompts.length : parseInt(sequenceCount.value, 10);
    }
    
    // Si el usuario pide 5 videos pero solo hay 1 prompt, autogeneramos los faltantes
    if (maxVids > prompts.length && canGenerateScript) {
      log(`Generando ${maxVids - prompts.length} temas adicionales automáticamente para completar la secuencia...`);
      try {
        const result = await window.studioAPI.generatePrompts({
          provider, config, niche, count: maxVids - prompts.length, sequential: true,
          topic: prompts[0]
        });
        if (result.prompts && result.prompts.length > 0) {
           prompts = prompts.concat(result.prompts);
           promptList.value = prompts.join('\n');
           updatePromptCount();
        }
      } catch (e) {
        log(`No se pudieron autogenerar temas extra: ${e.message}`);
      }
    }
    maxVids = Math.min(maxVids, prompts.length);

    statusText.textContent = 'Produciendo...';

    // Bucle unificado
    let batchHadError = false;
    for (let i = 0; i < maxVids; i++) {
      if (!isRunning) break;
      statusText.textContent = `Video ${i+1}/${maxVids}: ${prompts[i]}`;
      const success = await runProduction(prompts[i], i + 1, maxVids);
      if (!success) batchHadError = true;
      
      if (success && i < maxVids - 1 && isRunning) {
        log(`Video ${i+1} completado. Esperando 5 seg antes del siguiente...`);
        await new Promise(r => setTimeout(r, 5000));
      }
    }

    isRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    if (!batchHadError) statusText.textContent = maxVids > 1 ? 'Secuencia completada' : 'Producción completada';
    else statusText.textContent = 'Proceso completado con errores';
  });

  // Detener
  stopBtn.addEventListener('click', async () => {
    await window.studioAPI.stopBatch();
    isRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    statusText.textContent = 'Detenido';
  });

  // Abrir carpeta
  openFolderBtn.addEventListener('click', () => window.studioAPI.openOutputFolder());
  openLogBtn.addEventListener('click', () => window.studioAPI.openLogFile());

  // Limpiar log
  clearLogBtn.addEventListener('click', () => { consoleOutput.innerHTML = ''; });

  // ─── Escuchar eventos del main process ─────────────────
  window.studioAPI.onLog((text) => log(text));
  window.studioAPI.onProgress((data) => {
    const { current, total, prompt } = data;
    const pct = total > 0 ? (current / total * 100) : 0;
    progressFill.style.width = pct + '%';
    statusText.textContent = `${current}/${total}: ${prompt}`;
  });

  // ─── Helpers ───────────────────────────────────────────
  function getApiConfig() {
    return {
      provider: providerSelect.value,
      config: {
        openaiKey: openaiKey.value.trim(),
        cloudflareAccountId: cloudflareAccountId.value.trim(),
        cloudflareToken: cloudflareToken.value.trim()
      }
    };
  }

  function saveConfig() {
    try {
      localStorage.setItem('studioConfig', JSON.stringify({
        provider: providerSelect.value,
        openaiKey: openaiKey.value,
        cloudflareAccountId: cloudflareAccountId.value,
        cloudflareToken: cloudflareToken.value,
        ttsApiKey: ttsApiKey.value,
        selectedStyle: styleSelect.value,
        selectedNiche: nicheSelect.value,
        targetDuration: targetDuration?.value,
        waitTime: waitTime.value,
        maxRetries: maxRetries.value,
        combineVideos: combineVideos.checked,
        enableNarration: enableNarration.checked,
        useNativeTTS: useNativeTTS.checked,
        ttsVoice: ttsVoice.value,
        ttsRate: ttsRate.value,
        enableSubtitles: enableSubtitles.checked,
        animateSubtitles: animateSubtitles.checked,
        subtitleStyle: subtitleStyle.value,
        subtitleSize: subtitleSize.value,
        subtitlePosition: subtitlePosition.value,
        kenBurns: document.getElementById('kenBurns')?.checked,
        autoRefresh: autoRefresh.checked,
        customTopic: customTopic.value,
        mode: modeSelect.value,
        hybridFolder: hybridFolderPath.value
      }));
    } catch (e) {}
  }

  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem('studioConfig') || '{}');
      if (saved.provider) { providerSelect.value = saved.provider; providerSelect.dispatchEvent(new Event('change')); }
      if (saved.openaiKey) openaiKey.value = saved.openaiKey;
      if (saved.cloudflareAccountId) cloudflareAccountId.value = saved.cloudflareAccountId;
      if (saved.cloudflareToken) cloudflareToken.value = saved.cloudflareToken;
      if (saved.ttsApiKey) ttsApiKey.value = saved.ttsApiKey;
      if (saved.selectedStyle) styleSelect.value = saved.selectedStyle;
      if (saved.selectedNiche) nicheSelect.value = saved.selectedNiche;
      if (saved.targetDuration && targetDuration) { targetDuration.value = saved.targetDuration; }
      if (saved.waitTime) waitTime.value = saved.waitTime;
      if (saved.maxRetries) maxRetries.value = saved.maxRetries;
      if (typeof saved.combineVideos !== 'undefined') combineVideos.checked = saved.combineVideos;
      if (typeof saved.enableNarration !== 'undefined') enableNarration.checked = saved.enableNarration;
      if (typeof saved.useNativeTTS !== 'undefined') useNativeTTS.checked = saved.useNativeTTS;
      if (saved.ttsVoice) ttsVoice.value = saved.ttsVoice;
      if (saved.ttsRate) ttsRate.value = saved.ttsRate;
      if (typeof saved.enableSubtitles !== 'undefined') enableSubtitles.checked = saved.enableSubtitles;
      if (typeof saved.animateSubtitles !== 'undefined') animateSubtitles.checked = saved.animateSubtitles;
      if (saved.subtitleStyle) subtitleStyle.value = saved.subtitleStyle;
      if (saved.subtitleSize) { subtitleSize.value = saved.subtitleSize; subtitleSizeLabel.textContent = saved.subtitleSize + 'px'; }
      if (saved.subtitlePosition) { subtitlePosition.value = saved.subtitlePosition; subtitlePositionLabel.textContent = saved.subtitlePosition; }
      if (saved.kenBurns !== undefined && document.getElementById('kenBurns')) { document.getElementById('kenBurns').checked = saved.kenBurns; }
      if (saved.autoRefresh !== undefined) autoRefresh.checked = saved.autoRefresh;
      if (saved.customTopic) customTopic.value = saved.customTopic;
      if (saved.mode) {
        modeSelect.value = saved.mode;
        modeSelect.dispatchEvent(new Event('change'));
      }
      if (saved.hybridFolder) hybridFolderPath.value = saved.hybridFolder;
      styleSelect.dispatchEvent(new Event('change'));
    } catch (e) {}
  }

  function log(text) {
    const p = document.createElement('p');
    const time = new Date().toLocaleTimeString();
    p.textContent = `[${time}] ${text}`;
    consoleOutput.appendChild(p);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }

  [openaiKey, cloudflareAccountId, cloudflareToken, ttsApiKey, waitTime, ttsVoice, ttsRate, maxRetries, subtitleStyle].forEach(el => {
    el.addEventListener('change', saveConfig);
  });
  [enableNarration, useNativeTTS, enableSubtitles, animateSubtitles, combineVideos, autoRefresh].forEach(el => {
    el.addEventListener('change', saveConfig);
  });

  loadConfig();
  updatePromptCount();
  log('Meta Studio Pro v5.0 listo — 27 Nichos + 30 Estilos + ChromeDriver + FFmpeg + TTS Nativo + Prompt Engine + Video Optimizado');
});
