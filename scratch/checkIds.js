const fs = require('fs');
const html = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/renderer/index.html', 'utf8');
const ids = [
  'openMetaBtn', 'metaStatus', 'ffmpegStatus', 'ttsStatus', 'promptStats', 'providerSelect',
  'openaiConfig', 'cloudflareConfig', 'openaiKey', 'cloudflareAccountId', 'cloudflareToken',
  'ttsApiKey', 'getGeminiKey', 'styleSelect', 'styleDescription', 'nicheSelect', 'targetDuration',
  'sceneEstimate', 'promptList', 'promptCount', 'customTopic', 'generatePromptsBtn',
  'generateCustomScriptBtn', 'generateMassiveBtn', 'importPromptsBtn', 'fileInput',
  'generationStatus', 'modeSelect', 'enableNarration', 'useNativeTTS', 'ttsVoice',
  'previewVoiceBtn', 'ttsRate', 'ttsMethodInfo', 'enableSubtitles', 'animateSubtitles',
  'subtitleStyle', 'memoryStats', 'subtitleSize', 'subtitleSizeLabel', 'subtitlePosition',
  'subtitlePositionLabel', 'combineVideos', 'autoRefresh', 'waitTime', 'maxRetries',
  'startBtn', 'stopBtn', 'openFolderBtn', 'openLogBtn', 'progressFill', 'statusText',
  'consoleOutput', 'clearLogBtn', 'hybridFolderConfig', 'hybridFolderPath', 'selectHybridFolderBtn',
  'kenBurns'
];

const missing = [];
for(const id of ids) {
  if(!html.includes('id="' + id + '"')) {
    missing.push(id);
  }
}
console.log('Missing IDs:', missing);
