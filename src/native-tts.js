// src/native-tts.js — Native TTS Module (NO API keys required)
// Provides three TTS methods for Spanish narration in Electron/Node.js:
//   1. Edge-TTS via Python edge-tts package (primary)
//   2. System TTS (PowerShell / say / espeak)
//   3. Google Translate TTS (last resort)
//
// All methods produce audio as a Buffer (MP3 or WAV).

const { execFile, exec, spawn } = require('child_process');
const https = require('https');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const util = require('util');

const execAsync = util.promisify(exec);
const execFileAsync = util.promisify(execFile);

// ─── CONFIGURATION ────────────────────────────────────────────────────────────

const SPANISH_VOICES = {
  'es-MX-JorgeNeural':      { gender: 'Male',   locale: 'es-MX', source: 'edge-tts', label: 'Jorge (México, Masculino)' },
  'es-MX-DaliaNeural':      { gender: 'Female', locale: 'es-MX', source: 'edge-tts', label: 'Dalia (México, Femenino)' },
  'es-MX-GERARDO-NEURAL':   { gender: 'Male',   locale: 'es-MX', source: 'edge-tts', label: 'Gerardo (México, Masculino)' },
  'es-ES-AlvaroNeural':     { gender: 'Male',   locale: 'es-ES', source: 'edge-tts', label: 'Álvaro (España, Masculino)' },
  'es-ES-ElviraNeural':     { gender: 'Female', locale: 'es-ES', source: 'edge-tts', label: 'Elvira (España, Femenino)' },
  'es-ES-ÁlvaroNeural':     { gender: 'Male',   locale: 'es-ES', source: 'edge-tts', label: 'Álvaro (España, Masculino) [alt]' },
  // TikTok Voices
  'es_002':                 { gender: 'Male',   locale: 'es-ES', source: 'tiktok',   label: 'TikTok Narrador (España)' },
  'es_mx_002':              { gender: 'Male',   locale: 'es-MX', source: 'tiktok',   label: 'TikTok Narrador (México)' },
  // System TTS voices
  'system-windows-es':      { gender: 'Male',   locale: 'es',    source: 'system',   label: 'Windows Spanish (Sistema)' },
  'system-mac-es':          { gender: 'Male',   locale: 'es',    source: 'system',   label: 'macOS Spanish (Sistema)' },
  'system-linux-es':        { gender: 'Male',   locale: 'es',    source: 'system',   label: 'Linux espeak Spanish (Sistema)' },
  // Kokoro Voices (Local Server API)
  'es_isabella':            { gender: 'Female', locale: 'es-ES', source: 'kokoro',   label: 'Kokoro Isabella (Local API)' },
  'es_raphael':             { gender: 'Male',   locale: 'es-ES', source: 'kokoro',   label: 'Kokoro Raphael (Local API)' },
  // Supertonic TTS (Local Server: pip install supertonic && supertonic serve)
  'supertonic-m1':          { gender: 'Male',   locale: 'es',    source: 'supertonic', label: 'Supertonic M1 (Local, Masculino)' },
  'supertonic-f1':          { gender: 'Female', locale: 'es',    source: 'supertonic', label: 'Supertonic F1 (Local, Femenino)' },
  // Google Translate
  'google-es':              { gender: 'Female', locale: 'es',    source: 'google',   label: 'Google Translate Spanish' },
};

const DEFAULT_VOICE = 'es-MX-JorgeNeural';
const MAX_GOOGLE_CHUNK = 200; // chars per Google Translate TTS request

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function tmpDir() {
  const d = path.join(os.tmpdir(), 'meta-studio-tts');
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  return d;
}

function tmpFile(ext = '.mp3') {
  return path.join(tmpDir(), `tts_${crypto.randomUUID()}${ext}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function cleanText(text) {
  if (!text) return "";
  // Mantener el token (PAUSA) para procesamiento posterior
  return text
    .replace(/[\r\n]+/g, ' ') // Quitar saltos de línea
    .replace(/\s\s+/g, ' ')   // Quitar espacios múltiples
    .trim();
}

/**
 * Run a command and return { stdout, stderr } or throw.
 */
async function run(cmd, opts = {}) {
  return execAsync(cmd, { timeout: 60000, ...opts });
}

/**
 * Detect the platform.
 */
function getPlatform() {
  return os.platform(); // 'win32', 'darwin', 'linux'
}

// ─── METHOD 1: EDGE-TTS (Python) ─────────────────────────────────────────────

let _edgeTtsAvailable = null;

/**
 * Check if Python + edge-tts package is available.
 * Caches result after first check.
 */
async function isEdgeTtsAvailable() {
  if (_edgeTtsAvailable !== null) return _edgeTtsAvailable;
  try {
    // Find python executable
    const pythonCmd = await findPython();
    if (!pythonCmd) { _edgeTtsAvailable = false; return false; }
    const { stdout } = await run(`"${pythonCmd}" -c "import edge_tts; print(edge_tts.__version__)"`, { timeout: 10000 });
    _edgeTtsAvailable = stdout.trim().length > 0;
  } catch {
    _edgeTtsAvailable = false;
  }
  return _edgeTtsAvailable;
}

/**
 * Find a working Python executable.
 */
async function findPython() {
  const candidates = ['python3', 'python', 'py'];
  for (const cmd of candidates) {
    try {
      const { stdout } = await run(`"${cmd}" --version`, { timeout: 5000 });
      if (stdout && (stdout.includes('Python 3') || stdout.includes('Python 3.'))) return cmd;
    } catch { /* try next */ }
  }
  return null;
}

/**
 * Generate audio using Python edge-tts.
 * Uses subprocess to call: python -m edge_tts --voice VOICE --rate RATE --text TEXT --write-media OUTPUT
 */
async function generateEdgeTts(text, options = {}) {
  const voice = options.voice || DEFAULT_VOICE;
  const rate = options.rate || '+0%';
  const pitch = options.pitch || '+0Hz';

  // Only use edge-tts voices
  const edgeVoice = voice.startsWith('es-') && SPANISH_VOICES[voice]?.source === 'edge-tts'
    ? voice
    : DEFAULT_VOICE;

  const pythonCmd = await findPython();
  if (!pythonCmd) throw new Error('Python no encontrado para edge-tts');

  const outFile = tmpFile('.mp3');

  // Write text to a temp file to avoid shell escaping issues with long text
  const textFile = tmpFile('.txt');
  fs.writeFileSync(textFile, text, 'utf8');

  try {
    // Build the edge-tts command
    let cmd = `"${pythonCmd}" -m edge_tts`;
    cmd += ` --voice "${edgeVoice}"`;
    cmd += ` --rate "${rate}"`;
    if (pitch && pitch !== '+0Hz') cmd += ` --pitch "${pitch}"`;
    cmd += ` --file "${textFile}"`;
    cmd += ` --write-media "${outFile}"`;

    await run(cmd, { timeout: 120000 });

    if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
      throw new Error('edge-tts no generó archivo de audio');
    }

    const buffer = fs.readFileSync(outFile);
    return { buffer, format: 'mp3', method: 'edge-tts', voice: edgeVoice };
  } finally {
    // Cleanup temp files
    try { fs.unlinkSync(textFile); } catch { /* ignore */ }
    try { fs.unlinkSync(outFile); } catch { /* ignore */ }
  }
}

/**
 * List voices available via edge-tts (queries the actual service).
 */
async function listEdgeTtsVoices() {
  const pythonCmd = await findPython();
  if (!pythonCmd) return [];

  try {
    const { stdout } = await run(
      `"${pythonCmd}" -c "import edge_tts; import asyncio; voices=asyncio.run(edge_tts.list_voices()); [print(v['ShortName']+\"|\"+v['Gender']+\"|\"+v['Locale']) for v in voices if v['Locale'].startswith('es-')]"`,
      { timeout: 15000 }
    );
    return stdout.trim().split('\n').filter(Boolean).map(line => {
      const [shortName, gender, locale] = line.split('|');
      return { id: shortName, gender, locale, source: 'edge-tts' };
    });
  } catch {
    // Fallback to static list
    return Object.entries(SPANISH_VOICES)
      .filter(([, v]) => v.source === 'edge-tts')
      .map(([id, v]) => ({ id, gender: v.gender, locale: v.locale, source: 'edge-tts' }));
  }
}

// ─── METHOD 2: SYSTEM TTS ────────────────────────────────────────────────────

let _systemTtsAvailable = null;
let _systemTtsMethod = null; // 'powershell', 'say', 'espeak'

/**
 * Check if system TTS is available.
 */
async function isSystemTtsAvailable() {
  if (_systemTtsAvailable !== null) return _systemTtsAvailable;

  const platform = getPlatform();

  if (platform === 'win32') {
    try {
      const { stdout } = await run(
        'powershell -NoProfile -Command "Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices()"',
        { timeout: 10000 }
      );
      if (stdout && stdout.length > 0) {
        _systemTtsAvailable = true;
        _systemTtsMethod = 'powershell';
        return true;
      }
    } catch { /* not available */ }
  }

  if (platform === 'darwin') {
    try {
      const { stdout } = await run('say -v "? | es"', { timeout: 5000 });
      // Check if any Spanish voice is available
      if (stdout && stdout.length > 0) {
        _systemTtsAvailable = true;
        _systemTtsMethod = 'say';
        return true;
      }
    } catch { /* try espeak */ }
    // Fallback: just try running 'say' at all
    try {
      await run('say --version 2>&1 || say -v help 2>&1', { timeout: 5000 });
      _systemTtsAvailable = true;
      _systemTtsMethod = 'say';
      return true;
    } catch { /* not available */ }
  }

  // Linux or macOS fallback
  for (const cmd of ['espeak-ng', 'espeak']) {
    try {
      await run(`"${cmd}" --version`, { timeout: 5000 });
      _systemTtsAvailable = true;
      _systemTtsMethod = cmd;
      return true;
    } catch { /* try next */ }
  }

  _systemTtsAvailable = false;
  return false;
}

/**
 * Get the Spanish voice name for macOS 'say'.
 */
async function getMacSpanishVoice() {
  try {
    const { stdout } = await run('say -v "?"', { timeout: 5000 });
    const lines = stdout.split('\n');
    // Look for Spanish voices
    const spanishVoices = lines.filter(l => /es[-_]/.test(l) || /spanish/i.test(l) || /\bes\b/.test(l));
    if (spanishVoices.length > 0) {
      // Return the first Spanish voice name
      return spanishVoices[0].split(/\s{2,}/)[0].trim();
    }
  } catch { /* ignore */ }
  return 'Monica'; // Default Spanish voice on macOS
}

/**
 * Generate audio using system TTS.
 */
async function generateSystemTts(text, options = {}) {
  const platform = getPlatform();
  const outFile = tmpFile('.wav');

  if (platform === 'win32') {
    return await generateWindowsTts(text, outFile, options);
  } else if (platform === 'darwin') {
    return await generateMacTts(text, outFile, options);
  } else {
    return await generateLinuxTts(text, outFile, options);
  }
}

/**
 * Windows: PowerShell System.Speech
 */
async function generateWindowsTts(text, options = {}) {
  const outFile = tmpFile('.wav');

  // Escape text for PowerShell
  const escapedText = text.replace(/'/g, "''").replace(/`/g, '``');
  const escapedPath = outFile.replace(/'/g, "''");

  // Try to find a Spanish voice
  let voiceSelect = '';
  try {
    const { stdout } = await run(
      `powershell -NoProfile -Command "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; ($s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'es*' } | Select-Object -First 1).VoiceInfo.Name"`,
      { timeout: 10000 }
    );
    const voiceName = stdout.trim();
    if (voiceName) {
      voiceSelect = `$synth.SelectVoice('${voiceName.replace(/'/g, "''")}');`;
    }
  } catch { /* use default voice */ }

  const psScript = `
Add-Type -AssemblyName System.Speech;
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;
${voiceSelect}
$synth.Rate = 0;
$synth.OutputFormat = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono);
$synth.SetOutputToWaveFile('${escapedPath}');
$synth.Speak('${escapedText}');
$synth.Dispose();
`.trim();

  try {
    await run(`powershell -NoProfile -Command "${psScript.replace(/"/g, '\\"')}"`, { timeout: 120000 });

    if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
      throw new Error('System TTS (Windows) no generó audio');
    }

    const buffer = fs.readFileSync(outFile);
    return { buffer, format: 'wav', method: 'system-windows', voice: 'system-windows-es' };
  } finally {
    try { fs.unlinkSync(outFile); } catch { /* ignore */ }
  }
}

/**
 * macOS: say command
 */
async function generateMacTts(text, options = {}) {
  const outFile = tmpFile('.aiff');

  const macVoice = await getMacSpanishVoice();

  // Escape text for shell
  const escapedText = text.replace(/'/g, "'\\''");

  try {
    await run(`say -v "${macVoice}" -o "${outFile}" '${escapedText}'`, { timeout: 120000 });

    if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
      throw new Error('System TTS (macOS) no generó audio');
    }

    // Convert AIFF to MP3 using ffmpeg if available
    const mp3File = tmpFile('.mp3');
    try {
      await convertWithFfmpeg(outFile, mp3File);
      const buffer = fs.readFileSync(mp3File);
      try { fs.unlinkSync(mp3File); } catch { /* ignore */ }
      return { buffer, format: 'mp3', method: 'system-mac', voice: macVoice };
    } catch {
      // Return AIFF as-is if ffmpeg fails
      const buffer = fs.readFileSync(outFile);
      return { buffer, format: 'aiff', method: 'system-mac', voice: macVoice };
    }
  } finally {
    try { fs.unlinkSync(outFile); } catch { /* ignore */ }
  }
}

/**
 * Linux: espeak or espeak-ng
 */
async function generateLinuxTts(text, options = {}) {
  const outFile = tmpFile('.wav');

  // Determine espeak command
  let espeakCmd = 'espeak-ng';
  try {
    await run(`"${espeakCmd}" --version`, { timeout: 5000 });
  } catch {
    espeakCmd = 'espeak';
    try {
      await run(`"${espeakCmd}" --version`, { timeout: 5000 });
    } catch {
      throw new Error('espeak/espeak-ng no encontrado en el sistema');
    }
  }

  const escapedText = text.replace(/"/g, '\\"').replace(/`/g, '\\`');

  try {
    // espeak supports Spanish via -v es
    await run(`"${espeakCmd}" -v es -s 150 -w "${outFile}" "${escapedText}"`, { timeout: 120000 });

    if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
      throw new Error('System TTS (Linux) no generó audio');
    }

    // Convert WAV to MP3 using ffmpeg if available
    const mp3File = tmpFile('.mp3');
    try {
      await convertWithFfmpeg(outFile, mp3File);
      const buffer = fs.readFileSync(mp3File);
      try { fs.unlinkSync(mp3File); } catch { /* ignore */ }
      return { buffer, format: 'mp3', method: 'system-linux', voice: 'es' };
    } catch {
      // Return WAV as-is
      const buffer = fs.readFileSync(outFile);
      return { buffer, format: 'wav', method: 'system-linux', voice: 'es' };
    }
  } finally {
    try { fs.unlinkSync(outFile); } catch { /* ignore */ }
  }
}

// ─── METHOD 3: TIKTOK TTS ────────────────────────────────────────────────────

let _tiktokTtsAvailable = null;

/**
 * Check if TikTok TTS endpoint is reachable.
 */
async function isTikTokTtsAvailable() {
  if (_tiktokTtsAvailable !== null) return _tiktokTtsAvailable;
  try {
    const result = await httpGet('https://api16-normal-v6.tiktokv.com/media/api/text/speech/invoke/', 5000);
    // 404 would mean the endpoint is gone. 405 or 401 is fine as it's a GET to a POST endpoint.
    _tiktokTtsAvailable = result.statusCode !== 404;
  } catch {
    _tiktokTtsAvailable = false;
  }
  return _tiktokTtsAvailable;
}

// ─── METHOD X: KOKORO TTS (Local API) ────────────────────────────────────────

/**
 * Check if Kokoro TTS local API is available.
 */
async function isKokoroTtsAvailable() {
  try {
    return new Promise((resolve) => {
      const req = http.get('http://127.0.0.1:8880/v1/models', { timeout: 2000 }, (res) => {
        resolve(res.statusCode === 200);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
    });
  } catch {
    return false;
  }
}

/**
 * Generate audio using Kokoro TTS API.
 */
async function generateKokoroTts(text, options = {}) {
  const voice = options.voice || 'es_isabella';
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: "kokoro",
      input: text,
      voice: voice,
      response_format: "mp3",
      speed: 1.0
    });

    const req = http.request({
      hostname: '127.0.0.1',
      port: 8880,
      path: '/v1/audio/speech',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      if (res.statusCode !== 200) {
        return reject(new Error(`Kokoro API error: ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({
        buffer: Buffer.concat(chunks),
        format: 'mp3',
        method: 'kokoro',
        voice: voice
      }));
    });

    req.on('error', (e) => reject(new Error('No se pudo conectar a Kokoro TTS local (¿Está corriendo en 127.0.0.1:8880?): ' + e.message)));
    req.write(postData);
    req.end();
  });
}

// ── Supertonic TTS (Local HTTP Server) ─────────────────────────────────────
let _supertonicAvailable = null;

async function isSupertonicAvailable() {
  if (_supertonicAvailable !== null) return _supertonicAvailable;
  try {
    const result = await httpGet('http://127.0.0.1:7788/docs', 3000);
    _supertonicAvailable = result.statusCode === 200;
  } catch (e) {
    _supertonicAvailable = false;
  }
  return _supertonicAvailable;
}

async function generateSupertonicTts(text, options = {}) {
  const voiceName = options.voice || 'supertonic-m1';
  const voiceMap = {
    'supertonic-m1': 'M1', 'supertonic-f1': 'F1',
  };
  const style = voiceMap[voiceName] || 'M1';
  const speed = options.speed || 1.05;

  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      text: text,
      lang: 'es',
      voice_style: style,
      speed: speed,
      total_steps: 8
    });
    const parsed = new URL('http://127.0.0.1:7788/v1/tts');
    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) }
    }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`Supertonic API error: ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        resolve({ buffer: buf, format: 'wav', method: 'supertonic', voice: style });
      });
    });
    req.on('error', (e) => reject(new Error('Supertonic server no disponible. Ejecuta: pip install supertonic && supertonic serve')));
    req.setTimeout(60000, () => { req.destroy(); reject(new Error('Supertonic timeout')); });
    req.write(postData);
    req.end();
  });
}

/**
 * Generate audio using TikTok TTS.
 */
async function generateTikTokTts(text, options = {}) {
  const voice = options.voice || 'es_mx_002';
  const chunks = splitTextIntoChunks(text, 290); // TikTok limit is ~300

  const chunkBuffers = [];
  for (const chunk of chunks) {
    const buffer = await downloadTikTokChunk(chunk, voice);
    chunkBuffers.push(buffer);
  }

  if (chunkBuffers.length === 1) {
    return { buffer: chunkBuffers[0], format: 'mp3', method: 'tiktok', voice };
  }

  return await concatenateMp3Buffers(chunkBuffers);
}

/**
 * Download a single audio chunk from TikTok TTS.
 */
async function downloadTikTokChunk(text, voice) {
  const url = `https://api16-normal-v6.tiktokv.com/media/api/text/speech/invoke/?text_speaker=${voice}&req_text=${encodeURIComponent(text)}&speaker_map_type=0&aid=1233`;

  const MAX_RETRIES = 2;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await httpPost(url);
      if (res.statusCode === 200) {
        const data = JSON.parse(res.body.toString());
        if (data.status_code === 0 && data.data && data.data.v_str) {
          return Buffer.from(data.data.v_str, 'base64');
        }
        if (data.message) throw new Error(data.message);
      }
      if (attempt < MAX_RETRIES) await sleep(1000 * attempt);
    } catch (e) {
      if (attempt === MAX_RETRIES) throw e;
      await sleep(1000 * attempt);
    }
  }
  throw new Error('TikTok TTS falló después de reintentos');
}

/**
 * HTTPS POST that returns { statusCode, headers, body (Buffer) }.
 */
function httpPost(url, body = '') {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const req = https.request({
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: {
        'User-Agent': 'com.zhiliaoapp.musically/2022600030 (Linux; U; Android 7.1.2; es_ES; SM-G965N; Build/QP1A.190711.020; Cronet/TTNetVersion:5f9540bc 2022-05-19 QuicVersion:47555d55 2022-05-19)',
        'Cookie': 'sessionid=7f4051a24d5573426e9526715f203893', // Some regions/voices need this.
      },
      timeout: 15000,
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('TikTok HTTP timeout')); });
    req.write(body);
    req.end();
  });
}

// ─── METHOD 4: GOOGLE TRANSLATE TTS ──────────────────────────────────────────

let _googleTtsAvailable = null;

/**
 * Check if Google Translate TTS endpoint is reachable.
 */
async function isGoogleTtsAvailable() {
  if (_googleTtsAvailable !== null) return _googleTtsAvailable;
  try {
    const result = await httpGet('https://translate.google.com/translate_tts?ie=UTF-8&q=Hola&tl=es&client=tw-ob', 5000);
    _googleTtsAvailable = result.statusCode === 200;
  } catch {
    _googleTtsAvailable = false;
  }
  return _googleTtsAvailable;
}

/**
 * Split text into chunks of max `maxLen` characters, trying to break at sentence boundaries.
 */
function splitTextIntoChunks(text, maxLen = MAX_GOOGLE_CHUNK) {
  const chunks = [];

  // First split by sentences
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];

  let current = '';
  for (const sentence of sentences) {
    if ((current + sentence).length <= maxLen) {
      current += sentence;
    } else {
      if (current.trim()) chunks.push(current.trim());
      // If a single sentence exceeds maxLen, split by commas or spaces
      if (sentence.length > maxLen) {
        const parts = sentence.match(new RegExp(`.{1,${maxLen}}`, 'g')) || [sentence];
        for (const part of parts) {
          chunks.push(part.trim());
        }
        current = '';
      } else {
        current = sentence;
      }
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks;
}

/**
 * HTTPS GET that returns { statusCode, headers, body (Buffer) }.
 */
function httpGet(url, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const req = https.get({
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
        'Referer': 'https://translate.google.com/',
      },
      timeout: timeoutMs,
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('HTTP timeout')); });
  });
}

/**
 * Download a single audio chunk from Google Translate TTS.
 */
async function downloadGoogleChunk(textChunk, lang = 'es') {
  const encoded = encodeURIComponent(textChunk);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`;

  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await httpGet(url, 15000);
      if (res.statusCode === 200 && res.body.length > 1000) {
        return res.body; // MP3 data
      }
      // Sometimes Google rate-limits; wait and retry
      if (attempt < MAX_RETRIES) await sleep(500 * attempt);
    } catch (e) {
      if (attempt === MAX_RETRIES) throw e;
      await sleep(500 * attempt);
    }
  }
  throw new Error('Google Translate TTS falló después de reintentos');
}

/**
 * Generate audio using Google Translate TTS.
 * Splits text into chunks, downloads each, and concatenates with ffmpeg.
 */
async function generateGoogleTts(text, options = {}) {
  const chunks = splitTextIntoChunks(text, MAX_GOOGLE_CHUNK);
  if (chunks.length === 0) throw new Error('Texto vacío para Google TTS');

  // Download each chunk
  const chunkBuffers = [];
  for (let i = 0; i < chunks.length; i++) {
    const buffer = await downloadGoogleChunk(chunks[i]);
    chunkBuffers.push(buffer);
  }

  if (chunkBuffers.length === 1) {
    return { buffer: chunkBuffers[0], format: 'mp3', method: 'google', voice: 'google-es' };
  }

  // Concatenate using ffmpeg
  return await concatenateMp3Buffers(chunkBuffers);
}

/**
 * Concatenate multiple MP3 buffers using ffmpeg.
 */
async function concatenateMp3Buffers(buffers) {
  const tmpDirPath = tmpDir();
  const concatListFile = path.join(tmpDirPath, `concat_${crypto.randomUUID()}.txt`);
  const outFiles = [];

  try {
    // Write each buffer to a temp file
    for (let i = 0; i < buffers.length; i++) {
      const f = path.join(tmpDirPath, `chunk_${crypto.randomUUID()}.mp3`);
      fs.writeFileSync(f, buffers[i]);
      outFiles.push(f);
    }

    // Create ffmpeg concat list
    const concatContent = outFiles.map(f => `file '${f.replace(/'/g, "'\\''")}'`).join('\n');
    fs.writeFileSync(concatListFile, concatContent);

    // Run ffmpeg concat
    const outFile = tmpFile('.mp3');
    await convertWithFfmpeg(concatListFile, outFile, ['-f', 'concat', '-safe', '0']);

    const buffer = fs.readFileSync(outFile);
    try { fs.unlinkSync(outFile); } catch { /* ignore */ }
    return { buffer, format: 'mp3', method: 'google', voice: 'google-es' };
  } finally {
    // Cleanup
    for (const f of outFiles) {
      try { fs.unlinkSync(f); } catch { /* ignore */ }
    }
    try { fs.unlinkSync(concatListFile); } catch { /* ignore */ }
  }
}

/**
 * Generar un buffer de silencio de N segundos usando ffmpeg
 */
async function generateSilence(durationSeconds) {
  const outFile = tmpFile('.mp3');
  const ffmpegPath = await getFfmpegPath();
  if (!ffmpegPath) throw new Error('ffmpeg no encontrado para generar silencio');
  
  await run(`"${ffmpegPath}" -f lavfi -i anullsrc=r=44100:cl=mono -t ${durationSeconds} -q:a 9 -acodec libmp3lame "${outFile}"`);
  const buffer = fs.readFileSync(outFile);
  try { fs.unlinkSync(outFile); } catch { /* ignore */ }
  return buffer;
}

// ─── FFMPEG HELPERS ───────────────────────────────────────────────────────────

let _ffmpegPath = null;

/**
 * Get ffmpeg path. Tries ffmpeg-static package first, then system ffmpeg.
 */
async function getFfmpegPath() {
  if (_ffmpegPath) return _ffmpegPath;

  // Try ffmpeg-static npm package
  try {
    const staticPath = require('ffmpeg-static');
    if (staticPath && fs.existsSync(staticPath)) {
      _ffmpegPath = staticPath;
      return _ffmpegPath;
    }
  } catch { /* not installed */ }

  // Try system ffmpeg
  try {
    const { stdout } = await run('which ffmpeg 2>/dev/null || where ffmpeg 2>NUL', { timeout: 5000 });
    if (stdout.trim()) {
      _ffmpegPath = stdout.trim().split('\n')[0].trim();
      return _ffmpegPath;
    }
  } catch { /* not found */ }

  return null;
}

/**
 * Convert an input file to an output file using ffmpeg.
 * Extra args can be prepended to the input side.
 */
async function convertWithFfmpeg(inputPath, outputPath, extraInputArgs = []) {
  const ffmpegPath = await getFfmpegPath();
  if (!ffmpegPath) throw new Error('ffmpeg no encontrado');

  const args = [
    ...extraInputArgs,
    '-i', inputPath,
    '-y', // overwrite output
    '-vn', // no video
    '-acodec', 'libmp3lame',
    '-q:a', '2',
    outputPath,
  ];

  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', d => { stderr += d.toString(); });
    proc.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-500)}`));
    });
    proc.on('error', reject);
  });
}

// ─── MAIN API ─────────────────────────────────────────────────────────────────

/**
 * Generate narration audio from text.
 *
 * @param {string} text - Spanish text to convert to speech
 * @param {object} options - Options: { voice, rate, pitch, method }
 *   - voice: Voice ID (default: 'es-MX-JorgeNeural')
 *   - rate: Speech rate like '+0%', '+20%', '-10%' (edge-tts only)
 *   - pitch: Pitch adjustment like '+0Hz', '+50Hz' (edge-tts only)
 *   - method: 'auto' | 'edge-tts' | 'system' | 'google' (default: 'auto')
 * @returns {Promise<Buffer>} Audio data as a Buffer (MP3 or WAV)
 */
async function generateNarration(text, options = {}) {
  const textLimpio = cleanText(text);
  if (!textLimpio) {
    throw new Error('Texto vacío o inválido para generar narración');
  }

  const opts = {
    voice: options.voice || DEFAULT_VOICE,
    rate: options.rate || '+0%',
    pitch: options.pitch || '+0Hz',
    method: options.method || 'auto',
  };

  // ── MANEJO DE PAUSAS DRAMÁTICAS (PAUSA) ──
  if (textLimpio.includes('(PAUSA)')) {
    const parts = textLimpio.split('(PAUSA)').map(p => p.trim()).filter(Boolean);
    const partBuffers = [];
    
    for (const part of parts) {
      // Llamada recursiva para cada parte (sin el token PAUSA)
      const partBuffer = await generateNarration(part, { ...opts, method: 'auto' });
      partBuffers.push(partBuffer);
      
      // Añadir silencio de 1.5s (excepto al final)
      if (parts.indexOf(part) < parts.length - 1) {
        const silenceBuffer = await generateSilence(1.5);
        partBuffers.push(silenceBuffer);
      }
    }
    
    return (await concatenateMp3Buffers(partBuffers)).buffer;
  }

  const errors = [];

  if (opts.method === 'auto') {
    // Try each method in order of preference

    // 1. Edge-TTS
    try {
      const available = await isEdgeTtsAvailable();
      if (available) {
        const result = await generateEdgeTts(text, opts);
        return result.buffer;
      }
    } catch (e) {
      errors.push(`Edge-TTS: ${e.message}`);
    }

    // 1.0 Supertonic TTS (Local - mejor calidad)
    try {
      const isSupertonicVoice = opts.voice.startsWith('supertonic-') || SPANISH_VOICES[opts.voice]?.source === 'supertonic';
      if (isSupertonicVoice || errors.length > 0) {
        const available = await isSupertonicAvailable();
        if (available) {
          const result = await generateSupertonicTts(text, { ...opts, voice: isSupertonicVoice ? opts.voice : 'supertonic-m1' });
          return result.buffer;
        } else if (isSupertonicVoice) {
          errors.push('Supertonic: servidor no disponible. Ejecuta: pip install supertonic && supertonic serve');
        }
      }
    } catch (e) {
      errors.push(`Supertonic TTS: ${e.message}`);
    }

    // 1.1 Kokoro TTS (Local)
    try {
      const kokoroVoice = opts.voice.startsWith('es_') && SPANISH_VOICES[opts.voice]?.source === 'kokoro'
        ? opts.voice
        : null;
      if (kokoroVoice || errors.length > 0) {
        const available = await isKokoroTtsAvailable();
        if (available) {
          const result = await generateKokoroTts(text, { ...opts, voice: kokoroVoice || 'es_isabella' });
          return result.buffer;
        }
      }
    } catch (e) {
      errors.push(`Kokoro TTS: ${e.message}`);
    }

    // 1.5. TikTok TTS (Very popular for viral videos)
    try {
      const tiktokVoice = opts.voice.startsWith('es_') && SPANISH_VOICES[opts.voice]?.source === 'tiktok'
        ? opts.voice
        : null;
      
      // If a specific TikTok voice is requested OR if edge-tts failed and we want to try another good one
      if (tiktokVoice || errors.length > 0) {
        const available = await isTikTokTtsAvailable();
        if (available) {
          const result = await generateTikTokTts(text, { ...opts, voice: tiktokVoice || 'es_mx_002' });
          return result.buffer;
        }
      }
    } catch (e) {
      errors.push(`TikTok TTS: ${e.message}`);
    }

    // 2. System TTS
    try {
      const available = await isSystemTtsAvailable();
      if (available) {
        const result = await generateSystemTts(text, opts);
        return result.buffer;
      }
    } catch (e) {
      errors.push(`System TTS: ${e.message}`);
    }

    // 3. Google Translate TTS
    try {
      const result = await generateGoogleTts(text, opts);
      return result.buffer;
    } catch (e) {
      errors.push(`Google TTS: ${e.message}`);
    }

    throw new Error(
      'Todos los métodos de TTS fallaron:\n' + errors.map((e, i) => `  ${i + 1}. ${e}`).join('\n')
    );
  }

  // Specific method requested
  if (opts.method === 'edge-tts') {
    const available = await isEdgeTtsAvailable();
    if (!available) throw new Error('Edge-TTS no disponible (se requiere Python + paquete edge-tts)');
    const result = await generateEdgeTts(text, opts);
    return result.buffer;
  }

  if (opts.method === 'system') {
    const available = await isSystemTtsAvailable();
    if (!available) throw new Error('System TTS no disponible en este sistema');
    const result = await generateSystemTts(text, opts);
    return result.buffer;
  }

  if (opts.method === 'google') {
    const result = await generateGoogleTts(text, opts);
    return result.buffer;
  }

  if (opts.method === 'tiktok') {
    const result = await generateTikTokTts(text, opts);
    return result.buffer;
  }

  if (opts.method === 'kokoro') {
    const result = await generateKokoroTts(text, opts);
    return result.buffer;
  }

  throw new Error(`Método TTS desconocido: "${opts.method}". Usa: auto, edge-tts, kokoro, tiktok, system, google`);
}

/**
 * List available Spanish voices.
 * Returns an array of voice objects: { id, gender, locale, source, label }
 *
 * @returns {Promise<Array>}
 */
async function listVoices() {
  const voices = [];

  // Edge-TTS voices (dynamic if available, static otherwise)
  const edgeAvailable = await isEdgeTtsAvailable();
  if (edgeAvailable) {
    try {
      const dynamicVoices = await listEdgeTtsVoices();
      for (const v of dynamicVoices) {
        const staticInfo = SPANISH_VOICES[v.id];
        voices.push({
          id: v.id,
          gender: v.gender,
          locale: v.locale,
          source: 'edge-tts',
          label: staticInfo?.label || `${v.id} (${v.gender}, ${v.locale})`,
          available: true,
        });
      }
    } catch {
      // Fallback to static list
    }
  }

  // TikTok voices
  const tiktokAvailable = await isTikTokTtsAvailable();
  for (const [id, info] of Object.entries(SPANISH_VOICES)) {
    if (info.source === 'tiktok') {
      voices.push({
        id,
        gender: info.gender,
        locale: info.locale,
        source: 'tiktok',
        label: info.label,
        available: tiktokAvailable,
      });
    }
  }

  // If no dynamic voices, add static edge-tts voices
  if (voices.filter(v => v.source === 'edge-tts').length === 0) {
    for (const [id, info] of Object.entries(SPANISH_VOICES)) {
      if (info.source === 'edge-tts') {
        voices.push({
          id,
          gender: info.gender,
          locale: info.locale,
          source: 'edge-tts',
          label: info.label,
          available: edgeAvailable,
        });
      }
    }
  }

  // System TTS voices
  const sysAvailable = await isSystemTtsAvailable();
  const platform = getPlatform();

  if (platform === 'win32') {
    voices.push({
      id: 'system-windows-es',
      gender: 'Male',
      locale: 'es',
      source: 'system',
      label: 'Windows Spanish (Sistema)',
      available: sysAvailable,
    });
  } else if (platform === 'darwin') {
    const macVoice = await getMacSpanishVoice();
    voices.push({
      id: 'system-mac-es',
      gender: 'Male',
      locale: 'es',
      source: 'system',
      label: `macOS ${macVoice} (Sistema)`,
      available: sysAvailable,
    });
  } else {
    voices.push({
      id: 'system-linux-es',
      gender: 'Male',
      locale: 'es',
      source: 'system',
      label: 'Linux espeak Spanish (Sistema)',
      available: sysAvailable,
    });
  }

  // Google Translate voice
  const googleAvailable = await isGoogleTtsAvailable();
  voices.push({
    id: 'google-es',
    gender: 'Female',
    locale: 'es',
    source: 'google',
    label: 'Google Translate Spanish',
    available: googleAvailable,
  });

  return voices;
}

/**
 * Check which TTS methods are available on this system.
 *
 * @returns {Promise<object>} { edgeTts: boolean, kokoro: boolean, system: boolean, google: boolean, best: string }
 */
async function isAvailable() {
  const [edgeTts, tiktok, kokoro, supertonic, system, google] = await Promise.all([
    isEdgeTtsAvailable().catch(() => false),
    isTikTokTtsAvailable().catch(() => false),
    isKokoroTtsAvailable().catch(() => false),
    isSupertonicAvailable().catch(() => false),
    isSystemTtsAvailable().catch(() => false),
    isGoogleTtsAvailable().catch(() => false),
  ]);

  let best = 'none';
  if (supertonic) best = 'supertonic';
  else if (edgeTts) best = 'edge-tts';
  else if (kokoro) best = 'kokoro';
  else if (tiktok) best = 'tiktok';
  else if (system) best = 'system';
  else if (google) best = 'google';

  return { edgeTts, tiktok, kokoro, supertonic, system, google, best };
}

/**
 * Get information about which method will be used.
 *
 * @param {object} options - Same options as generateNarration
 * @returns {Promise<object>} { method, available, description, voice }
 */
async function getMethodInfo(options = {}) {
  const method = options.method || 'auto';
  const voice = options.voice || DEFAULT_VOICE;

  if (method === 'auto') {
    const avail = await isAvailable();
    return {
      method: avail.best,
      auto: true,
      available: avail.best !== 'none',
      description: avail.best === 'edge-tts'
        ? 'Microsoft Edge TTS vía Python (alta calidad, voces neurales en español)'
        : avail.best === 'kokoro'
        ? 'Kokoro TTS Local (Calidad máxima humana)'
        : avail.best === 'tiktok'
        ? 'TikTok TTS (voces virales, requiere internet)'
        : avail.best === 'system'
        ? 'TTS del sistema operativo (calidad media, sin dependencias externas)'
        : avail.best === 'google'
        ? 'Google Translate TTS (calidad media-baja, requiere internet)'
        : 'Ningún método de TTS disponible',
      voice: avail.best === 'edge-tts' ? voice
           : avail.best === 'system' ? `system-${getPlatform()}`
           : avail.best === 'google' ? 'google-es'
           : avail.best === 'kokoro' ? 'es_isabella'
           : null,
      allMethods: avail,
    };
  }

  const methodCheckers = {
    'edge-tts': isEdgeTtsAvailable,
    'kokoro': isKokoroTtsAvailable,
    'system': isSystemTtsAvailable,
    'google': isGoogleTtsAvailable,
  };

  const methodDescriptions = {
    'edge-tts': 'Microsoft Edge TTS vía Python (alta calidad, voces neurales en español)',
    'kokoro': 'Kokoro TTS Local (Calidad máxima humana)',
    'tiktok': 'TikTok TTS (voces virales, requiere internet)',
    'system': 'TTS del sistema operativo (calidad media, sin dependencias externas)',
    'google': 'Google Translate TTS (calidad media-baja, requiere internet)',
  };

  const checker = methodCheckers[method];
  const available = checker ? await checker().catch(() => false) : false;

  return {
    method,
    auto: false,
    available,
    description: methodDescriptions[method] || `Método desconocido: ${method}`,
    voice: method === 'edge-tts' ? voice
         : method === 'system' ? `system-${getPlatform()}`
         : method === 'google' ? 'google-es'
         : null,
  };
}

// ─── RESET CACHE (for testing) ───────────────────────────────────────────────

function _resetCache() {
  _edgeTtsAvailable = null;
  _tiktokTtsAvailable = null;
  _systemTtsAvailable = null;
  _systemTtsMethod = null;
  _googleTtsAvailable = null;
  _ffmpegPath = null;
}

// ─── EXPORTS ──────────────────────────────────────────────────────────────────

module.exports = {
  generateNarration,
  listVoices,
  isAvailable,
  getMethodInfo,
  // Exposed for testing / advanced use
  _resetCache,
  _SPANISH_VOICES: SPANISH_VOICES,
  _splitTextIntoChunks: splitTextIntoChunks,
};
