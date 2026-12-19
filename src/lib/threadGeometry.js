// Geometría del hilo de luz.
//
// Cada visita genera un recorrido distinto a partir de una semilla: entra por un
// borde aleatorio, cruza cada palabra en orden de lectura por puntos clave con
// alturas variables, hace un gesto libre entre palabras y sale por otro borde.
// La curva se deforma con ruido para que no tenga la regularidad de una curva
// matemática, y se comprueba que pase cerca de todas las letras.

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const smoothstep = (f) => f * f * (3 - 2 * f);

const STEP = 3; // px entre puntos de la tabla final

/** Generador pseudoaleatorio con semilla: la misma semilla da el mismo recorrido. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ruido 1D suave (value noise con dos octavas), devuelve aprox. [-1, 1]. */
export function createNoise(rand) {
  const v = Float32Array.from({ length: 256 }, () => rand() * 2 - 1);
  const n = (x) => {
    const i = Math.floor(x);
    const t = smoothstep(x - i);
    return lerp(v[i & 255], v[(i + 1) & 255], t);
  };
  return (x) => n(x) * 0.65 + n(x * 2.17 + 31.7) * 0.35;
}

// Puntos clave: entrada → cada palabra en orden → gesto entre palabras → salida
function buildKeyPoints(words, { width, height, fontSize: fs, exitY = 0.66 }, rand) {
  const r = (a, b) => lerp(a, b, rand());
  const first = words[0][0];
  const last = words[words.length - 1].at(-1);
  const pts = [];

  const entry = rand();
  if (entry < 0.45) pts.push({ x: r(width * 0.02, Math.max(width * 0.1, first.x + fs)), y: -fs * 1.5 });
  else if (entry < 0.8) pts.push({ x: -fs * 1.5, y: r(-fs, first.y - fs * 0.6) });
  else pts.push({ x: -fs * 1.5, y: r(first.y + fs * 0.8, height * 0.95) });

  pts.push({ x: first.x - r(0.5, 1) * fs, y: first.y + r(-0.5, 0.5) * fs });

  words.forEach((word, wi) => {
    const y = word.reduce((s, l) => s + l.y, 0) / word.length;
    const x0 = word[0].x - fs * 0.15;
    const x1 = word.at(-1).x + fs * 0.15;
    const keys = Math.max(2, Math.round((x1 - x0) / (fs * 1.3)) + 1);
    const span = (x1 - x0) / (keys - 1);
    for (let k = 0; k < keys; k++) {
      const jitter = k > 0 && k < keys - 1 ? r(-0.25, 0.25) * span : 0;
      pts.push({ x: x0 + span * k + jitter, y: y + r(-0.32, 0.32) * fs });
    }

    const next = words[wi + 1];
    if (next) {
      const a = word.at(-1);
      const b = next[0];
      const side = rand() < 0.5 ? -1 : 1;
      pts.push({ x: (a.x + b.x) / 2 + r(-0.3, 0.3) * fs, y: (a.y + b.y) / 2 + side * r(0.45, 0.9) * fs });
    }
  });

  pts.push({ x: last.x + r(0.5, 1) * fs, y: last.y + r(-0.5, 0.6) * fs });
  // Salida: el haz no abandona la pantalla, se queda en el punto donde continúa por la página
  pts.push({ x: r(width * 0.62, width * 0.9), y: height * exitY });

  return pts;
}

// Catmull-Rom centrípeta: evita bucles y picos cuando los puntos están desigualmente espaciados
function crPoint(p0, p1, p2, p3, u) {
  const t1 = Math.max(dist(p0, p1) ** 0.5, 1e-4);
  const t2 = t1 + Math.max(dist(p1, p2) ** 0.5, 1e-4);
  const t3 = t2 + Math.max(dist(p2, p3) ** 0.5, 1e-4);
  const t = lerp(t1, t2, u);
  const mix = (a, b, ta, tb) => ({
    x: ((tb - t) * a.x + (t - ta) * b.x) / (tb - ta),
    y: ((tb - t) * a.y + (t - ta) * b.y) / (tb - ta),
  });
  const a1 = mix(p0, p1, 0, t1);
  const a2 = mix(p1, p2, t1, t2);
  const a3 = mix(p2, p3, t2, t3);
  const b1 = mix(a1, a2, 0, t2);
  const b2 = mix(a2, a3, t1, t3);
  return mix(b1, b2, t1, t2);
}

export function sampleCurve(pts) {
  const reflect = (a, b) => ({ x: 2 * a.x - b.x, y: 2 * a.y - b.y });
  const ext = [reflect(pts[0], pts[1]), ...pts, reflect(pts.at(-1), pts.at(-2))];
  const out = [];
  for (let i = 1; i < ext.length - 2; i++) {
    const n = Math.max(12, Math.ceil(dist(ext[i], ext[i + 1]) / 2));
    for (let s = 0; s < n; s++) out.push(crPoint(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], s / n));
  }
  out.push({ ...pts.at(-1) });
  return out;
}

// Redistribuye la polilínea con puntos equidistantes
export function resample(pts, step) {
  const out = [{ ...pts[0] }];
  let need = step;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1];
    const b = pts[i];
    let seg = dist(a, b);
    while (seg >= need) {
      const t = need / seg;
      a = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
      out.push(a);
      seg -= need;
      need = step;
    }
    need -= seg;
  }
  if (dist(out.at(-1), pts.at(-1)) > 0.01) out.push({ ...pts.at(-1) });
  return out;
}

// Desplaza cada punto en perpendicular: ondulación amplia + leve temblor de pulso.
// Con `pinStart` la ondulación nace de cero para que el primer punto no se mueva.
export function displace(pts, fs, noise, pinStart = false) {
  let s = 0;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    if (i > 0) s += dist(pts[i - 1], p);
    const taper = pinStart ? smoothstep(clamp(s / (fs * 3), 0, 1)) : 1;
    const off = (noise(s / (fs * 2.4)) * fs * 0.16 + noise(s / (fs * 0.45) + 97) * fs * 0.025) * taper;
    return { x: p.x + nx * off, y: p.y + ny * off };
  });
}

function toLUT(pts) {
  const n = pts.length - 1;
  const xs = new Float32Array(n + 1);
  const ys = new Float32Array(n + 1);
  let total = 0;
  pts.forEach((p, i) => {
    xs[i] = p.x;
    ys[i] = p.y;
    if (i > 0) total += dist(pts[i - 1], p);
  });
  return { total, step: STEP, n, xs, ys };
}

function worstLetterDistance(lut, letters) {
  let worst = 0;
  for (const l of letters) {
    let best = Infinity;
    for (let i = 0; i <= lut.n; i++) {
      const d = (lut.xs[i] - l.x) ** 2 + (lut.ys[i] - l.y) ** 2;
      if (d < best) best = d;
    }
    worst = Math.max(worst, Math.sqrt(best));
  }
  return worst;
}

/**
 * Genera el recorrido para una semilla. `words` es un array de palabras, cada una
 * con los centros de sus letras. Si algún intento deja una letra lejos del hilo,
 * prueba con otra variación de la semilla y se queda con el mejor.
 */
export function generateThread(words, dims, seed) {
  const letters = words.flat();
  const maxDistance = dims.fontSize * 0.5;
  let best = null;
  let bestWorst = Infinity;

  for (let attempt = 0; attempt < 12; attempt++) {
    const rand = mulberry32(seed + attempt * 7919);
    const noise = createNoise(rand);
    const keys = buildKeyPoints(words, dims, rand);
    const curve = resample(sampleCurve(keys), STEP);
    const lut = toLUT(resample(displace(curve, dims.fontSize, noise), STEP));
    const worst = worstLetterDistance(lut, letters);
    if (worst < bestWorst) {
      best = lut;
      bestWorst = worst;
    }
    if (worst <= maxDistance) break;
  }
  return best;
}

export function pointAt(lut, length) {
  const t = clamp(length, 0, lut.total) / lut.step;
  const i = Math.min(Math.floor(t), lut.n);
  const j = Math.min(i + 1, lut.n);
  const f = t - i;
  return {
    x: lut.xs[i] + (lut.xs[j] - lut.xs[i]) * f,
    y: lut.ys[i] + (lut.ys[j] - lut.ys[i]) * f,
  };
}

/** Longitud del recorrido en el punto más cercano a (x, y), buscando entre las longitudes `from` y `to`. */
export function nearestLength(lut, x, y, from = 0, to = lut.total) {
  let best = 0;
  let bestDist = Infinity;
  const i0 = Math.max(0, Math.floor(from / lut.step));
  const i1 = Math.min(lut.n, Math.ceil(to / lut.step));
  for (let i = i0; i <= i1; i++) {
    const d = (lut.xs[i] - x) ** 2 + (lut.ys[i] - y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return Math.min(best * lut.step, lut.total);
}

/**
 * Velocidad variable: cerca de las letras el recorrido "cuesta" más tiempo
 * (la luz se demora), en los huecos avanza más rápido. Devuelve el tiempo
 * acumulado normalizado a [0, 1] para cada punto de la tabla.
 */
export function buildTimeMap(lut, letters, fontSize, linger) {
  const T = new Float32Array(lut.n + 1);
  const reach = fontSize * 1.2;
  for (let i = 1; i <= lut.n; i++) {
    let prox = 0;
    for (const l of letters) {
      const f = 1 - Math.hypot(lut.xs[i] - l.x, lut.ys[i] - l.y) / reach;
      if (f > prox) prox = f;
    }
    T[i] = T[i - 1] + 1 + linger * smoothstep(clamp(prox, 0, 1));
  }
  const end = T[lut.n] || 1;
  for (let i = 0; i <= lut.n; i++) T[i] /= end;
  return T;
}

export function timeAtLength(lut, T, length) {
  const t = clamp(length, 0, lut.total) / lut.step;
  const i = Math.min(Math.floor(t), lut.n);
  const j = Math.min(i + 1, lut.n);
  return lerp(T[i], T[j], t - i);
}

export function lengthAtTime(lut, T, u) {
  const target = clamp(u, 0, 1);
  let lo = 0;
  let hi = lut.n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (T[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  if (lo === 0) return 0;
  const span = T[lo] - T[lo - 1] || 1;
  return Math.min(((lo - 1) + (target - T[lo - 1]) / span) * lut.step, lut.total);
}

// ---------------------------------------------------------------------------
// Recorrido por el resto de la página
//
// Arranca donde termina el de la portada y baja en zigzag atravesando cada
// parada (títulos, tarjetas…) de lado a lado, alternando el sentido según
// desde dónde llega. Las coordenadas son de documento, no de pantalla.

/**
 * `stops`: paradas ordenadas de arriba abajo, cada una con su caja en el
 * documento (`left`, `right`, `cy`) y el tamaño de su letra (`fs`).
 */
export function generatePagePath(stops, { width, start, wobble, heading }, seed) {
  const rand = mulberry32(seed);
  const noise = createNoise(rand);
  const r = (a, b) => lerp(a, b, rand());
  // Margen con los bordes: la ondulación no debe sacar la cabeza de la pantalla
  const margin = Math.max(36, width * 0.05) + wobble * 0.2;
  const cx = (x) => clamp(x, margin, width - margin);
  const pts = [{ ...start }];
  // Continuación de un recorrido: arranca en la dirección que ya llevaba, sin quiebro
  if (heading) pts.push({ x: start.x + heading.x * wobble, y: start.y + heading.y * wobble });
  let prev = pts.at(-1);

  for (const s of stops) {
    const pad = s.fs * r(0.5, 1.1);
    const ltr = prev.x < (s.left + s.right) / 2;
    const x0 = cx(ltr ? s.left - pad : s.right + pad);
    const x1 = cx(ltr ? s.right + pad : s.left - pad);
    const keys = Math.max(2, Math.round(Math.abs(x1 - x0) / (s.fs * 2.5)) + 1);
    for (let k = 0; k < keys; k++) {
      const span = (x1 - x0) / (keys - 1);
      const jitter = k > 0 && k < keys - 1 ? r(-0.2, 0.2) * span : 0;
      pts.push({ x: x0 + span * k + jitter, y: s.cy + r(-0.3, 0.3) * s.fs });
    }
    prev = pts.at(-1);
  }

  // Los giros de la curva se abren más allá de los puntos clave: tope final con los bordes
  const edge = Math.max(24, width * 0.04);
  const curve = displace(resample(sampleCurve(pts), STEP), wobble, noise, Boolean(heading))
    .map((p, i) => (i === 0 && heading ? p : { x: clamp(p.x, edge, width - edge), y: p.y }));
  return toLUT(resample(curve, STEP));
}

/**
 * Cuánto scroll cuesta cada tramo: lo que baja más una parte de lo que se
 * desplaza en horizontal, para que cruzar un título no sea un latigazo.
 * Normalizado a [0, 1], mismo formato que `buildTimeMap`.
 */
export function buildScrollMap(lut, horizontal) {
  const T = new Float32Array(lut.n + 1);
  for (let i = 1; i <= lut.n; i++) {
    const dx = Math.abs(lut.xs[i] - lut.xs[i - 1]);
    const dy = Math.abs(lut.ys[i] - lut.ys[i - 1]);
    T[i] = T[i - 1] + dy + horizontal * dx + 0.05;
  }
  const end = T[lut.n] || 1;
  for (let i = 0; i <= lut.n; i++) T[i] /= end;
  return T;
}

/** Altura máxima alcanzada hasta cada punto: permite buscar por altura aunque la curva ondule. */
export function buildDepthMap(lut) {
  const D = new Float32Array(lut.n + 1);
  let max = -Infinity;
  for (let i = 0; i <= lut.n; i++) {
    max = Math.max(max, lut.ys[i]);
    D[i] = max;
  }
  return D;
}

/** Primera longitud del recorrido que llega a la altura `y`. */
export function lengthAtDepth(lut, D, y) {
  let lo = 0;
  let hi = lut.n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (D[mid] < y) lo = mid + 1;
    else hi = mid;
  }
  return Math.min(lo * lut.step, lut.total);
}

/**
 * Recorrido que conserva el de `lut` hasta la longitud `length` y sigue con
 * `next`, que debe empezar en el punto de corte. Mismo paso entre puntos.
 */
export function spliceLUT(lut, length, next) {
  const cut = Math.min(Math.floor(length / lut.step), lut.n);
  const n = cut + next.n;
  const xs = new Float32Array(n + 1);
  const ys = new Float32Array(n + 1);
  xs.set(lut.xs.subarray(0, cut + 1));
  ys.set(lut.ys.subarray(0, cut + 1));
  xs.set(next.xs.subarray(1), cut + 1);
  ys.set(next.ys.subarray(1), cut + 1);
  return { total: cut * lut.step + next.total, step: lut.step, n, xs, ys };
}
