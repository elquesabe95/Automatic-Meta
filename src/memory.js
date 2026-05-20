// src/memory.js — Sistema de memoria persistente para Meta Studio Pro
// Evita repetir historias, personajes y variantes de construcción ya usados
'use strict';

const fs   = require('fs');
const path = require('path');
const os   = require('os');
const crypto = require('crypto');

const MEMORY_DIR  = path.join(os.homedir(), '.meta-studio-pro');
const MEMORY_FILE = path.join(MEMORY_DIR, 'memory.json');

// ── Estructura base ─────────────────────────────────────────────────────────
function emptyMemory() {
  return {
    version: 3,
    usedStories:    [],   // hashes de historias/temas usados
    usedVariants:   {},   // { nicho: [variante1, variante2, ...] }
    usedCharacters: [],   // descripciones de personajes usados (ultimos 200)
    usedPrompts:    [],   // hashes de prompts individuales usados
    recentStoriesText: [], // text of recent stories/themes (last 50)
    stats: { total: 0, byNiche: {} }
  };
}

function load() {
  try {
    if (!fs.existsSync(MEMORY_DIR)) fs.mkdirSync(MEMORY_DIR, { recursive: true });
    if (fs.existsSync(MEMORY_FILE)) {
      const raw = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf8'));
      // migrar versiones antiguas
      if (!raw.usedVariants)   raw.usedVariants   = {};
      if (!raw.usedCharacters) raw.usedCharacters = [];
      if (!raw.usedPrompts)    raw.usedPrompts    = [];
      if (!raw.recentStoriesText) raw.recentStoriesText = [];
      return raw;
    }
  } catch (e) { /* archivo corrupto → empezar de cero */ }
  return emptyMemory();
}

function save(mem) {
  try {
    if (!fs.existsSync(MEMORY_DIR)) fs.mkdirSync(MEMORY_DIR, { recursive: true });
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(mem, null, 2), 'utf8');
  } catch (e) { console.warn('[memory] No se pudo guardar:', e.message); }
}

function hash(str) {
  return crypto.createHash('md5').update(str.trim().toLowerCase()).digest('hex').slice(0, 12);
}

// ── API PÚBLICA ─────────────────────────────────────────────────────────────

/** Registra una historia/tema como usada */
function markStoryUsed(tema, niche) {
  const mem = load();
  const h = hash(tema);
  if (!mem.usedStories.includes(h)) {
    mem.usedStories.push(h);
    mem.stats.total = (mem.stats.total || 0) + 1;
    if (niche) mem.stats.byNiche[niche] = (mem.stats.byNiche[niche] || 0) + 1;
  }
  
  // Guardar también el texto original de la historia para retroalimentación negativa al LLM
  if (!mem.recentStoriesText) mem.recentStoriesText = [];
  if (!mem.recentStoriesText.includes(tema)) {
    mem.recentStoriesText.push(tema);
    if (mem.recentStoriesText.length > 50) {
      mem.recentStoriesText.shift(); // Mantener solo los últimos 50
    }
  }

  save(mem);
}

/** Devuelve los textos de las historias recientes para evitar repeticiones */
function getRecentStoriesText() {
  const mem = load();
  return mem.recentStoriesText || [];
}

/** ¿Esta historia/tema ya fue usada? */
function isStoryUsed(tema) {
  const mem = load();
  return mem.usedStories.includes(hash(tema));
}

/**
 * Registra una variante usada para un nicho dado.
 * Sirve para bunker_tipos, personaje, construccion, etc.
 */
function markVariantUsed(niche, variant) {
  const mem = load();
  if (!mem.usedVariants[niche]) mem.usedVariants[niche] = [];
  const h = hash(variant);
  if (!mem.usedVariants[niche].includes(h)) {
    mem.usedVariants[niche].push(h);
    // mantener solo los últimos 100 por nicho
    if (mem.usedVariants[niche].length > 100)
      mem.usedVariants[niche] = mem.usedVariants[niche].slice(-100);
  }
  save(mem);
}

/** Devuelve las variantes NO usadas de una lista para un nicho dado */
function filterUnused(niche, variants) {
  const mem = load();
  const used = new Set(mem.usedVariants[niche] || []);
  const unused = variants.filter(v => !used.has(hash(v)));
  // Si ya se usaron todas, reset de este nicho y devolver todas
  if (unused.length === 0) {
    mem.usedVariants[niche] = [];
    save(mem);
    return variants;
  }
  return unused;
}

/** Registra un personaje usado */
function markCharacterUsed(charDescription) {
  const mem = load();
  const h = hash(charDescription);
  if (!mem.usedCharacters.includes(h)) {
    mem.usedCharacters.push(h);
    if (mem.usedCharacters.length > 200)
      mem.usedCharacters = mem.usedCharacters.slice(-200);
  }
  save(mem);
}

/** Devuelve los últimos N personajes usados (para que la IA los evite) */
function getRecentCharacterHints(n = 5) {
  // No guardamos la descripción completa, solo hashes — usamos esto como señal interna
  // La IA no los necesita directamente; el sistema de pools evita repetición
  return [];
}

/** Registra un prompt visual usado */
function markPromptUsed(promptText) {
  const mem = load();
  const h = hash(promptText);
  if (!mem.usedPrompts.includes(h)) {
    mem.usedPrompts.push(h);
    if (mem.usedPrompts.length > 2000)
      mem.usedPrompts = mem.usedPrompts.slice(-2000);
  }
  save(mem);
}

/** ¿Este prompt ya fue usado? */
function isPromptUsed(promptText) {
  const mem = load();
  return mem.usedPrompts.includes(hash(promptText));
}

/** Estadísticas de memoria */
function getStats() {
  const mem = load();
  return {
    totalStoriesUsed:  mem.usedStories.length,
    totalPromptsUsed:  mem.usedPrompts.length,
    byNiche:           mem.stats.byNiche || {},
    variantCounts:     Object.fromEntries(
      Object.entries(mem.usedVariants).map(([k, v]) => [k, v.length])
    )
  };
}

/** Borra toda la memoria */
function reset() {
  save(emptyMemory());
}

module.exports = {
  markStoryUsed,
  isStoryUsed,
  getRecentStoriesText,
  markVariantUsed,
  filterUnused,
  markCharacterUsed,
  markPromptUsed,
  isPromptUsed,
  getStats,
  reset
};
