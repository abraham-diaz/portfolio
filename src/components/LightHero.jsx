import { useEffect, useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  generateThread,
  buildTimeMap,
  timeAtLength,
  lengthAtTime,
  createNoise,
  mulberry32,
  pointAt,
  nearestLength,
} from '../lib/threadGeometry';

const NAME = ['Abraham', 'Díaz'];
const SUBTITLE = 'Full Stack Developer. Backend, tooling y sistemas con IA.';

const SOCIAL = [
  {
    label: 'GitHub',
    href: 'https://github.com/abraham-diaz',
    path: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/abraham-d%C3%ADaz-ahij%C3%B3n',
    path: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
  },
  {
    label: 'Currículum (PDF)',
    href: '/CV-Abraham.pdf',
    // Documento con la esquina doblada y dos líneas de texto recortadas (evenodd)
    path: 'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V9h5.5L13 3.5zM8 13v1.5h8V13H8zm0 3.5V18h8v-1.5H8z',
    fillRule: 'evenodd',
  },
];

// Lo que se puede pulsar: el cursor de luz crece encima
const INTERACTIVE = 'a[href], button, [role="button"], input, select, textarea, label, summary';

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const smoothstep = (f) => f * f * (3 - 2 * f);

// Parámetros que definen la sensación del haz
const CONFIG = {
  introDelay: 1000,     // ms de oscuridad antes de que aparezca el hilo
  introDuration: 4500,  // ms que tarda el hilo en llegar a su punto de reposo
  restLetter: 4,        // índice de la letra donde descansa la cabeza tras la intro (4 = segunda "a")
  // Estela del haz: mide lo recorrido en los últimos `tailTime` segundos, dentro de [tailMin, tailMax]
  tailTime: 0.65,
  tailMin: 1.2,         // en múltiplos del tamaño de fuente: estela en reposo
  tailMax: 4.5,         // en múltiplos del tamaño de fuente: estela a máxima velocidad
  // Iluminación: el brillo de cada letra depende solo de su distancia en píxeles a la
  // cabeza del haz (el punto 0). Radios en múltiplos del tamaño de fuente para que se
  // vea igual en móvil y escritorio (1 letra de separación ≈ 0,58).
  lightInner: 0.49,     // dentro de este radio la letra recibe luz plena
  lightReach: 1.5,      // a partir de este radio no llega luz
  lightFalloff: 2,      // forma de la caída entre ambos radios (más alto = se apaga antes)
  flickerLetters: 0.5,  // cuánto del parpadeo del haz llega a las letras (0–1), igual para todas
  // Memoria: al alejarse la luz, la letra aguanta `hold` s y luego se apaga en `fadeOut` s
  // hasta la brasa. En reposo todo converge (~5 s) al brillo que marca la distancia
  hold: 3,              // segundos que la letra mantiene su brillo cuando la luz se aleja
  fadeOut: 2.35,        // segundos que dura el apagado completo tras la retención (curva suave)
  residual: 0.2,        // brasa permanente (0–1) en letras ya descubiertas; 0 = vuelven a la oscuridad
  pageResidual: 0.5,    // brasa de todo lo que hay bajo la portada: más alta que la del nombre para que se siga leyendo
  pageBase: 0.18,       // opacidad mínima del contenido aunque la luz no haya pasado: se intuye y se puede buscar
  follow: 4.7,          // suavizado de la cabeza en la intro (más alto = más inmediato)
  linger: 2.5,          // cuánto se demora la luz al pasar por el nombre (0 = velocidad uniforme)
  flicker: 0.45,        // profundidad del parpadeo de la luz (0 = luz estable)
  subtitleReach: 6,     // alcance de la luz en el subtítulo, en múltiplos de su letra: se enciende cuando el haz pasa por el nombre
  // Tras la intro el haz queda libre en toda la página. Con ratón va a buscar el
  // cursor despacio y, al alcanzarlo, se engancha y ya van juntos. Con el dedo, un toque lo
  // guía y si no deriva solo por el contenido. El scroll pasa el contenido por
  // debajo de la luz, que se queda en su sitio de la pantalla
  pageInner: 30,        // px: dentro de este radio un bloque recibe luz plena
  pageReach: 150,       // px: a partir de aquí no le llega luz
  cursorFollow: 0.6,    // rapidez con que va a buscar el cursor hasta alcanzarlo (Hz; más bajo = más lento)
  aimCutoff: 1.5,       // filtro del temblor del ratón: más bajo = más suave en movimientos lentos
  aimBeta: 0.02,        // cuánto se reduce el filtro con la velocidad: más alto = menos retraso al ir rápido
  catchTime: 0.35,      // segundos en que se engancha al cursor al alcanzarlo; desde ahí van juntos
  freeFollow: 1.1,      // rapidez con que va hacia el dedo (Hz)
  driftFollow: 0.45,    // rapidez de la deriva sin cursor (Hz)
  freeDamping: 0.8,     // amortiguación del movimiento (1 = sin rebote, menos = más balanceo)
  tapHold: 2.5,         // segundos que la luz se queda donde tocaste antes de volver a derivar
};

// Semilla del recorrido: aleatoria en cada visita, o fija con ?seed=123 en la URL
function initialSeed() {
  const fromUrl = Number(new URLSearchParams(window.location.search).get('seed'));
  const seed = Number.isInteger(fromUrl) && fromUrl > 0 ? fromUrl : Math.floor(Math.random() * 1e9) + 1;
  if (import.meta.env.DEV) {
    console.info(`[hilo] seed=${seed} · añade ?seed=${seed} a la URL para repetir este recorrido`);
  }
  return seed;
}

// Parpadeo de filamento: casi siempre estable, con caídas irregulares y un leve zumbido
function flickerAt(noise, t) {
  const dip = smoothstep(clamp01((noise(t * 0.9) - 0.3) / 0.5));
  const buzz = noise(t * 11 + 50) * 0.5 + 0.5;
  return clamp01(1 - CONFIG.flicker * dip * (0.6 + 0.4 * buzz) - 0.04 * buzz);
}

// Una sola luz ámbar: la energía (0–1) solo cambia luminosidad y saturación
// en OKLCH, el tono se mantiene fijo para que nada derive hacia el blanco.
// Sin luz la letra no existe (transparente): solo la luz la descubre.
const LIGHT = {
  hue: 62,                      // 55 = más rojizo · 70 = más dorado
  ember: { l: 0.4, c: 0.065 },  // primer brillo al recibir algo de luz: brasa tenue
  lit: { l: 0.79, c: 0.135 },   // letra con luz plena: ámbar cálido
  curve: 1,                     // la forma de la caída ya la define lightFalloff; 1 = brillo tal cual
  reveal: 1,                    // brillo a partir del cual la letra es opaca (1 = la opacidad acompaña al brillo)
};

function lightColor(e) {
  const t = e ** LIGHT.curve;
  const l = LIGHT.ember.l + (LIGHT.lit.l - LIGHT.ember.l) * t;
  const c = LIGHT.ember.c + (LIGHT.lit.c - LIGHT.ember.c) * t;
  const alpha = smoothstep(clamp01(e / LIGHT.reveal));
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${LIGHT.hue} / ${alpha.toFixed(3)})`;
}

const LIT_COLOR = lightColor(1);

// Estela y halo del haz: capas anidadas que salen todas de la cabeza, cada una
// más larga, más fina y más tenue que la anterior. Al no haber uniones entre
// tramos no aparecen dientes ni costuras; la suma de capas da un degradado
// continuo a lo largo y un borde suave a lo ancho.
const TAIL = { segments: 40, length: 1, opacity: 0.95, power: 1.6, width: [2.6, 0.4] };
const GLOW = { segments: 14, length: 0.6, opacity: 0.5, power: 2, width: [11, 3] };

// Opacidad deseada en el tramo i (0 = junto a la cabeza)
const profileOpacity = (cfg, i) => (i >= cfg.segments ? 0 : cfg.opacity * (1 - (i + 0.5) / cfg.segments) ** cfg.power);
// Opacidad de la capa i para que, sumadas las capas que lo cubren, el tramo i tenga la deseada
const layerOpacity = (cfg, i) => 1 - (1 - profileOpacity(cfg, i)) / (1 - profileOpacity(cfg, i + 1));
const segmentWidth = (cfg, i) => cfg.width[0] + (cfg.width[1] - cfg.width[0]) * ((i + 0.5) / cfg.segments);

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// Curva suave: velocidad pico ~1,6× la media (la cúbica llegaba a 3× y daba sensación de latigazo)
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
// Brillo con el que una letra (opacidad = smoothstep del brillo) alcanza la opacidad `a`
const letterLightFor = (a) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp01(a)) / 3);

function applyLight(el, e) {
  el.style.color = lightColor(e);
  el.style.textShadow = e > 0.01
    ? `0 0 ${(4 + e * 20).toFixed(1)}px oklch(0.72 0.17 ${LIGHT.hue} / ${(e * 0.4).toFixed(3)})`
    : 'none';
}

// Polilínea del recorrido de la portada entre las longitudes a y b, desplazada `dy` en vertical
function subpath(lut, a, b, dy) {
  const from = Math.max(0, a);
  b = Math.min(b, lut.total);
  if (b <= from) return '';
  const p0 = pointAt(lut, from);
  let d = `M${p0.x.toFixed(1)} ${(p0.y + dy).toFixed(1)}`;
  for (let i = Math.ceil(from / lut.step); i * lut.step < b; i++) {
    d += `L${lut.xs[i].toFixed(1)} ${(lut.ys[i] + dy).toFixed(1)}`;
  }
  const p1 = pointAt(lut, b);
  return `${d}L${p1.x.toFixed(1)} ${(p1.y + dy).toFixed(1)}`;
}

// Estela del haz libre: el rastro real de la cabeza (en coordenadas de documento,
// del punto más antiguo al más reciente) convertido en una curva suave en
// pantalla que empieza en la cabeza (`head`, en pantalla) y llega hasta `maxLen` px hacia atrás.
function trailCurve(trail, head, maxLen, scrollY) {
  let pts = [{ x: head.x, y: head.y }];
  let acc = 0;
  for (let i = trail.length - 1; i >= 0; i--) {
    const p = { x: trail[i].x, y: trail[i].y - scrollY };
    const step = Math.hypot(p.x - pts.at(-1).x, p.y - pts.at(-1).y);
    if (step < 0.5) continue;
    acc += step;
    pts.push(p);
    if (acc > maxLen * 1.1) break;
  }
  // Alisado: el pulso del ratón deja temblores de un píxel que la curva
  // dibujaría como ondas; promediar con los vecinos los borra sin mover la cabeza
  for (let pass = 0; pass < 3; pass++) {
    pts = pts.map((p, i) => {
      if (i === 0 || i === pts.length - 1) return p;
      const a = pts[i - 1];
      const b = pts[i + 1];
      return { x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4 };
    });
  }
  acc = 0;
  pts.forEach((p, i) => {
    if (i > 0) acc += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    p.len = acc;
  });
  // Catmull-Rom centrípeta → Bézier cúbicas: pasa por todos los puntos sin
  // esquinas y sin bucles aunque estén repartidos de forma irregular
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const d1 = Math.sqrt(Math.hypot(p1.x - p0.x, p1.y - p0.y));
    const d2 = Math.sqrt(Math.hypot(p2.x - p1.x, p2.y - p1.y));
    const d3 = Math.sqrt(Math.hypot(p3.x - p2.x, p3.y - p2.y));
    const ctrl = (a, b, c, da, db) => {
      if (da < 1e-6 || db < 1e-6) return { x: b.x, y: b.y };
      const k = 3 * da * (da + db);
      const m = 2 * da * da + 3 * da * db + db * db;
      return { x: (da * da * c.x - db * db * a.x + m * b.x) / k, y: (da * da * c.y - db * db * a.y + m * b.y) / k };
    };
    const c1 = ctrl(p0, p1, p2, d1, d2);
    const c2 = ctrl(p3, p2, p1, d3, d2);
    segs.push({ p1, c1, c2, p2, str: `C${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}` });
  }
  return { pts, segs };
}

// Trazado de la curva desde la cabeza hasta la distancia b, cortando el último
// tramo con De Casteljau para que el final siga sobre la curva
function curvePath({ pts, segs }, b) {
  if (!segs.length) return '';
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (const seg of segs) {
    if (seg.p2.len <= b) {
      d += seg.str;
      continue;
    }
    const span = seg.p2.len - seg.p1.len;
    const t = span > 0 ? clamp01((b - seg.p1.len) / span) : 0;
    if (t > 0) {
      const lerp = (a, c) => ({ x: a.x + (c.x - a.x) * t, y: a.y + (c.y - a.y) * t });
      const q1 = lerp(seg.p1, seg.c1);
      const m = lerp(seg.c1, seg.c2);
      const r = lerp(seg.c2, seg.p2);
      const q2 = lerp(q1, m);
      const end = lerp(q2, lerp(m, r));
      d += `C${q1.x.toFixed(2)} ${q1.y.toFixed(2)} ${q2.x.toFixed(2)} ${q2.y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
    }
    break;
  }
  return d;
}

// Distancia de un punto a una caja (0 si está dentro)
function distToBox(x, y, b) {
  const dx = Math.max(b.left - x, 0, x - b.right);
  const dy = Math.max(b.top - y, 0, y - b.bottom);
  return Math.hypot(dx, dy);
}

// Carga y memoria de luz, igual para letras y bloques: sube rápido hacia la luz
// que recibe, retiene el máximo `hold` s y luego se apaga en una curva suave
// hasta la brasa. Devuelve el brillo a pintar, con el parpadeo aplicado.
function updateEnergy(item, k, dt, flickerGain, residual = CONFIG.residual) {
  if (k >= item.e) {
    item.e += (k - item.e) * (1 - Math.exp(-14 * dt));
    item.peak = item.e;
    item.since = 0;
    if (item.e > 0.3) item.visited = true;
  } else {
    item.since += dt;
    const floor = item.visited ? residual : 0;
    const fade = 1 - smoothstep(clamp01((item.since - CONFIG.hold) / CONFIG.fadeOut));
    item.e = Math.max(k, floor + (item.peak - floor) * fade);
  }
  // El parpadeo solo afecta a la luz por encima de la brasa: lo ya descubierto no parpadea
  const floor = item.visited ? Math.min(residual, item.e) : 0;
  return floor + (item.e - floor) * flickerGain;
}

// Reparte la estela entre las capas: la i va de la cabeza hasta (i + 1)/n del largo.
// `offset` lleva signo: positivo si la estela queda hacia atrás en el recorrido,
// negativo si queda hacia delante (el haz libre mide su rastro hacia atrás desde 0).
// `pathFor(a, b)` devuelve el trazado entre dos longitudes.
function drawSegments(segs, pathFor, head, offset) {
  const n = segs.length;
  segs.forEach((el, i) => {
    const far = head - ((i + 1) / n) * offset;
    el.setAttribute('d', pathFor(Math.min(head, far), Math.max(head, far)));
  });
}

// Dibuja el haz: solo existe la estela, lo recorrido antes vuelve a la oscuridad
function drawBeam({ tail, glow }, pathFor, head, offset) {
  drawSegments(tail, pathFor, head, offset * TAIL.length);
  drawSegments(glow, pathFor, head, offset * GLOW.length);
}

// Dónde está el escenario de la portada en pantalla ahora mismo
function currentView(stage) {
  return { stageTop: stage.getBoundingClientRect().top, scrollY: window.scrollY };
}

function limitSpeed(vx, vy, max) {
  const speed = Math.hypot(vx, vy);
  const f = speed > max ? max / speed : 1;
  return { vx: vx * f, vy: vy * f };
}

export default function LightHero() {
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const titleRef = useRef(null);
  const textRef = useRef(null);
  const hintRef = useRef(null);
  const ambientRef = useRef(null);
  const els = useRef({ tail: [], glow: [] });
  const geomRef = useRef(null);   // recorrido de la portada
  const pageRef = useRef(null);   // contenido iluminable del resto de la página
  const lettersRef = useRef([]);
  const headRef = useRef(0);      // longitud de la cabeza sobre el recorrido de la portada
  const tailRef = useRef(0);      // longitud con signo de la estela
  const seedRef = useRef(null);
  const subtitleRef = useRef(null);
  const socialRef = useRef(null);
  const subLettersRef = useRef([]);
  const dotRef = useRef(null);
  const freeRef = useRef(false); // el haz ya no sigue el camino de la intro

  // Medición: posiciones de las letras → trazado del hilo → tabla de puntos
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const title = titleRef.current;

    // Bloques, letras y destinos de la deriva del resto de la página, en coordenadas de documento
    const measurePage = () => {
      const g = geomRef.current;
      if (!g) return;
      const scrollY = window.scrollY;
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY };
      };

      const prev = pageRef.current;
      const prevLights = new Map((prev?.lights ?? []).map((l) => [l.el, l]));
      const lights = [...document.querySelectorAll('[data-light]')].map((el) => {
        const old = prevLights.get(el);
        return {
          el,
          box: box(el),
          e: old?.e ?? 0,
          peak: old?.peak ?? 0,
          since: old?.since ?? 0,
          visited: old?.visited ?? false,
          painted: old?.painted ?? -1,
        };
      });

      // Letras de los títulos (LitHeading): se encienden una a una como las del nombre
      const prevLetters = new Map((prev?.letters ?? []).map((l) => [l.el, l]));
      const letters = [...document.querySelectorAll('[data-lit-letters]')].flatMap((heading) => {
        const fontSize = parseFloat(getComputedStyle(heading).fontSize);
        const lightSize = fontSize * (Number(heading.dataset.reach) || 1); // base de los radios de luz
        return [...heading.querySelectorAll('[data-letter]')].map((el) => {
          const r = el.getBoundingClientRect();
          const old = prevLetters.get(el);
          return {
            el,
            x: r.left + r.width / 2,
            y: r.top + scrollY + r.height * 0.55,
            fontSize,
            lightSize,
            e: old?.e ?? 0,
            peak: old?.peak ?? 0,
            since: old?.since ?? 0,
            visited: old?.visited ?? false,
            painted: -1,
          };
        });
      });
      if (!reduced) letters.forEach((l) => applyLight(l.el, l.e));

      // Destinos de la deriva cuando no hay cursor: títulos (que recorre letra a
      // letra) y grupos (data-beam-stop) que la luz va a buscar por su cuenta
      const prevTargets = new Map((prev?.targets ?? []).map((t) => [t.el, t]));
      const targets = [...document.querySelectorAll('[data-beam-stop]')].map((el) => ({
        el,
        box: box(el),
        letters: letters.filter((l) => el.contains(l.el)),
        done: prevTargets.get(el)?.done ?? false,
      }));

      pageRef.current = { lights, letters, targets };
    };

    const measure = () => {
      const rect = stage.getBoundingClientRect();
      const fontSize = parseFloat(getComputedStyle(title).fontSize);
      const prevLetters = lettersRef.current;
      let index = 0;
      const words = [...title.querySelectorAll('[data-word]')].map((word) =>
        [...word.querySelectorAll('[data-letter]')].map((el) => {
          const r = el.getBoundingClientRect();
          const prev = prevLetters[index++];
          return {
            el,
            x: r.left - rect.left + r.width / 2,
            y: r.top - rect.top + r.height * 0.55,
            e: prev?.e ?? 0,
            peak: prev?.peak ?? 0,   // carga máxima alcanzada en la última pasada
            since: prev?.since ?? 0, // segundos desde que la luz empezó a alejarse
            visited: prev?.visited ?? false,
            painted: -1,
          };
        })
      );
      const letters = words.flat();
      if (!letters.length) return;

      if (seedRef.current === null) seedRef.current = initialSeed();
      const seed = seedRef.current;
      const lut = generateThread(words, { width: rect.width, height: rect.height, fontSize }, seed);
      svgRef.current.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);

      const timeMap = buildTimeMap(lut, letters, fontSize, CONFIG.linger);
      const rest = letters[Math.min(CONFIG.restLetter, letters.length - 1)];
      const restLen = nearestLength(lut, rest.x, rest.y);
      // Primer punto visible del recorrido: la intro arranca ahí para que su aceleración se vea
      let entryIdx = 0;
      while (
        entryIdx < lut.n &&
        !(lut.xs[entryIdx] >= 0 && lut.xs[entryIdx] <= rect.width && lut.ys[entryIdx] >= 0 && lut.ys[entryIdx] <= rect.height)
      ) entryIdx++;
      const entryLen = Math.min(entryIdx * lut.step, restLen);
      const prev = geomRef.current;
      // Al redimensionar, conservar el punto del recorrido en tiempo, no en píxeles
      if (prev) {
        headRef.current = lengthAtTime(lut, timeMap, timeAtLength(prev.lut, prev.timeMap, headRef.current));
        tailRef.current *= fontSize / prev.fontSize;
      }
      geomRef.current = {
        lut,
        timeMap,
        restLen,
        restU: timeAtLength(lut, timeMap, restLen),
        entryLen,
        entryU: timeAtLength(lut, timeMap, entryLen),
        fontSize,
        width: rect.width,
        flickerNoise: prev?.flickerNoise ?? createNoise(mulberry32(seed ^ 0x5bd1e995)),
      };
      lettersRef.current = letters;

      // Subtítulo: solo se ilumina, no guía el recorrido. Su luz se mide con la
      // mayor de dos escalas (la del nombre o la suya ampliada) para que el haz
      // lo alcance al pasar por el nombre tanto en móvil como en escritorio
      const subSize = parseFloat(getComputedStyle(subtitleRef.current).fontSize);
      const lightSize = Math.max(fontSize, subSize * CONFIG.subtitleReach);
      // Los enlaces quedan más lejos del nombre: el doble de alcance para que también les llegue
      const glowing = [
        ...[...subtitleRef.current.querySelectorAll('[data-letter]')].map((el) => [el, lightSize]),
        ...[...socialRef.current.querySelectorAll('[data-letter]')].map((el) => [el, lightSize * 2]),
      ];
      const prevSub = subLettersRef.current;
      subLettersRef.current = glowing.map(([el, size], i) => {
        const r = el.getBoundingClientRect();
        const old = prevSub[i];
        return {
          el,
          x: r.left - rect.left + r.width / 2,
          y: r.top - rect.top + r.height * 0.55,
          lightSize: size,
          e: old?.e ?? 0,
          peak: old?.peak ?? 0,
          since: old?.since ?? 0,
          visited: old?.visited ?? false,
          painted: -1,
        };
      });
      measurePage();

      // Aplicar el recorte en el mismo frame en que cambia el trazado; si no,
      // el navegador llega a pintar el hilo completo antes de que arranque el bucle.
      // Cuando el haz ya es libre lo dibuja el bucle.
      if (!reduced && !freeRef.current) {
        const { stageTop } = currentView(stage);
        drawBeam(els.current, (a, b) => subpath(lut, a, b, stageTop), headRef.current, tailRef.current);
      }
    };

    measure();
    if (!reduced) [...lettersRef.current, ...subLettersRef.current].forEach((l) => applyLight(l.el, l.e));

    // La portada se mide al cambiar su escenario; la página, al cambiar su altura
    // (imágenes que cargan, fuentes) o la de la ventana (barra del navegador en móvil)
    let pending = 0;
    const remeasurePage = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(measurePage);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const roPage = new ResizeObserver(remeasurePage);
    roPage.observe(document.body);
    window.addEventListener('resize', remeasurePage);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      roPage.disconnect();
      window.removeEventListener('resize', remeasurePage);
      cancelAnimationFrame(pending);
    };
  }, [reduced]);

  // Al salir de la portada, nombre y subtítulo se desvanecen mientras suben: ya
  // no se ven cuando aparece la navegación fija y nunca quedan letras sobre letras
  useEffect(() => {
    let shown = -1;
    const update = () => {
      const top = stageRef.current.getBoundingClientRect().top;
      const o = smoothstep(clamp01(1 + top / (window.innerHeight * 0.35)));
      if (Math.abs(o - shown) < 0.002) return;
      shown = o;
      textRef.current.style.opacity = o.toFixed(3);
      textRef.current.style.visibility = o > 0 ? '' : 'hidden';
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Sin animación, todo el contenido se muestra con luz plena
  useEffect(() => {
    if (!reduced) return;
    document.documentElement.style.setProperty('--light', '1');
    return () => document.documentElement.style.removeProperty('--light');
  }, [reduced]);

  // Bucle de animación: avance del hilo + carga y descarga de luz en letras y bloques
  useEffect(() => {
    if (reduced) return;
    let last = performance.now();
    let raf;
    let hintShown = false;
    // 'intro': la luz cae sola por su camino hasta el reposo · 'free': la luz es el cursor
    let mode = null;
    let introStart = 0;
    let introScroll = 0;
    // Haz libre: posición en pantalla, velocidad, rastro y largo de estela
    let free = null;
    // Última posición de la cabeza en la intro: al soltarse conserva la velocidad que llevaba
    let lastHero = null;
    let base = 0; // 0–1: cuánto del suelo de visibilidad del contenido se muestra

    // Ratón y toques. Con ratón, la luz es el cursor: el del sistema se oculta y un
    // punto de luz por encima de todo marca dónde apuntas. Con el dedo no hay
    // cursor: un toque (no un arrastre de scroll, que el navegador cancela) guía
    // durante `tapHold` segundos y después la luz deriva sola por el contenido
    const root = document.documentElement;
    const dot = dotRef.current;
    const pointer = { x: 0, y: 0, mouse: false, inside: false };
    // Posición del ratón filtrada (filtro One Euro): quita el temblor del pulso
    // cuando se mueve despacio y apenas añade retraso cuando se mueve rápido
    const aim = { x: 0, y: 0, dx: 0, dy: 0, fresh: true };
    const smoothAim = (dt) => {
      if (aim.fresh || dt <= 0) {
        aim.x = pointer.x;
        aim.y = pointer.y;
        aim.dx = 0;
        aim.dy = 0;
        aim.fresh = false;
        return;
      }
      const alphaFor = (cutoff) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));
      const ad = alphaFor(1);
      aim.dx += ((pointer.x - aim.x) / dt - aim.dx) * ad;
      aim.dy += ((pointer.y - aim.y) / dt - aim.dy) * ad;
      const a = alphaFor(CONFIG.aimCutoff + CONFIG.aimBeta * Math.hypot(aim.dx, aim.dy));
      aim.x += (pointer.x - aim.x) * a;
      aim.y += (pointer.y - aim.y) * a;
    };
    let overLink = false;
    let tap = null;
    let pressed = null;
    const setMouse = (on) => {
      if (pointer.mouse === on) return;
      pointer.mouse = on;
      root.classList.toggle('beam-cursor', on);
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      // Si el ratón vuelve a la ventana por otro sitio, la luz va a buscarlo de nuevo
      if (!pointer.inside) {
        aim.fresh = true;
        if (free) free.caught = null;
      }
      pointer.inside = true;
      setMouse(true);
    };
    const onOver = (e) => {
      if (e.pointerType === 'mouse') overLink = Boolean(e.target.closest?.(INTERACTIVE));
    };
    const onOut = (e) => {
      if (e.pointerType === 'mouse' && !e.relatedTarget) pointer.inside = false;
    };
    const onDown = (e) => {
      if (e.pointerType === 'mouse') return;
      setMouse(false);
      pressed = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e) => {
      if (e.pointerType !== 'mouse' && pressed) tap = { ...pressed, time: performance.now() };
      pressed = null;
    };
    const onCancel = () => { pressed = null; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerout', onOut, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onCancel, { passive: true });

    // Punto del cursor: sigue al ratón sin retraso y crece en lo que se puede pulsar
    let dotShown = false;
    let dotLink = false;
    const paintDot = () => {
      const show = pointer.mouse && pointer.inside;
      if (show !== dotShown) {
        dotShown = show;
        dot.style.opacity = show ? '1' : '0';
      }
      if (overLink !== dotLink) {
        dotLink = overLink;
        dot.classList.toggle('is-link', overLink);
      }
      if (show) dot.style.transform = `translate3d(${aim.x.toFixed(2)}px, ${aim.y.toFixed(2)}px, 0)`;
    };

    const beginFree = (state) => {
      free = state;
      mode = 'free';
      freeRef.current = true;
    };

    // Al terminar la intro el haz se suelta donde estaba, con la estela que ya
    // traía convertida en rastro, y desde ahí va a buscar el cursor
    const freeFromPath = (g, view, scrollY) => {
      const head = headRef.current;
      const trail = [];
      for (let L = Math.max(0, head - g.fontSize * CONFIG.tailMax); L < head; L += 6) {
        const q = pointAt(g.lut, L);
        trail.push({ x: q.x, y: q.y + view.stageTop + scrollY });
      }
      const q = pointAt(g.lut, head);
      trail.push({ x: q.x, y: q.y + view.stageTop + scrollY });
      return {
        x: q.x,
        y: q.y + view.stageTop,
        // Velocidad heredada, limitada para que un scroll brusco no la lance lejos
        ...limitSpeed(lastHero?.vx ?? 0, lastHero?.vy ?? 0, 900),
        trail,
        tail: Math.max(Math.abs(tailRef.current), g.fontSize * CONFIG.tailMin),
      };
    };

    // Entrada a mitad de página: sin intro, la luz espera en el centro de la pantalla
    const freeAtCenter = (g, scrollY) => {
      const x = g.width / 2;
      const y = window.innerHeight * 0.5;
      return { x, y, vx: 0, vy: 0, trail: [{ x, y: y + scrollY }], tail: g.fontSize * CONFIG.tailMin };
    };

    // Sin cursor: la luz va a buscar, en la zona visible, el título o grupo más
    // cercano que aún no ha descubierto (los títulos letra a letra). Si no queda
    // nada, vaga despacio por el centro de la pantalla.
    const driftTarget = (g, p, scrollY, vh, t) => {
      let best = null;
      let bestD = Infinity;
      for (const target of p?.targets ?? []) {
        if (target.done) continue;
        const top = target.box.top - scrollY;
        const bottom = target.box.bottom - scrollY;
        const cy = (top + bottom) / 2;
        if (cy < vh * 0.12 || cy > vh * 0.85) continue;
        let pt;
        if (target.letters.length) {
          const next = target.letters.find((l) => !l.visited);
          if (!next) {
            target.done = true;
            continue;
          }
          pt = { x: next.x, y: next.y - scrollY };
        } else {
          pt = { x: (target.box.left + target.box.right) / 2, y: cy };
          if (Math.hypot(pt.x - free.x, pt.y - free.y) < 40) {
            target.done = true;
            continue;
          }
        }
        const d = Math.hypot(pt.x - free.x, pt.y - free.y);
        if (d < bestD) {
          bestD = d;
          best = pt;
        }
      }
      if (best) return best;
      const n = g.flickerNoise;
      return { x: g.width * (0.5 + 0.36 * n(t * 0.08 + 200)), y: vh * (0.55 + 0.12 * n(t * 0.07 + 300)) };
    };

    const updateFree = (g, p, scrollY, dt, now) => {
      const vh = window.innerHeight;
      const t = now / 1000;
      let target;
      let follow;
      if (pointer.mouse) {
        target = aim;
        follow = CONFIG.cursorFollow;
      } else {
        free.caught = null;
        if (tap && now - tap.time < CONFIG.tapHold * 1000) {
          target = tap;
          follow = CONFIG.freeFollow;
        } else {
          target = driftTarget(g, p, scrollY, vh, t);
          follow = CONFIG.driftFollow;
        }
      }

      // Muelle amortiguado: la luz tiene peso, acelera y frena con suavidad
      const k = (2 * Math.PI * follow) ** 2;
      const c = 2 * CONFIG.freeDamping * Math.sqrt(k);
      free.vx += (k * (target.x - free.x) - c * free.vx) * dt;
      free.vy += (k * (target.y - free.y) - c * free.vy) * dt;
      free.x += free.vx * dt;
      free.y += free.vy * dt;
      free.x = Math.min(Math.max(free.x, 0), g.width);
      free.y = Math.min(Math.max(free.y, 0), vh);

      // Al alcanzar el cursor se engancha a él en `catchTime` segundos y desde
      // entonces la cabeza va pegada: cursor y haz se mueven a la vez
      if (pointer.mouse) {
        if (!free.caught && Math.hypot(aim.x - free.x, aim.y - free.y) < 24) free.caught = now;
        if (free.caught) {
          const grip = smoothstep(clamp01((now - free.caught) / (CONFIG.catchTime * 1000)));
          const pull = grip >= 1 ? 1 : 1 - Math.exp(-grip * 30 * dt);
          free.x += (aim.x - free.x) * pull;
          free.y += (aim.y - free.y) * pull;
          if (grip >= 1) {
            free.vx = 0;
            free.vy = 0;
          }
        }
      }

      // Rastro en coordenadas de documento: con el scroll, aunque la luz siga
      // quieta en pantalla, la estela se estira por el contenido que pasa debajo
      const point = { x: free.x, y: free.y + scrollY };
      const prev = free.trail.at(-1);
      const moved = Math.hypot(point.x - prev.x, point.y - prev.y);
      if (moved > 4) free.trail.push(point);

      const minTail = g.fontSize * CONFIG.tailMin;
      const maxTail = g.fontSize * CONFIG.tailMax;
      const speed = dt > 0 ? moved / dt : 0;
      const wanted = Math.min(maxTail, Math.max(minTail, speed * CONFIG.tailTime));
      free.tail += (wanted - free.tail) * (1 - Math.exp(-5 * dt));

      // Olvidar el rastro que ya no puede formar parte de la estela
      let acc = 0;
      for (let i = free.trail.length - 1; i > 0; i--) {
        acc += Math.hypot(free.trail[i].x - free.trail[i - 1].x, free.trail[i].y - free.trail[i - 1].y);
        if (acc > maxTail * 1.2) {
          free.trail.splice(0, i - 1);
          break;
        }
      }
    };

    const paint = (g, p, hp, view, dt, now, alpha, visible, base) => {
      const headEl = els.current.head;
      svgRef.current.style.opacity = alpha.toFixed(3);

      const flicker = flickerAt(g.flickerNoise, now / 1000);
      const opacity = visible ? (flicker * alpha).toFixed(3) : '0';
      headEl.setAttribute('transform', `translate(${hp.x.toFixed(1)} ${hp.y.toFixed(1)}) scale(${(0.9 + 0.1 * flicker).toFixed(3)})`);
      headEl.style.opacity = opacity;
      ambientRef.current.style.transform = `translate3d(${hp.x}px, ${hp.y}px, 0) translate(-50%, -50%)`;
      ambientRef.current.style.opacity = opacity;

      const lit = visible && alpha > 0;
      // Mismo factor de parpadeo para todo: no altera el orden por distancia
      const flickerGain = 1 - (1 - flicker) * CONFIG.flickerLetters;

      // Letras del nombre: punto 0 = cabeza del haz, en coordenadas del escenario
      const inner = g.fontSize * CONFIG.lightInner;
      const reach = g.fontSize * CONFIG.lightReach;
      const hy = hp.y - view.stageTop;
      for (const letter of lettersRef.current) {
        const d = Math.hypot(hp.x - letter.x, hy - letter.y);
        const f = clamp01((d - inner) / (reach - inner));
        const k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        const shown = updateEnergy(letter, k, dt, flickerGain);
        if (Math.abs(shown - letter.painted) > 0.004) {
          applyLight(letter.el, shown);
          letter.painted = shown;
        }
      }

      // Suelo de visibilidad del contenido: sin recorrido fijo la luz puede no pasar
      // nunca por algo, así que todo se intuye tenue y la luz lo lleva a pleno brillo.
      // Igual opacidad para letras y bloques (los bloques: opacidad = 2 × --light)
      const letterBase = letterLightFor(CONFIG.pageBase * base);
      const blockBase = (CONFIG.pageBase * base) / 2;

      // Subtítulo de la portada: misma luz con su propio alcance y la brasa del contenido
      for (const letter of subLettersRef.current) {
        const d = Math.hypot(hp.x - letter.x, hy - letter.y);
        const li = letter.lightSize * CONFIG.lightInner;
        const lr = letter.lightSize * CONFIG.lightReach;
        const f = clamp01((d - li) / (lr - li));
        const k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        const shown = Math.max(letterBase, updateEnergy(letter, k, dt, flickerGain, CONFIG.pageResidual));
        if (Math.abs(shown - letter.painted) > 0.004) {
          applyLight(letter.el, shown);
          letter.painted = shown;
        }
      }

      if (!p) return;
      const docY = hp.y + view.scrollY;

      // Títulos de la página: misma luz que el nombre, con radios según su propia letra
      for (const letter of p.letters) {
        const d = Math.hypot(hp.x - letter.x, docY - letter.y);
        const li = letter.lightSize * CONFIG.lightInner;
        const lr = letter.lightSize * CONFIG.lightReach;
        const f = clamp01((d - li) / (lr - li));
        const k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        const shown = Math.max(letterBase, updateEnergy(letter, k, dt, flickerGain, CONFIG.pageResidual));
        if (Math.abs(shown - letter.painted) > 0.004) {
          applyLight(letter.el, shown);
          letter.painted = shown;
        }
      }

      // Bloques de la página: misma luz, medida hasta el borde más cercano de cada caja
      for (const block of p.lights) {
        const d = distToBox(hp.x, docY, block.box);
        const f = clamp01((d - CONFIG.pageInner) / (CONFIG.pageReach - CONFIG.pageInner));
        const k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        const shown = Math.max(blockBase, updateEnergy(block, k, dt, flickerGain, CONFIG.pageResidual));
        if (Math.abs(shown - block.painted) > 0.004) {
          block.el.style.setProperty('--light', shown.toFixed(3));
          block.painted = shown;
        }
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (pointer.mouse) smoothAim(dt);
      paintDot();
      const g = geomRef.current;
      if (!g) return;
      const p = pageRef.current;
      const scrollY = window.scrollY;
      const view = currentView(stageRef.current);

      if (mode === null) {
        if (scrollY < 2) {
          mode = 'intro';
          introStart = now;
          introScroll = scrollY;
          headRef.current = g.entryLen;
          tailRef.current = 0;
        } else {
          beginFree(freeAtCenter(g, scrollY));
        }
      }

      let alpha = 1;
      let hp;
      let visible = true;

      if (mode === 'intro') {
        const elapsed = now - introStart - CONFIG.introDelay;
        const introT = clamp01(elapsed / CONFIG.introDuration);
        alpha = clamp01(elapsed / 600); // el haz aparece con un fundido, no de golpe
        const u = g.entryU + easeInOutSine(introT) * (g.restU - g.entryU);
        const target = lengthAtTime(g.lut, g.timeMap, u);

        const prevHead = headRef.current;
        headRef.current += (target - prevHead) * (1 - Math.exp(-CONFIG.follow * dt));

        // Estela: lo recorrido en los últimos tailTime s, sin bajar de tailMin
        const velocity = dt > 0 ? (headRef.current - prevHead) / dt : 0;
        const minTail = g.fontSize * CONFIG.tailMin;
        const maxTail = g.fontSize * CONFIG.tailMax;
        const wanted = Math.min(maxTail, Math.max(minTail, Math.abs(velocity) * CONFIG.tailTime));
        tailRef.current += (wanted - tailRef.current) * (1 - Math.exp(-5 * dt));

        drawBeam(els.current, (a, b) => subpath(g.lut, a, b, view.stageTop), headRef.current, tailRef.current);
        const q = pointAt(g.lut, headRef.current);
        hp = { x: q.x, y: q.y + view.stageTop };
        visible = headRef.current > 1;
        lastHero = lastHero && dt > 0
          ? { x: hp.x, y: hp.y, vx: (hp.x - lastHero.x) / dt, vy: (hp.y - lastHero.y) / dt }
          : { x: hp.x, y: hp.y, vx: 0, vy: 0 };

        // Al llegar al reposo, o si el usuario hace scroll antes, la luz queda libre
        if (introT >= 1 || Math.abs(scrollY - introScroll) > 2) beginFree(freeFromPath(g, view, scrollY));
      } else {
        updateFree(g, p, scrollY, dt, now);
        const curve = trailCurve(free.trail, free, free.tail * Math.max(TAIL.length, GLOW.length), scrollY);
        drawBeam(els.current, (a, b) => curvePath(curve, b), 0, -free.tail);
        hp = { x: free.x, y: free.y };
      }

      // El suelo de visibilidad no existe durante la intro (la oscuridad es total) y
      // aparece con un fundido lento cuando la luz queda libre
      if (mode === 'free') base = Math.min(1, base + dt / 1.5);
      paint(g, p, hp, view, dt, now, alpha, visible, base);

      const showHint = mode === 'free' && scrollY < window.innerHeight * 0.05;
      if (showHint !== hintShown) {
        hintShown = showHint;
        hintRef.current.style.opacity = showHint ? '1' : '0';
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      freeRef.current = false;
      root.classList.remove('beam-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [reduced]);

  return (
    <>
      {/* Capas fijas de toda la página, por debajo del contenido: viñeta, luz
          ambiental y haz. El haz recorre la portada y sigue bajando por el resto */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 45%, #18171a 0%, #111113 55%, #0b0b0c 100%)' }}
      />

      {!reduced && (
        <div
          ref={ambientRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 h-[70vmax] w-[70vmax] rounded-full will-change-transform"
          style={{ opacity: 0, background: 'radial-gradient(circle, rgba(255,150,60,0.09) 0%, rgba(255,150,60,0.03) 35%, transparent 62%)' }}
        />
      )}

      {/* Misma altura que el escenario (100vh) para que sus coordenadas coincidan también en móvil */}
      <svg ref={svgRef} className="pointer-events-none fixed left-0 top-0 h-screen w-full" aria-hidden="true">
        <defs>
          <radialGradient id="lt-head">
            <stop offset="0%" stopColor="#ffd9a6" stopOpacity="1" />
            <stop offset="12%" stopColor="#ffc27a" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#ff9a3c" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ff9a3c" stopOpacity="0" />
          </radialGradient>
          {/* Región fija en coordenadas de pantalla: la del grupo cambia cada frame y recortaría el halo */}
          <filter id="lt-blur" filterUnits="userSpaceOnUse" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {!reduced && (
          <>
            {/* Un único desenfoque para todo el halo: las uniones entre tramos se funden */}
            <g filter="url(#lt-blur)" fill="none" stroke="#ff9a3c" strokeLinecap="butt" strokeLinejoin="round">
              {Array.from({ length: GLOW.segments }, (_, i) => (
                <path
                  key={i}
                  ref={(el) => { els.current.glow[i] = el; }}
                  opacity={layerOpacity(GLOW, i)}
                  strokeWidth={segmentWidth(GLOW, i)}
                />
              ))}
            </g>
            {/* Extremos planos: un extremo redondeado marcaría cada unión como un punto */}
            <g fill="none" stroke="#ffb560" strokeLinecap="butt" strokeLinejoin="round">
              {Array.from({ length: TAIL.segments }, (_, i) => (
                <path
                  key={i}
                  ref={(el) => { els.current.tail[i] = el; }}
                  opacity={layerOpacity(TAIL, i)}
                  strokeWidth={segmentWidth(TAIL, i)}
                />
              ))}
            </g>
            <g ref={(el) => { els.current.head = el; }} style={{ opacity: 0 }}>
              <circle r="34" fill="url(#lt-head)" />
              <circle r="2.4" fill="#ffd29a" />
            </g>
          </>
        )}
      </svg>

      <section
        id="hero"
        className="relative"
        style={{ height: '100vh' }}
      >
        <a
          href="#projects"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-md focus:bg-[#f6ead6] focus:px-4 focus:py-2 focus:text-[#111113] focus:outline-none focus:ring-2 focus:ring-[#ffb560]"
        >
          Saltar a proyectos
        </a>

        <div
          ref={stageRef}
          className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4"
        >
          <div ref={textRef} className="relative z-10 text-center">
            <h1
              ref={titleRef}
              className="font-extralight leading-[1.05] tracking-tight"
              style={{ fontSize: 'clamp(3.5rem, 11vw, 10rem)', color: LIT_COLOR }}
            >
              <span className="sr-only">Abraham Díaz</span>
              <span aria-hidden="true">
                {NAME.map((word, w) => (
                  <span key={word}>
                    <span data-word className="inline-block whitespace-nowrap">
                      {[...word].map((ch, i) => (
                        <span key={i} data-letter className="inline-block">
                          {ch}
                        </span>
                      ))}
                    </span>
                    {w < NAME.length - 1 && ' '}
                  </span>
                ))}
              </span>
            </h1>

            <p
              ref={subtitleRef}
              className="mx-auto mt-8 max-w-md text-balance text-base font-light leading-relaxed tracking-wide md:text-lg"
              style={{ color: reduced ? '#c2a37b' : 'transparent' }}
            >
              <span className="sr-only">{SUBTITLE}</span>
              <span aria-hidden="true">
                {SUBTITLE.split(' ').map((word, w, words) => (
                  <span key={w}>
                    <span className="inline-block whitespace-nowrap">
                      {[...word].map((ch, i) => (
                        <span key={i} data-letter className="inline-block">
                          {ch}
                        </span>
                      ))}
                    </span>
                    {w < words.length - 1 && ' '}
                  </span>
                ))}
              </span>
            </p>

            {/* Perfiles: el haz los descubre como al subtítulo; siempre se pueden pulsar y enfocar */}
            <ul
              ref={socialRef}
              className="mt-8 flex justify-center gap-7"
              style={{ color: reduced ? '#c2a37b' : 'transparent' }}
            >
              {SOCIAL.map(({ label, href, path, fillRule }) => (
                <li key={label}>
                  <a
                    data-letter
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="block rounded p-1 transition-[filter] hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb560]"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-6 md:w-6" fill="currentColor" aria-hidden="true">
                      <path d={path} fillRule={fillRule} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {!reduced && (
            <p
              ref={hintRef}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs uppercase tracking-[0.3em] opacity-0 transition-opacity duration-700"
            >
              <span className="hint-pulse">Desliza para seguir la luz</span>
            </p>
          )}
        </div>
      </section>

      {/* Cursor de luz: solo con ratón y con animación; por encima de todo, también de la navegación */}
      {!reduced && (
        <div ref={dotRef} aria-hidden="true" className="beam-dot">
          {/* Sobre lo que se puede pulsar la luz se convierte en una mano del mismo ámbar;
              la punta del índice queda justo donde apuntas */}
          <svg className="beam-hand" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 14a8 8 0 0 1-8 8" />
            <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
            <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
            <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
            <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </svg>
        </div>
      )}

      {/* Grano: textura industrial apenas perceptible, sobre toda la página */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 opacity-[0.045]"
        style={{ backgroundImage: GRAIN }}
      />
    </>
  );
}
