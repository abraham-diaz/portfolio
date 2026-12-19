// Parámetros ajustables desde el panel de afinado (solo en desarrollo).
// `effect` indica qué hay que recalcular al cambiarlos:
//   live     → se lee en cada frame, basta con repintar
//   geometry → hay que regenerar el recorrido
//   height   → cambia la altura de la sección
//   intro    → solo se nota al repetir la intro

export const TUNE_PARAMS = [
  { group: 'Luz en las letras', label: 'Radio de luz plena', path: 'CONFIG.lightInner', min: 0, max: 1.5, step: 0.01, effect: 'live' },
  { group: 'Luz en las letras', label: 'Alcance de la luz', path: 'CONFIG.lightReach', min: 0.3, max: 4, step: 0.05, effect: 'live' },
  { group: 'Luz en las letras', label: 'Forma de la caída', path: 'CONFIG.lightFalloff', min: 0.3, max: 5, step: 0.1, effect: 'live' },
  { group: 'Luz en las letras', label: 'Alcance en el subtítulo', path: 'CONFIG.subtitleReach', min: 1, max: 12, step: 0.5, effect: 'geometry' },
  { group: 'Luz en las letras', label: 'Brillo para ser opaca', path: 'LIGHT.reveal', min: 0.02, max: 1, step: 0.01, effect: 'live' },

  { group: 'Color', label: 'Tono (55 rojizo · 70 dorado)', path: 'LIGHT.hue', min: 30, max: 90, step: 1, effect: 'live' },
  { group: 'Color', label: 'Luminosidad a tope', path: 'LIGHT.lit.l', min: 0.4, max: 0.95, step: 0.01, effect: 'live' },
  { group: 'Color', label: 'Saturación a tope', path: 'LIGHT.lit.c', min: 0, max: 0.3, step: 0.005, effect: 'live' },
  { group: 'Color', label: 'Luminosidad de la brasa', path: 'LIGHT.ember.l', min: 0.15, max: 0.8, step: 0.01, effect: 'live' },
  { group: 'Color', label: 'Saturación de la brasa', path: 'LIGHT.ember.c', min: 0, max: 0.3, step: 0.005, effect: 'live' },

  { group: 'Memoria', label: 'Retención (s)', path: 'CONFIG.hold', min: 0, max: 3, step: 0.05, effect: 'live' },
  { group: 'Memoria', label: 'Duración del apagado (s)', path: 'CONFIG.fadeOut', min: 0.1, max: 5, step: 0.05, effect: 'live' },
  { group: 'Memoria', label: 'Brasa permanente', path: 'CONFIG.residual', min: 0, max: 0.5, step: 0.01, effect: 'live' },
  { group: 'Memoria', label: 'Brasa del contenido', path: 'CONFIG.pageResidual', min: 0.3, max: 1, step: 0.01, effect: 'live' },

  { group: 'Haz', label: 'Estela: historia (s)', path: 'CONFIG.tailTime', min: 0, max: 2, step: 0.05, effect: 'live' },
  { group: 'Haz', label: 'Estela mínima', path: 'CONFIG.tailMin', min: 0, max: 5, step: 0.1, effect: 'live' },
  { group: 'Haz', label: 'Estela máxima', path: 'CONFIG.tailMax', min: 0.5, max: 10, step: 0.1, effect: 'live' },
  { group: 'Haz', label: 'Parpadeo del haz', path: 'CONFIG.flicker', min: 0, max: 1, step: 0.01, effect: 'live' },
  { group: 'Haz', label: 'Parpadeo en las letras', path: 'CONFIG.flickerLetters', min: 0, max: 1, step: 0.01, effect: 'live' },

  { group: 'Movimiento', label: 'Inercia (más = más inmediato)', path: 'CONFIG.follow', min: 0.5, max: 15, step: 0.1, effect: 'live' },
  { group: 'Movimiento', label: 'Demora en el nombre', path: 'CONFIG.linger', min: 0, max: 4, step: 0.05, effect: 'geometry' },
  { group: 'Movimiento', label: 'Scroll del recorrido (pantallas)', path: 'CONFIG.scrollScreens', min: 1.5, max: 8, step: 0.1, effect: 'height' },

  { group: 'Resto de la página', label: 'Radio de luz plena (px)', path: 'CONFIG.pageInner', min: 0, max: 200, step: 5, effect: 'live' },
  { group: 'Resto de la página', label: 'Alcance de la luz (px)', path: 'CONFIG.pageReach', min: 60, max: 600, step: 10, effect: 'live' },
  { group: 'Resto de la página', label: 'Seguir al cursor (Hz)', path: 'CONFIG.freeFollow', min: 0.2, max: 4, step: 0.05, effect: 'live' },
  { group: 'Resto de la página', label: 'Velocidad de la deriva (Hz)', path: 'CONFIG.driftFollow', min: 0.1, max: 2, step: 0.05, effect: 'live' },
  { group: 'Resto de la página', label: 'Amortiguación (1 = sin rebote)', path: 'CONFIG.freeDamping', min: 0.3, max: 1.5, step: 0.05, effect: 'live' },
  { group: 'Resto de la página', label: 'Vaivén junto al cursor (px)', path: 'CONFIG.sway', min: 0, max: 30, step: 1, effect: 'live' },
  { group: 'Resto de la página', label: 'Tiempo en soltarse al salir (s)', path: 'CONFIG.release', min: 0.2, max: 4, step: 0.1, effect: 'live' },
  { group: 'Resto de la página', label: 'Tiempo en el punto tocado (s)', path: 'CONFIG.tapHold', min: 0.5, max: 8, step: 0.25, effect: 'live' },

  { group: 'Intro', label: 'Oscuridad inicial (ms)', path: 'CONFIG.introDelay', min: 0, max: 3000, step: 50, effect: 'intro' },
  { group: 'Intro', label: 'Duración (ms)', path: 'CONFIG.introDuration', min: 1000, max: 12000, step: 100, effect: 'intro' },
  { group: 'Intro', label: 'Letra de reposo (0 = A)', path: 'CONFIG.restLetter', min: 0, max: 10, step: 1, effect: 'geometry' },
];

// v2 guarda solo los valores cambiados; v1 guardaba todos y tapaba los cambios del código
const STORAGE_KEY = 'lighthero-tune-v2';
const LEGACY_KEY = 'lighthero-tune';
// Parámetros cuyo significado cambió desde v1: sus valores antiguos no se migran
const LEGACY_DROPPED = ['LIGHT.reveal', 'CONFIG.halfLife'];

export function getPath(targets, path) {
  return path.split('.').reduce((obj, key) => obj[key], targets);
}

export function setPath(targets, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((obj, key) => obj[key], targets)[last] = value;
}

export function snapshot(targets) {
  return Object.fromEntries(TUNE_PARAMS.map((p) => [p.path, getPath(targets, p.path)]));
}

let defaults = null;

function readSaved() {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) return JSON.parse(current);
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (!legacy) return {};
  const saved = JSON.parse(legacy);
  LEGACY_DROPPED.forEach((path) => delete saved[path]);
  localStorage.removeItem(LEGACY_KEY);
  return saved;
}

/** Aplica los valores guardados en el navegador. Devuelve los valores del código. */
export function loadTune(targets) {
  defaults = snapshot(targets);
  try {
    const saved = readSaved();
    for (const p of TUNE_PARAMS) {
      if (typeof saved[p.path] === 'number') setPath(targets, p.path, saved[p.path]);
    }
    saveTune(targets);
  } catch {
    // almacenamiento no disponible: se usan los valores del código
  }
  return defaults;
}

/** Guarda solo lo que difiere del código, para que los cambios en el código sigan aplicándose. */
export function saveTune(targets) {
  try {
    const changed = Object.fromEntries(
      Object.entries(snapshot(targets)).filter(([path, value]) => value !== defaults?.[path])
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(changed));
  } catch {
    // almacenamiento no disponible: los cambios solo duran hasta recargar
  }
}

export function clearTune() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // nada que borrar
  }
}

/** Texto para pegar en la conversación: solo los valores que difieren del código. */
export function formatChanges(targets, defaults) {
  const lines = TUNE_PARAMS
    .filter((p) => getPath(targets, p.path) !== defaults[p.path])
    .map((p) => `${p.path}: ${defaults[p.path]} → ${getPath(targets, p.path)}`);
  return lines.length ? lines.join('\n') : 'Sin cambios respecto al código.';
}
