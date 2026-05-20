// src/video-editor.js — Editor de video con FFmpeg NATIVO v2.0
// Subtítulos ASS avanzados con animaciones, verificación de integridad,
// soporte para 30+ escenas, re-encode de webm, y pipeline robusto.

const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
const path = require('path');
const fs = require('fs');

// Configurar ruta de FFmpeg
let ffmpegPath = ffmpegStatic;
if (!ffmpegPath) {
  ffmpegPath = 'ffmpeg';
}
ffmpeg.setFfmpegPath(ffmpegPath);

function getFFmpegPath() {
  return ffmpegPath;
}

// ═══════════════════════════════════════════════════════════
//  ESTILOS DE SUBTÍTULOS ASS
// ═══════════════════════════════════════════════════════════

const SUBTITLE_STYLES = {
  classic: {
    name: 'Clasico Blanco',
    fontName: 'Arial',
    fontSize: 56,
    primaryColour: '&H00FFFFFF',
    outlineColour: '&H00000000',
    backColour: '&H80000000',
    bold: true,
    borderStyle: 1,
    outline: 3,
    shadow: 1,
    alignment: 2,
    marginV: 140
  },
  bold_impact: {
    name: 'Impact Bold',
    fontName: 'Impact',
    fontSize: 62,
    primaryColour: '&H00FFFF00',
    outlineColour: '&H00000000',
    backColour: '&H00000000',
    bold: true,
    borderStyle: 1,
    outline: 4,
    shadow: 0,
    alignment: 2,
    marginV: 150
  },
  karaoke: {
    name: 'Karaoke Animado',
    fontName: 'Arial Black',
    fontSize: 58,
    primaryColour: '&H0000FFFF',
    outlineColour: '&H00000080',
    backColour: '&H00000000',
    bold: true,
    borderStyle: 1,
    outline: 3,
    shadow: 1,
    alignment: 2,
    marginV: 140
  },
  movie: {
    name: 'Estilo Pelicula',
    fontName: 'Georgia',
    fontSize: 50,
    primaryColour: '&H00E0E0E0',
    outlineColour: '&H00000000',
    backColour: '&H40000000',
    bold: false,
    italic: true,
    borderStyle: 3,
    outline: 2,
    shadow: 0,
    alignment: 2,
    marginV: 140
  },
  neon: {
    name: 'Neón Glow',
    fontName: 'Arial Black',
    fontSize: 46,                    // Aumentado de 32 → 46
    primaryColour: '&H00FF00FF',
    outlineColour: '&H00FF0080',
    backColour: '&H00000000',
    bold: true,
    borderStyle: 1,
    outline: 4,
    shadow: 0,
    alignment: 2,
    marginV: 125
  },
  minimal: {
    name: 'Minimalista',
    fontName: 'Arial',
    fontSize: 36,                    // Aumentado de 24 → 36
    primaryColour: '&H00FFFFFF',
    outlineColour: '&H40000000',
    backColour: '&H00000000',
    bold: false,
    borderStyle: 1,
    outline: 1,
    shadow: 0,
    alignment: 2,
    marginV: 120
  },
  top_bar: {
    name: 'Barra Superior',
    fontName: 'Arial',
    fontSize: 38,                    // Aumentado de 26 → 38
    primaryColour: '&H00FFFFFF',
    outlineColour: '&H00000000',
    backColour: '&HC0000000',
    bold: true,
    borderStyle: 3,
    outline: 0,
    shadow: 0,
    alignment: 8,                    // Arriba centro (se queda arriba)
    marginV: 40
  },
  viral: {
    name: 'Viral Shorts',
    fontName: 'Arial Black',
    fontSize: 52,                    // Aumentado de 38 -> 52
    primaryColour: '&H0000FFFF',
    outlineColour: '&H00000000',
    backColour: '&H00000000',
    bold: true,
    borderStyle: 1,
    outline: 3,
    shadow: 1,
    alignment: 2,
    marginV: 120
  },
  horror_typewriter: {
    name: 'Horror Typewriter',
    fontName: 'Courier New',
    fontSize: 48,
    primaryColour: '&H00FFFFFF',    // Blanco
    outlineColour: '&H00000000',    // Negro borde
    backColour: '&HAA000000',       // Fondo negro semi-transparente
    bold: false,
    italic: false,
    borderStyle: 3,                  // Caja opaca (fondo oscuro)
    outline: 2,
    shadow: 2,
    alignment: 2,
    marginV: 130,
    // Metadatos extra para el efecto especial en generateASSByScene
    _typewriter: true,
    _flickerColor: '&H00FF0000'     // Rojo para el parpadeo
  },
  horror_red: {
    name: 'Horror Rojo',
    fontName: 'Arial Black',
    fontSize: 50,
    primaryColour: '&H000000FF',    // Rojo (BGR)
    outlineColour: '&H00000000',    // Negro
    backColour: '&H00000000',
    bold: true,
    italic: false,
    borderStyle: 1,
    outline: 4,
    shadow: 3,
    alignment: 2,
    marginV: 125
  },
  reddit_card: {
    name: 'Reddit Card (Hook)',
    fontName: 'Arial',
    fontSize: 46,
    primaryColour: '&H00FFFFFF',    // Blanco
    outlineColour: '&H00000000',    // Negro
    backColour: '&H00000000',
    bold: true,
    borderStyle: 1,
    outline: 2,
    shadow: 4,
    alignment: 5,                   // Centro absoluto
    marginV: 0
  },
  reddit_comment: {
    name: 'Reddit Comment',
    fontName: 'Verdana',
    fontSize: 42,
    primaryColour: '&H00E0E0E0',
    outlineColour: '&H00000000',
    backColour: '&H40000000',
    bold: false,
    borderStyle: 1,
    outline: 1,
    shadow: 0,
    alignment: 2,
    marginV: 100
  }
};

// ═══════════════════════════════════════════════════════════
//  GENERACIÓN DE ARCHIVOS ASS (AVANZADO)
// ═══════════════════════════════════════════════════════════

/**
 * Generar archivo ASS con estilo avanzado y animaciones opcionales
 * @param {string} narrationText - Texto de narración
 * @param {number} totalDurationSeconds - Duración total del video
 * @param {object} styleOptions - Opciones de estilo: { style: 'viral', animate: true, maxCharsPerLine: 30 }
 * @returns {string} Contenido del archivo ASS
 */
function generateASS(narrationText, totalDurationSeconds, styleOptions = {}) {
  const styleName = styleOptions.style || 'viral';
  const baseStyle = SUBTITLE_STYLES[styleName] || SUBTITLE_STYLES.viral;
  // Permitir override del tamaño desde la UI
  const style = (styleOptions.fontSize || styleOptions.marginV)
    ? { ...baseStyle,
        ...(styleOptions.fontSize ? { fontSize: styleOptions.fontSize } : {}),
        ...(styleOptions.marginV  ? { marginV:  styleOptions.marginV  } : {}) }
    : baseStyle;
  const animate = styleOptions.animate !== false;
  const maxCharsPerLine = styleOptions.maxCharsPerLine || 35;

  // Dividir narracion en oraciones (comas removidas para legibilidad en subtitulos)
  const cleanText = narrationText.replace(/,\s*/g, ' ');
  const sentences = cleanText
    .split(/(?<=[.!?;:])\s+/)
    .filter(s => s.trim().length > 0);

  if (sentences.length === 0) return '';

  // Calcular duración por oración basado en longitud
  const totalChars = sentences.reduce((sum, s) => sum + s.length, 0);
  const timePerChar = totalDurationSeconds / Math.max(totalChars, 1);

  // Generar script ASS
  let ass = '[Script Info]\n';
  ass += 'Title: Meta Studio Pro Subtitles\n';
  ass += 'ScriptType: v4.00+\n';
  ass += 'PlayResX: 1080\n';
  ass += 'PlayResY: 1920\n';
  ass += 'WrapStyle: 0\n';
  ass += 'ScaledBorderAndShadow: yes\n\n';

  // Estilos
  ass += '[V4+ Styles]\n';
  ass += 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, ';
  ass += 'Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, ';
  ass += 'BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n';

  // Estilo principal
  ass += `Style: ${styleName},${style.fontName},${style.fontSize},`;
  ass += `${style.primaryColour},&H000000FF,${style.outlineColour},${style.backColour},`;
  ass += `${style.bold ? -1 : 0},${style.italic ? -1 : 0},0,0,100,100,0,0,`;
  ass += `${style.borderStyle},${style.outline},${style.shadow},${style.alignment},`;
  ass += `10,10,${style.marginV},1\n`;

  // Estilo de animación (aparecer letra por letra)
  if (animate) {
    ass += `Style: ${styleName}_anim,${style.fontName},${style.fontSize},`;
    ass += `${style.primaryColour},&H000000FF,${style.outlineColour},${style.backColour},`;
    ass += `-1,0,0,0,100,100,0,0,`;
    ass += `${style.borderStyle},${style.outline},${style.shadow},${style.alignment},`;
    ass += `10,10,${style.marginV},1\n`;
  }

  // Eventos
  ass += '\n[Events]\n';
  ass += 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';

  let currentTime = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim();
    if (!sentence) continue;

    // Calcular duración de esta oración proporcional a su longitud
    const sentenceDuration = Math.max(sentence.length * timePerChar, 2.0);
    const endTime = Math.min(currentTime + sentenceDuration, totalDurationSeconds);

    // Dividir oración larga en múltiples líneas
    const lines = wrapText(sentence, maxCharsPerLine);
    const displayText = lines.join('\\N'); // \N es salto de línea en ASS

    if (animate && sentence.length <= 60) {
      // ── Animación: aparecer palabra por palabra ──
      const words = sentence.split(' ');
      const wordDuration = sentenceDuration / words.length;
      let wordTime = currentTime;

      for (let w = 0; w < words.length; w++) {
        const wordEnd = wordTime + wordDuration;
        const textSoFar = words.slice(0, w + 1).join(' ');

        // Mostrar texto acumulado con la palabra nueva resaltada
        const displayWords = words.map((word, idx) => {
          if (idx < w) return word;
          if (idx === w) return `{\\c&H0000FFFF&}${word}{\\c${style.primaryColour}}`; // Amarillo para palabra actual
          return word;
        }).join(' ');

        ass += `Dialogue: 0,${formatASSTime(wordTime)},${formatASSTime(wordEnd)},${styleName}_anim,,0,0,0,,${displayWords}\n`;
        wordTime = wordEnd;
      }
    } else {
      // ── Sin animación: mostrar oración completa ──
      // Efecto fade in/out
      const fadeInDuration = 0.3;
      const fadeOutDuration = 0.3;
      const effect = `{\\fade(255,255,0,${Math.round(currentTime * 1000)},${Math.round((currentTime + fadeInDuration) * 1000)},${Math.round((endTime - fadeOutDuration) * 1000)},${Math.round(endTime * 1000)})}`;

      ass += `Dialogue: 0,${formatASSTime(currentTime)},${formatASSTime(endTime)},${styleName},,0,0,0,,${effect}${displayText}\n`;
    }

    currentTime = endTime + 0.15; // Pequeño gap entre oraciones
  }

  return ass;
}


/**
 * Genera subtítulos ASS sincronizados POR ESCENA.
 * Cada escena tiene su fragmento de narración y duración real del clip.
 */
function generateASSByScene(escenas, totalDuracion, styleOptions) {
  styleOptions = styleOptions || {};
  var styleName = styleOptions.style || 'viral';
  var baseStyle = SUBTITLE_STYLES[styleName] || SUBTITLE_STYLES.viral;
  var style = (styleOptions.fontSize || styleOptions.marginV)
    ? Object.assign({}, baseStyle,
        styleOptions.fontSize ? { fontSize: styleOptions.fontSize } : {},
        styleOptions.marginV  ? { marginV:  styleOptions.marginV  } : {})
    : baseStyle;
  var animate = styleOptions.animate !== false;
  var maxCharsPerLine = styleOptions.maxCharsPerLine || 35;

  var totalClipDuration = escenas.reduce(function(sum, e) { return sum + (e.duracion || 5); }, 0);
  var scale = (totalDuracion > 0 && totalClipDuration > 0) ? (totalDuracion / totalClipDuration) : 1;

  var ass = '[Script Info]\n';
  ass += 'Title: Meta Studio Pro Subtitles by scene\n';
  ass += 'ScriptType: v4.00+\n';
  ass += 'PlayResX: 1080\n';
  ass += 'PlayResY: 1920\n';
  ass += 'WrapStyle: 0\n';
  ass += 'ScaledBorderAndShadow: yes\n\n';
  ass += '[V4+ Styles]\n';
  ass += 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n';
  ass += 'Style: ' + styleName + ',' + style.fontName + ',' + style.fontSize + ',';
  ass += style.primaryColour + ',&H000000FF,' + style.outlineColour + ',' + style.backColour + ',';
  ass += (style.bold ? -1 : 0) + ',' + (style.italic ? -1 : 0) + ',0,0,100,100,0,0,';
  ass += style.borderStyle + ',' + style.outline + ',' + style.shadow + ',' + style.alignment + ',';
  ass += '10,10,' + style.marginV + ',1\n';
  if (animate) {
    ass += 'Style: ' + styleName + '_anim,' + style.fontName + ',' + style.fontSize + ',';
    ass += style.primaryColour + ',&H000000FF,' + style.outlineColour + ',' + style.backColour + ',';
    ass += '-1,0,0,0,100,100,0,0,';
    ass += style.borderStyle + ',' + style.outline + ',' + style.shadow + ',' + style.alignment + ',';
    ass += '10,10,' + style.marginV + ',1\n';
  }
  ass += '\n[Events]\n';
  ass += 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';

  var currentTime = 0;

  for (var s = 0; s < escenas.length; s++) {
    var escena = escenas[s];
    var narracion = (escena.narracion || '').trim();
    // Quitar comas para mejor legibilidad en subtitulos (no afecta la narracion de audio)
    narracion = narracion.replace(/,\s*/g, ' ');
    var clipDuration = (escena.duracion || 5) * scale;

    if (!narracion) { currentTime += clipDuration; continue; }

    var sentences = narracion.split(/(?<=[.!?,;:])\s+/).map(function(x) { return x.trim(); }).filter(Boolean);
    if (sentences.length === 0) sentences = [narracion];

    var totalChars = sentences.reduce(function(sum, x) { return sum + x.length; }, 0);
    var timePerChar = clipDuration / Math.max(totalChars, 1);
    var sceneSentenceTime = currentTime;

    for (var i = 0; i < sentences.length; i++) {
      var sentence = sentences[i];
      if (!sentence) continue;
      var sentenceDuration = Math.max(sentence.length * timePerChar, 1.5);
      var endTime = Math.min(sceneSentenceTime + sentenceDuration, currentTime + clipDuration - 0.1);
      var lines = wrapText(sentence, maxCharsPerLine);
      var displayText = lines.join('\\N');

      if (animate && sentence.length <= 120) {
        var words = sentence.split(/\s+/).filter(Boolean);
        var chunkSize = 2; // Mostrar de a 2 palabras para efecto "pop"
        var wordDuration = (endTime - sceneSentenceTime) / Math.max(words.length, 1);
        var currentTimeRef = sceneSentenceTime;

        for (var w = 0; w < words.length; w += chunkSize) {
          var chunk = words.slice(w, w + chunkSize);
          var chunkDuration = wordDuration * chunk.length;
          var chunkEnd = Math.min(currentTimeRef + chunkDuration, endTime);
          
          // Efecto Viral: Inteligente por Palabras
          var displayChunk = chunk.map(function(word, idx) {
            var cleanWord = word.replace(/[.,!?;:]/g, '').toLowerCase();
            var effect = '';
            
            // Palabras de IMPACTO / HORROR -> Rojo + Sacudida
            if (cleanWord.match(/muerte|sangre|asesino|terror|fantasma|grito|oscuro|miedo|horror|diablo|demonio|entidad|paranormal|creepypasta/)) {
              effect = '{\\c&H000000FF&\\t(0,100,\\fscx120\\fscy120)\\t(100,200,\\fscx100\\fscy100)}'; // Rojo + Latido
            } 
            // Palabras de RIQUEZA / ÉXITO -> Amarillo (ya es el default de resaltado)
            else if (cleanWord.match(/oro|dinero|rico|secreto|exito|viral|millon|multimillonario|fortuna|tesoro|dolares/)) {
              effect = '{\\c&H0000FFFF&\\fscx115\\fscy115}'; // Amarillo + Zoom
            }
            // Palabras de TECNOLOGÍA / IA -> Cyan
            else if (cleanWord.match(/ia|robot|futuro|tecnologia|espacio|cosmos|universo|hacker|digital|codigo/)) {
              effect = '{\\c&HFFFF0000&\\fscx110\\fscy110}'; // Cyan (BGR: Blue+Green) -> HFFFF0000 es azul puro en BGR? No, BGR es BBGGRR. Cyan es HFFFF00.
              effect = '{\\c&HFFFF00&\\fscx110\\fscy110}'; // Cyan (BGR)
            }
            
            if (idx === 0) {
              // Si no hubo efecto especial, usar el resaltado estándar
              if (!effect) effect = '{\\fscx115\\fscy115\\c&H0000FFFF&}';
              return effect + word + '{\\fscx100\\fscy100\\c' + style.primaryColour + '}';
            }
            
            // Si la palabra no es la primera del chunk pero tiene efecto especial, aplicarlo
            return effect ? effect + word + '{\\c' + style.primaryColour + '}' : word;
          }).join(' ');

          ass += 'Dialogue: 0,' + formatASSTime(currentTimeRef) + ',' + formatASSTime(chunkEnd) + ',' + styleName + '_anim,,0,0,0,,' + displayChunk + '\n';
          currentTimeRef = chunkEnd;
        }
      } else {
        ass += 'Dialogue: 0,' + formatASSTime(sceneSentenceTime) + ',' + formatASSTime(endTime) + ',' + styleName + ',,0,0,0,,' + displayText + '\n';
      }
      sceneSentenceTime = endTime + 0.1;
      if (sceneSentenceTime >= currentTime + clipDuration) break;
    }
    currentTime += clipDuration;
  }
  return ass;
}


/**
 * Generar archivo SRT (compatibilidad)
 */
function generateSRT(narrationText, totalDurationSeconds) {
  const lines = narrationText.split(/(?<=[.!?])\s+/).filter(Boolean);
  const timePerLine = totalDurationSeconds / Math.max(lines.length, 1);

  return lines.map((line, i) => {
    const start = i * timePerLine;
    const end = (i + 1) * timePerLine;
    return `${i + 1}\n${formatSRTTime(start)} --> ${formatSRTTime(end)}\n${line}\n`;
  }).join('\n');
}

/**
 * Dividir texto en líneas de máximo N caracteres (sin cortar palabras)
 */
function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if (currentLine.length + word.length + 1 > maxChars && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = currentLine ? currentLine + ' ' + word : word;
    }
  }
  if (currentLine) lines.push(currentLine);

  return lines;
}

/**
 * Formatear tiempo para ASS (H:MM:SS.CC)
 */
function formatASSTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds % 1) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/**
 * Formatear tiempo para SRT (HH:MM:SS,mmm)
 */
function formatSRTTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

// ═══════════════════════════════════════════════════════════
//  COMBINAR VIDEOS
// ═══════════════════════════════════════════════════════════

/**
 * Combinar múltiples clips de video en uno solo, con audio y subtítulos opcionales.
 * Soporta hasta 30+ clips sin problemas de memoria.
 *
 * @param {string[]} clipPaths - Rutas de los clips a combinar
 * @param {string|null} audioPath - Ruta del audio (narración)
 * @param {string|null} subtitlePath - Ruta del archivo ASS o SRT
 * @param {string} outputPath - Ruta de salida
 * @param {object} options - Opciones: { subtitleStyle, burnSubtitles: true }
 * @returns {Promise<string>} Ruta del archivo de salida
 */

/**
 * Combina clips de video con transiciones xfade suaves entre escenas.
 * Reemplaza el concat demuxer (cortes duros) por un filter_complex xfade.
 *
 * @param {string[]} clips  - Rutas a los clips ya normalizados
 * @param {number}   fadeDur - Duración de cada transición en segundos (default: 0.35)
 * @param {string}   transition - Tipo de xfade: 'fade' | 'fadeblack' | 'dissolve'
 * @returns {Promise<{filterComplex: string, finalLabel: string}>}
 */
async function buildXfadeFilter(clips, fadeDur = 0.35, transition = 'fade') {
  const { execFile } = require('child_process');
  const { promisify } = require('util');
  const execFileAsync = promisify(execFile);

  // Obtener duración real de cada clip
  const durations = [];
  for (const clip of clips) {
    try {
      const { stdout } = await execFileAsync(getFFmpegPath().replace('ffmpeg', 'ffprobe'), [
        '-v', 'quiet',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        clip
      ]);
      durations.push(parseFloat(stdout.trim()) || 5);
    } catch (e) {
      durations.push(5);
    }
  }

  const n = clips.length;
  const parts = [];
  let offset = 0;

  for (let i = 0; i < n - 1; i++) {
    const inA = i === 0 ? '[0:v]' : `[vx${i}]`;
    const inB = `[${i + 1}:v]`;
    const outV = i === n - 2 ? '[vout]' : `[vx${i + 1}]`;

    if (i === 0) {
      offset = durations[0] - fadeDur;
    } else {
      offset += durations[i] - fadeDur;
    }

    parts.push(
      `${inA}${inB}xfade=transition=${transition}:duration=${fadeDur}:offset=${offset.toFixed(4)}${outV}`
    );
  }

  // Audio: acrossfade chain
  const audioParts = [];
  for (let i = 0; i < n - 1; i++) {
    const inA = i === 0 ? '[0:a]' : `[ax${i}]`;
    const inB = `[${i + 1}:a]`;
    const outA = i === n - 2 ? '[aout]' : `[ax${i + 1}]`;
    audioParts.push(`${inA}${inB}acrossfade=d=${(fadeDur * 0.8).toFixed(3)}:c1=tri:c2=tri${outA}`);
  }

  const filterComplex = [...parts, ...audioParts].join(';');
  return { filterComplex, vLabel: '[vout]', aLabel: '[aout]', durations };
}

/**
 * Versión de combineVideos que usa xfade para transiciones suaves.
 * Se llama automáticamente desde combineVideos cuando los clips son videos (no imágenes).
 */
async function combineVideosWithXfade(normalizedClips, audioPath, subtitlePath, outputPath, options, fadeDur, transition) {
  const { execFile } = require('child_process');
  const { promisify } = require('util');
  const execFileAsync = promisify(execFile);

  const ffmpegBin = getFFmpegPath();
  const n = normalizedClips.length;

  console.log(`[FFmpeg-Xfade] Construyendo transiciones ${transition} (${fadeDur}s) para ${n} clips...`);

  const { filterComplex, vLabel, aLabel, durations } = await buildXfadeFilter(normalizedClips, fadeDur, transition);

  // Armar inputs: todos los clips normalizados
  const inputArgs = [];
  for (const clip of normalizedClips) {
    inputArgs.push('-i', clip);
  }

  // Si hay audio externo (narración), mezclarlo sobre el audio de xfade
  let finalAudioLabel = aLabel;
  let extraAudioArgs = [];
  let fullFilter = filterComplex;

  if (audioPath && fs.existsSync(audioPath)) {
    // Añadir narración como input extra y mezclar con el audio de los clips
    inputArgs.push('-i', audioPath);
    const narIdx = n; // índice del input de narración
    fullFilter = filterComplex +
      `;[aout][${narIdx}:a]amix=inputs=2:duration=first:dropout_transition=2[afinal]`;
    finalAudioLabel = '[afinal]';
  }

  // Quemar subtítulos en el filtro de video si existen
  let finalVideoLabel = vLabel;
  if (subtitlePath && fs.existsSync(subtitlePath) && options.burnSubtitles !== false) {
    const subExt = require('path').extname(subtitlePath).toLowerCase();
    const subEscaped = subtitlePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
    const subFilter = subExt === '.ass' ? `ass='${subEscaped}'` : `subtitles='${subEscaped}'`;
    fullFilter = fullFilter + `;[vout]${subFilter}[vfinal]`;
    finalVideoLabel = '[vfinal]';
  }

  const args = [
    ...inputArgs,
    '-filter_complex', fullFilter,
    '-map', finalVideoLabel,
    '-map', finalAudioLabel,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    '-y',
    outputPath
  ];

  return new Promise((resolve, reject) => {
    const proc = require('child_process').spawn(ffmpegBin, args);
    let stderr = '';
    proc.stderr.on('data', d => {
      stderr += d.toString();
      const m = d.toString().match(/time=([\d:]+)/);
      if (m) process.stdout.write(`\r[FFmpeg-Xfade] ${m[1]}`);
    });
    proc.on('close', code => {
      console.log('');
      if (code === 0) {
        console.log(`[FFmpeg-Xfade] Completado: ${outputPath}`);
        resolve(outputPath);
      } else {
        console.error('[FFmpeg-Xfade] Error — stderr tail:', stderr.slice(-600));
        reject(new Error(`ffmpeg xfade falló con código ${code}`));
      }
    });
  });
}

function combineVideos(clipPaths, audioPath, subtitlePath, outputPath, options = {}) {
  return new Promise(async (resolve, reject) => {
    if (!clipPaths || clipPaths.length === 0) {
      return reject(new Error('No hay clips para combinar'));
    }

    if (clipPaths.length === 1) {
      return editSingleVideo(clipPaths[0], audioPath, subtitlePath, outputPath, options)
        .then(resolve)
        .catch(reject);
    }

    // Filtrar clips que existen y convertir webm a mp4 si es necesario
    const validClips = [];
    for (const clipPath of clipPaths) {
      if (!fs.existsSync(clipPath)) {
        console.log(`[FFmpeg] Clip no encontrado, saltando: ${clipPath}`);
        continue;
      }

      // Verificar que el archivo no esté vacío
      const stats = fs.statSync(clipPath);
      if (stats.size < 5000) {
        console.log(`[FFmpeg] Clip muy pequeno (${stats.size} bytes), saltando: ${clipPath}`);
        continue;
      }

      // Si es webm, convertir a mp4 temporal primero (mejor compatibilidad con concat)
      if (clipPath.toLowerCase().endsWith('.webm')) {
        try {
          const tempMp4 = clipPath.replace(/\.webm$/i, '_converted.mp4');
          if (!fs.existsSync(tempMp4)) {
            console.log(`[FFmpeg] Convirtiendo webm a mp4: ${path.basename(clipPath)}`);
            await convertWebmToMp4(clipPath, tempMp4);
          }
          validClips.push(tempMp4);
        } catch (e) {
          console.log(`[FFmpeg] Error convirtiendo webm, usando original: ${e.message}`);
          validClips.push(clipPath);
        }
      } else {
        validClips.push(clipPath);
      }
    }

    if (validClips.length === 0) {
      return reject(new Error('No hay clips validos para combinar'));
    }

    if (validClips.length === 1) {
      return editSingleVideo(validClips[0], audioPath, subtitlePath, outputPath, options)
        .then(resolve)
        .catch(reject);
    }

    // Normalizar todos los clips al mismo formato (resolución, fps, codec)
    // Esto es CRUCIAL para que concat funcione correctamente
    const tempDir = path.dirname(outputPath);
    const normalizedClips = [];

    try {
      // Obtener info del primer clip para usar como referencia
      const refInfo = await getVideoInfo(validClips[0]);
      const targetWidth = refInfo.width || 1080;
      const targetHeight = refInfo.height || 1920;

      for (let i = 0; i < validClips.length; i++) {
        const clipPath = validClips[i];
        const normalizedPath = path.join(tempDir, `normalized_${String(i).padStart(3, '0')}.mp4`);

        // Ken Burns SOLO para imágenes estáticas (modo image) — en videos causa congelamiento
        const isImage = clipPath.match(/\.(jpg|jpeg|png)$/i);
        const useKB = !!isImage;
        const targetDuration = options.durations ? options.durations[i] : (refInfo.duration || 5);
        console.log(`[FFmpeg] Normalizando clip ${i + 1}/${validClips.length}: ${path.basename(clipPath)} (${targetDuration.toFixed(1)}s)...`);
        await normalizeVideo(clipPath, normalizedPath, targetWidth, targetHeight, i, useKB, targetDuration);
        normalizedClips.push(normalizedPath);
      }
    } catch (e) {
      console.log(`[FFmpeg] Normalizacion fallo, usando clips originales: ${e.message}`);
      normalizedClips.push(...validClips);
    }

    // ── TRANSICIONES XFADE ────────────────────────────────────────────────────
    // Si los clips son videos (no imágenes estáticas), usar xfade en lugar de
    // concat demuxer para obtener transiciones suaves entre escenas.
    // LIMITACIÓN: No usar xfade automático si hay más de 12 clips (riesgo de crash/hang)
    const allImages = normalizedClips.every(p => p.match(/\.(jpg|jpeg|png)$/i));
    const maxClipsForXfade = 12;
    const useXfade = !allImages && 
                     options.transition !== 'none' && 
                     normalizedClips.length > 1 && 
                     (!options.sceneAudios || options.sceneAudios.length === 0) &&
                     (options.transition !== undefined || normalizedClips.length <= maxClipsForXfade);

    if (useXfade) {
      const fadeDur    = typeof options.fadeDuration === 'number' ? options.fadeDuration : 0.35;
      const transition = options.transition || 'fade';
      
      if (normalizedClips.length > maxClipsForXfade) {
        console.log(`[FFmpeg] Aviso: ${normalizedClips.length} clips detectados. Xfade puede ser inestable. Considera usar transition='none'.`);
      }
      try {
        await combineVideosWithXfade(
          normalizedClips, audioPath, subtitlePath, outputPath, options, fadeDur, transition
        );
        // Limpiar temporales
        for (const p of normalizedClips) {
          if (p.includes('normalized_') || p.includes('_converted.')) {
            try { fs.unlinkSync(p); } catch (e) {}
          }
        }
        return resolve(outputPath);
      } catch (xfadeErr) {
        console.warn('[FFmpeg] Xfade falló, cayendo a concat estándar:', xfadeErr.message);
        // Si xfade falla (clips de duraciones muy cortas, etc.) cae al concat de abajo
      }
    }

    // Crear archivo concat
    const concatFilePath = path.join(tempDir, `concat_${Date.now()}.txt`);
    const concatContent = normalizedClips
      .map(p => `file '${p.replace(/'/g, "'\\''")}'`)
      .join('\n');

    fs.writeFileSync(concatFilePath, concatContent, 'utf-8');

    console.log(`[FFmpeg] Iniciando concatenacion de ${normalizedClips.length} clips...`);

    // Inicializar comando FFmpeg
    const command = ffmpeg();
    
    // Input 0: El archivo de concatenación (video)
    command.input(concatFilePath).inputOptions(['-f concat', '-safe 0']);

    // Input: audios individuales mezclados (si existen)
    if (options.sceneAudios && options.sceneAudios.length > 0) {
      // Usar complex filter para unir audios, manejando silencios para audios nulos
      let filter = '';
      let audioInputCount = 0;
      
      options.sceneAudios.forEach((ap, i) => {
        if (ap && fs.existsSync(ap)) {
          command.input(ap);
          filter += `[${++audioInputCount}:a]`;
        } else {
          // Generar silencio para clips sin audio (IMPORTANTE: añadir duración :d= para evitar hang)
          const dur = (options.durations && options.durations[i]) ? options.durations[i] : 5;
          command.input(`anullsrc=r=44100:cl=mono:d=${dur}`).inputOptions(['-f', 'lavfi']);
          filter += `[${++audioInputCount}:a]`;
        }
      });
      
      filter += `concat=n=${options.sceneAudios.length}:v=0:a=1[a]`;
      command.complexFilter(filter, 'a');
      // Asegurar que el video original (input 0) se mapee a la salida
      command.outputOptions(['-map 0:v']);
    } else if (audioPath && fs.existsSync(audioPath)) {
      command.input(audioPath);
    }

    // Decidir si quemar subtítulos
    const burnSubs = options.burnSubtitles !== false && subtitlePath && fs.existsSync(subtitlePath);

    if (burnSubs) {
      const subExt = path.extname(subtitlePath).toLowerCase();
      const subEscaped = subtitlePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
      command.videoFilters([
        subExt === '.ass' ? `ass='${subEscaped}'` : `subtitles='${subEscaped}'`
      ]);
    }

    command.videoCodec('libx264')
      .outputOptions(['-preset fast', '-crf 18', '-pix_fmt yuv420p']);

    command.audioCodec('aac')
      .audioBitrate('192k');

    command.output(outputPath)
      .on('start', (cmdLine) => {
        console.log(`[FFmpeg] Combinando ${normalizedClips.length} clips con sincronización de audio...`);
      })
      .on('progress', (progress) => {
        if (progress.percent) {
          console.log(`[FFmpeg] Progreso: ${progress.percent.toFixed(1)}%`);
        }
      })
      .on('end', () => {
        // Limpiar archivos temporales
        try { fs.unlinkSync(concatFilePath); } catch (e) {}
        for (const p of normalizedClips) {
          if (p.includes('normalized_') || p.includes('_converted.')) {
            try { fs.unlinkSync(p); } catch (e) {}
          }
        }
        if (options.sceneAudios) {
          options.sceneAudios.forEach(ap => { try { fs.unlinkSync(ap); } catch (e) {} });
        }
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error('[FFmpeg] Error:', err.message);
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .run();
  });
}

// ═══════════════════════════════════════════════════════════
//  EDITAR VIDEO INDIVIDUAL
// ═══════════════════════════════════════════════════════════

function editSingleVideo(inputPath, audioPath, subtitlePath, outputPath, options = {}) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(inputPath)) {
      return reject(new Error(`Video no encontrado: ${inputPath}`));
    }

    const needsTranscoding = (subtitlePath && fs.existsSync(subtitlePath)) ||
                             (audioPath && fs.existsSync(audioPath)) ||
                             inputPath.toLowerCase().endsWith('.webm');

    if (!needsTranscoding) {
      fs.copyFileSync(inputPath, outputPath);
      return resolve(outputPath);
    }

    const command = ffmpeg();
    command.input(inputPath);

    if (audioPath && fs.existsSync(audioPath)) {
      command.input(audioPath);
    }

    // Video codec
    command.videoCodec('libx264')
      .outputOptions(['-preset medium', '-crf 18', '-pix_fmt yuv420p']);

    // Subtítulos quemados
    const burnSubs = options.burnSubtitles !== false && subtitlePath && fs.existsSync(subtitlePath);

    if (burnSubs) {
      const subExt = path.extname(subtitlePath).toLowerCase();
      const subEscaped = subtitlePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");

      if (subExt === '.ass') {
        command.videoFilters([`ass='${subEscaped}'`]);
      } else {
        const styleName = options.subtitleStyle || 'viral';
        const styleDef = SUBTITLE_STYLES[styleName] || SUBTITLE_STYLES.viral;
        const forceStyle = `FontName=${styleDef.fontName},FontSize=${styleDef.fontSize},` +
          `PrimaryColour=${styleDef.primaryColour},OutlineColour=${styleDef.outlineColour},` +
          `Bold=${styleDef.bold ? -1 : 0},BorderStyle=${styleDef.borderStyle},` +
          `Outline=${styleDef.outline},Shadow=${styleDef.shadow},Alignment=${styleDef.alignment},` +
          `MarginV=${styleDef.marginV}`;
        command.videoFilters([
          `subtitles='${subEscaped}':force_style='${forceStyle}'`
        ]);
      }
    }

    // Audio
    if (audioPath && fs.existsSync(audioPath)) {
      command.audioCodec('aac')
        .audioBitrate('192k')
        .outputOptions(['-shortest']);
    } else {
      command.audioCodec('aac')
        .audioBitrate('192k');
    }

    command.output(outputPath)
      .on('start', (cmdLine) => {
        console.log(`[FFmpeg] Edit: ${path.basename(inputPath)}`);
      })
      .on('progress', (progress) => {
        if (progress.percent) {
          console.log(`[FFmpeg] Progreso: ${progress.percent.toFixed(1)}%`);
        }
      })
      .on('end', () => {
        console.log('[FFmpeg] Edicion completada');
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error('[FFmpeg] Error:', err.message);
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .run();
  });
}

// ═══════════════════════════════════════════════════════════
//  FUNCIONES AUXILIARES
// ═══════════════════════════════════════════════════════════

/**
 * Obtener información de un video
 */
function getVideoInfo(videoPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) return reject(err);
      const videoStream = metadata.streams.find(s => s.codec_type === 'video');
      const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
      resolve({
        duration: metadata.format?.duration || 0,
        width: videoStream?.width || 0,
        height: videoStream?.height || 0,
        fps: videoStream?.r_frame_rate || '30/1',
        hasAudio: !!audioStream,
        codec: videoStream?.codec_name || 'unknown',
        size: metadata.format?.size || 0
      });
    });
  });
}

/**
 * Normalizar video a resolución y codec consistentes (para concat)
 */

// ═══════════════════════════════════════════════════════════
//  KEN BURNS EFFECT
// ═══════════════════════════════════════════════════════════

/**
 * Genera un filtro FFmpeg de Ken Burns (zoom + pan suave) para un clip.
 * Varía aleatoriamente entre zoom-in, zoom-out y panning para dinamismo.
 */
function getKenBurnsFilter(width, height, durationSeconds, index) {
  const fps = 24;
  const totalFrames = Math.round(durationSeconds * fps);
  const w = width  || 1080;
  const h = height || 1920;

  // Rotar entre 6 variantes para que no se vea repetitivo
  const variant = index % 6;
  let zoomStart, zoomEnd, xExpr, yExpr;

  switch (variant) {
    case 0: // Zoom in lento desde centro
      zoomStart = 1.0; zoomEnd = 1.08;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case 1: // Zoom out desde esquina superior izquierda
      zoomStart = 1.08; zoomEnd = 1.0;
      xExpr = `0`;
      yExpr = `0`;
      break;
    case 2: // Pan derecha con zoom leve
      zoomStart = 1.05; zoomEnd = 1.05;
      xExpr = `(iw/zoom/2)*(t/${durationSeconds})`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case 3: // Pan izquierda con zoom leve
      zoomStart = 1.05; zoomEnd = 1.05;
      xExpr = `iw/zoom-(iw/zoom/2)*(t/${durationSeconds})`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case 4: // Zoom in desde esquina inferior derecha
      zoomStart = 1.0; zoomEnd = 1.07;
      xExpr = `iw-(iw/zoom)`;
      yExpr = `ih-(ih/zoom)`;
      break;
    case 5: // Pan diagonal suave
      zoomStart = 1.04; zoomEnd = 1.06;
      xExpr = `(iw-(iw/zoom))*(t/${durationSeconds})`;
      yExpr = `(ih-(ih/zoom))*(t/${durationSeconds})*0.5`;
      break;
    default:
      zoomStart = 1.0; zoomEnd = 1.05;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
  }

  // Interpolación lineal del zoom frame a frame
  const zoomExpr = `${zoomStart}+${(zoomEnd - zoomStart).toFixed(4)}*(on/${totalFrames})`;

  return `zoompan=z='${zoomExpr}':x='${xExpr}':y='${yExpr}':d=${totalFrames}:s=${w}x${h}:fps=${fps}`;
}

function normalizeVideo(inputPath, outputPath, targetWidth, targetHeight, clipIndex, applyKenBurns, targetDuration) {
  return new Promise((resolve, reject) => {
    // Si ya existe y tiene duración correcta, saltar (opcional, mejor regenerar si targetDuration cambió)
    if (fs.existsSync(outputPath) && !targetDuration) {
      const stats = fs.statSync(outputPath);
      if (stats.size > 5000) return resolve(outputPath);
    }

    ffmpeg.ffprobe(inputPath, (err, meta) => {
      const originalDuration = meta?.format?.duration || 5;
      const duration = targetDuration || originalDuration;
      const w = targetWidth  || 1080;
      const h = targetHeight || 1920;

      let vfFilters = [];
      
      // 1. Efecto Ken Burns o Escalamiento Base
      if (applyKenBurns) {
        vfFilters.push(getKenBurnsFilter(w, h, duration, clipIndex || 0));
      }
      
      vfFilters.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black`);

      // 2. Sincronización de Duración (Loop o Freeze Last Frame)
      // Si el video es más corto que el audio, congelamos el último frame (tpad)
      if (targetDuration && targetDuration > originalDuration) {
        const diff = targetDuration - originalDuration;
        vfFilters.push(`tpad=stop_mode=clone:stop_duration=${diff.toFixed(3)}`);
      }

      ffmpeg()
        .input(inputPath)
        .videoCodec('libx264')
        .outputOptions([
          '-preset fast',
          '-crf 18',
          '-pix_fmt yuv420p',
          `-vf ${vfFilters.join(',')}`
        ])
        .outputOptions(targetDuration ? [`-t ${targetDuration}`] : [])
        .audioCodec('aac')
        .audioBitrate('192k')
        .output(outputPath)
        .on('end', () => {
          // console.log(`[FFmpeg] Clip ${clipIndex + 1} normalizado.`);
          resolve(outputPath);
        })
        .on('error', (err) => {
          console.error(`[FFmpeg] Error normalizando clip ${clipIndex + 1}:`, err.message);
          reject(err);
        })
        .run();
    });
  });
}

/**
 * Convertir webm a mp4
 */
function convertWebmToMp4(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      if (stats.size > 5000) return resolve(outputPath);
    }

    ffmpeg()
      .input(inputPath)
      .videoCodec('libx264')
      .outputOptions(['-preset fast', '-crf 18', '-pix_fmt yuv420p'])
      .audioCodec('aac')
      .audioBitrate('192k')
      .output(outputPath)
      .on('end', () => resolve(outputPath))
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Calcular duración total de una lista de clips
 */
async function calculateTotalDuration(clipPaths) {
  let total = 0;
  for (const clipPath of clipPaths) {
    try {
      if (fs.existsSync(clipPath)) {
        const info = await getVideoInfo(clipPath);
        total += info.duration || 0;
      }
    } catch (e) {}
  }
  return total;
}

/**
 * Obtener estilos de subtítulos disponibles
 */
function getSubtitleStyles() {
  const result = {};
  for (const [key, style] of Object.entries(SUBTITLE_STYLES)) {
    result[key] = style.name;
  }
  return result;
}

module.exports = {
  combineVideos,
  combineVideosWithXfade,
  editSingleVideo,
  getVideoInfo,
  generateSRT,
  generateASS,
  generateASSByScene,
  getFFmpegPath,
  getSubtitleStyles,
  calculateTotalDuration,
  convertWebmToMp4,
  normalizeVideo,
  SUBTITLE_STYLES,
  formatSRTTime
};
