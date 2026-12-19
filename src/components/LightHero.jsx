import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { loadTune } from '../lib/tune';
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
  generatePagePath,
  buildScrollMap,
  buildDepthMap,
  lengthAtDepth,
  spliceLUT,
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

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const smoothstep = (f) => f * f * (3 - 2 * f);

// Parámetros para ajustar la sensación del prototipo
const CONFIG = {
  scrollScreens: 2.5,   // altura de la sección en pantallas: cuánto scroll cuesta recorrer el hilo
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
  follow: 4.7,          // suavizado de la cabeza respecto al scroll (más alto = más inmediato)
  linger: 2.5,          // cuánto se demora la luz al pasar por el nombre (0 = velocidad uniforme)
  flicker: 0.45,        // profundidad del parpadeo de la luz (0 = luz estable)
  subtitleReach: 6,     // alcance de la luz en el subtítulo, en múltiplos de su letra: se enciende cuando el haz pasa por el nombre
  // Resto de la página: el haz sigue bajando por títulos y tarjetas
  pageInner: 30,        // px: dentro de este radio un bloque recibe luz plena
  pageReach: 150,       // px: a partir de aquí no le llega luz
  pathHorizontal: 0.45, // cuánto scroll cuesta cruzar en horizontal (0 = solo cuenta lo que baja)
  pathWobble: 70,       // ondulación del recorrido por la página
  viewTop: 0.12,        // la cabeza nunca sube de esta altura de pantalla…
  viewBottom: 0.9,      // …ni baja de esta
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

// Panel de afinado: siempre visible en desarrollo, nunca en producción. Los valores
// guardados se aplican antes del primer render para que la intro ya los use.
const TUNE = import.meta.env.DEV;
const TUNE_DEFAULTS = TUNE ? loadTune({ CONFIG, LIGHT }) : null;
const TunePanel = TUNE ? lazy(() => import('./TunePanel.jsx')) : null;

function setSeedParam(seed) {
  const url = new URL(window.location.href);
  url.searchParams.set('seed', seed);
  window.history.replaceState(null, '', url);
}

const LIT_COLOR = lightColor(1);

// Estela y halo del haz: tramos cortos que pierden opacidad y grosor según una
// curva continua, para que se perciba como un degradado afilado sin escalones.
const TAIL = { segments: 40, length: 1, opacity: 0.95, power: 1.6, width: [2.6, 0.4] };
const GLOW = { segments: 14, length: 0.6, opacity: 0.5, power: 2, width: [11, 3] };

const segmentOpacity = (cfg, i) => cfg.opacity * (1 - (i + 0.5) / cfg.segments) ** cfg.power;
const segmentWidth = (cfg, i) => cfg.width[0] + (cfg.width[1] - cfg.width[0]) * ((i + 0.5) / cfg.segments);

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// Curva suave: velocidad pico ~1,6× la media (la cúbica llegaba a 3× y daba sensación de latigazo)
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
function applyLight(el, e) {
  el.style.color = lightColor(e);
  el.style.textShadow = e > 0.01
    ? `0 0 ${(4 + e * 20).toFixed(1)}px oklch(0.72 0.17 ${LIGHT.hue} / ${(e * 0.4).toFixed(3)})`
    : 'none';
}

// Polilínea de una tabla entre las longitudes a y b, desplazada `dy` en vertical.
// `cont` la une al tramo anterior en vez de empezar uno nuevo.
function subpath(lut, a, b, dy, cont) {
  const from = Math.max(0, a);
  b = Math.min(b, lut.total);
  if (b <= from) return '';
  const p0 = pointAt(lut, from);
  let d = `${cont ? 'L' : 'M'}${p0.x.toFixed(1)} ${(p0.y + dy).toFixed(1)}`;
  for (let i = Math.ceil(from / lut.step); i * lut.step < b; i++) {
    d += `L${lut.xs[i].toFixed(1)} ${(lut.ys[i] + dy).toFixed(1)}`;
  }
  const p1 = pointAt(lut, b);
  return `${d}L${p1.x.toFixed(1)} ${(p1.y + dy).toFixed(1)}`;
}

// El recorrido completo son dos tablas seguidas: la portada (coordenadas del
// escenario fijo, que sube al terminar la sección) y la página (coordenadas de
// documento). `view` dice dónde está cada una en pantalla este frame.
function trackPath(track, a, b, view) {
  const H = track.hero.total;
  let d = a < H ? subpath(track.hero, a, Math.min(b, H), view.stageTop, false) : '';
  if (track.page && b > H) d += subpath(track.page, Math.max(a - H, 0), b - H, -view.scrollY, d !== '');
  return d;
}

function trackPoint(track, L, view) {
  const H = track.hero.total;
  if (!track.page || L <= H) {
    const p = pointAt(track.hero, L);
    return { x: p.x, y: p.y + view.stageTop };
  }
  const p = pointAt(track.page, L - H);
  return { x: p.x, y: p.y - view.scrollY };
}

const trackTotal = (track) => track.hero.total + (track.page?.total ?? 0);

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

// Reparte la estela entre los segmentos; el 0 es el más cercano a la cabeza.
// `offset` lleva signo: positivo si el haz avanza (estela por detrás en el recorrido),
// negativo si retrocede (la estela queda por delante en el recorrido, detrás en el movimiento).
function drawSegments(segs, track, head, offset, view) {
  const n = segs.length;
  segs.forEach((el, i) => {
    const near = head - (i / n) * offset;
    const far = head - ((i + 1) / n) * offset;
    el.setAttribute('d', trackPath(track, Math.min(near, far), Math.max(near, far), view));
  });
}

// Dibuja el haz: solo existe la estela, lo recorrido antes vuelve a la oscuridad
function drawBeam({ tail, glow }, track, head, offset, view) {
  drawSegments(tail, track, head, offset * TAIL.length, view);
  drawSegments(glow, track, head, offset * GLOW.length, view);
}

// Dónde está cada tabla en pantalla ahora mismo
function currentView(stage) {
  return { stageTop: stage.getBoundingClientRect().top, scrollY: window.scrollY };
}

export default function LightHero() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const titleRef = useRef(null);
  const textRef = useRef(null);
  const hintRef = useRef(null);
  const ambientRef = useRef(null);
  const els = useRef({ tail: [], glow: [] });
  const geomRef = useRef(null);   // recorrido de la portada
  const pageRef = useRef(null);   // recorrido por el resto de la página
  const lettersRef = useRef([]);
  const headRef = useRef(0);      // longitud de la cabeza sobre el recorrido completo
  const tailRef = useRef(0);      // longitud con signo de la estela
  const seedRef = useRef(null);
  const measureRef = useRef(null);
  const subtitleRef = useRef(null);
  const socialRef = useRef(null);
  const subLettersRef = useRef([]);

  const track = () => ({ hero: geomRef.current.lut, page: pageRef.current?.lut });

  // Medición: posiciones de las letras → trazado del hilo → tabla de puntos
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const title = titleRef.current;

    // Paradas y bloques iluminables del resto de la página, en coordenadas de documento.
    // `full`: rehacer todo el recorrido (cambió la portada o su forma); si no, solo
    // cambió la altura de la página y se conserva lo ya recorrido.
    const measurePage = (full = false) => {
      const g = geomRef.current;
      if (!g) return;
      const section = sectionRef.current;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      const start = section.offsetTop + section.offsetHeight - vh;
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY };
      };

      // Paradas que comparten altura (los grupos de una misma fila) se cruzan de una sola pasada
      const stops = [...document.querySelectorAll('[data-beam-stop]')]
        .map((el) => ({ ...box(el), fs: parseFloat(getComputedStyle(el).fontSize) }))
        .filter((s) => s.bottom > s.top && s.top > start)
        .sort((a, b) => a.top - b.top)
        .reduce((rows, s) => {
          const row = rows.at(-1);
          if (row && s.top < row.bottom && row.top < s.bottom) {
            Object.assign(row, {
              left: Math.min(row.left, s.left),
              right: Math.max(row.right, s.right),
              top: Math.min(row.top, s.top),
              bottom: Math.max(row.bottom, s.bottom),
              fs: Math.max(row.fs, s.fs),
            });
          } else rows.push({ ...s });
          return rows;
        }, [])
        .map((s) => ({ ...s, cy: (s.top + s.bottom) / 2 }));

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

      const H = g.lut.total;
      const headL = headRef.current - H;
      const seed = seedRef.current ^ 0x2545f491;
      let lut;
      let hold = null;
      if (prev && headL > 0 && prev.width === g.width && !full) {
        // La cabeza ya iba por la página y cambia la altura (se despliega un proyecto,
        // carga una imagen…): lo recorrido hasta la cabeza no se toca, así que cabeza
        // y estela se quedan quietas. Solo se rehace el camino que queda por delante,
        // desde la cabeza y en su misma dirección. La diferencia con lo que pide el
        // scroll se disuelve al volver a desplazarse (ver targetFor).
        const cut = Math.floor(headL / prev.lut.step);
        const from = { x: prev.lut.xs[cut], y: prev.lut.ys[cut] };
        const back = pointAt(prev.lut, Math.max(0, cut * prev.lut.step - 30));
        const len = Math.hypot(from.x - back.x, from.y - back.y) || 1;
        const heading = { x: (from.x - back.x) / len, y: (from.y - back.y) / len };
        const ahead = stops.filter((s) => s.cy > from.y + s.fs);
        const next = generatePagePath(ahead, { width: g.width, start: from, wobble: CONFIG.pathWobble, heading }, seed + cut);
        lut = spliceLUT(prev.lut, headL, next);
        hold = { length: headL, scrollY };
      } else {
        const exit = pointAt(g.lut, g.lut.total);
        lut = generatePagePath(stops, { width: g.width, start: { x: exit.x, y: start + exit.y }, wobble: CONFIG.pathWobble }, seed);
        // Cambio de ancho (girar el móvil…): el recorrido es otro, conservar el avance proporcional
        if (prev && headL > 0) headRef.current = H + (headL / prev.lut.total) * lut.total;
      }
      pageRef.current = {
        lut,
        scrollMap: buildScrollMap(lut, CONFIG.pathHorizontal),
        depth: buildDepthMap(lut),
        start,
        end: Math.max(start + 1, document.documentElement.scrollHeight - vh),
        lights,
        letters,
        hold,
        width: g.width,
      };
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
        const extra = headRef.current - prev.lut.total;
        headRef.current = extra > 0
          ? lut.total + extra
          : lengthAtTime(lut, timeMap, timeAtLength(prev.lut, prev.timeMap, headRef.current));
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
      measurePage(true);

      // Aplicar el recorte en el mismo frame en que cambia el trazado; si no,
      // el navegador llega a pintar el hilo completo antes de que arranque el bucle
      if (!reduced) {
        drawBeam(els.current, track(), headRef.current, tailRef.current, currentView(stage));
      }
    };

    measureRef.current = measure;
    measure();
    if (!reduced) [...lettersRef.current, ...subLettersRef.current].forEach((l) => applyLight(l.el, l.e));

    // La portada se mide al cambiar su escenario; la página, al cambiar su altura
    // (imágenes que cargan, fuentes) o la de la ventana (barra del navegador en móvil)
    let pending = 0;
    const remeasurePage = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => measurePage());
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
    // 'intro': la luz cae sola hasta el reposo · 'free': el scroll controla todo el recorrido
    let mode = null;
    let introStart = 0;
    let restS = 0;       // progreso de scroll que equivale al punto de reposo
    let synced = false;  // el scroll inicial ya se ha aplicado y leído

    const finishIntro = () => {
      mode = 'free';
    };

    // Progreso dentro de la portada (0–1)
    const heroProgress = (scrollY) => {
      const section = sectionRef.current;
      const range = section.offsetHeight - window.innerHeight;
      return range > 0 ? clamp01((scrollY - section.offsetTop) / range) : 0;
    };

    // Dónde debería estar la cabeza para este scroll: en la portada manda el
    // mapa de tiempo del nombre; después, el del recorrido por la página, sin
    // dejar nunca que la cabeza salga de la banda visible de la pantalla
    const targetFor = (g, p, scrollY) => {
      if (!p || scrollY <= p.start) return lengthAtTime(g.lut, g.timeMap, heroProgress(scrollY));
      const vh = window.innerHeight;
      const v = clamp01((scrollY - p.start) / (p.end - p.start));
      let L = lengthAtTime(p.lut, p.scrollMap, v);
      // Tras un cambio de altura la cabeza se quedó quieta: la diferencia con lo que
      // pide el scroll se disuelve en algo más de media pantalla de desplazamiento
      if (p.hold) {
        const fade = 1 - smoothstep(clamp01(Math.abs(scrollY - p.hold.scrollY) / (vh * 0.6)));
        if (fade > 0) L += (p.hold.length - lengthAtTime(p.lut, p.scrollMap, clamp01((p.hold.scrollY - p.start) / (p.end - p.start)))) * fade;
        else p.hold = null; // ya se ha reincorporado: volver a ese scroll no debe devolverla al punto antiguo
      }
      const y = pointAt(p.lut, L).y - scrollY;
      if (y > vh * CONFIG.viewBottom) L = Math.min(L, lengthAtDepth(p.lut, p.depth, scrollY + vh * CONFIG.viewBottom));
      else if (y < vh * CONFIG.viewTop) L = Math.max(L, lengthAtDepth(p.lut, p.depth, scrollY + vh * CONFIG.viewTop));
      return g.lut.total + L;
    };

    const paint = (g, p, head, tail, dt, now, alpha) => {
      const headEl = els.current.head;
      const t = { hero: g.lut, page: p?.lut };
      const view = currentView(stageRef.current);

      drawBeam(els.current, t, head, tail, view);
      svgRef.current.style.opacity = alpha.toFixed(3);

      const hp = trackPoint(t, head, view);
      const flicker = flickerAt(g.flickerNoise, now / 1000);
      const visible = head > 1 ? (flicker * alpha).toFixed(3) : '0';
      headEl.setAttribute('transform', `translate(${hp.x.toFixed(1)} ${hp.y.toFixed(1)}) scale(${(0.9 + 0.1 * flicker).toFixed(3)})`);
      headEl.style.opacity = visible;
      ambientRef.current.style.transform = `translate3d(${hp.x}px, ${hp.y}px, 0) translate(-50%, -50%)`;
      ambientRef.current.style.opacity = visible;

      const lit = head > 1 && alpha > 0;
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

      // Subtítulo de la portada: misma luz con su propio alcance y la brasa del contenido.
      // Si el haz ya ha salido de la portada, lo que no recibió luz queda al menos en brasa
      const leftHero = head > g.lut.total && lit;
      for (const letter of subLettersRef.current) {
        const d = Math.hypot(hp.x - letter.x, hy - letter.y);
        const li = letter.lightSize * CONFIG.lightInner;
        const lr = letter.lightSize * CONFIG.lightReach;
        const f = clamp01((d - li) / (lr - li));
        let k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        if (leftHero) k = Math.max(k, CONFIG.pageResidual);
        const shown = updateEnergy(letter, k, dt, flickerGain, CONFIG.pageResidual);
        if (Math.abs(shown - letter.painted) > 0.004) {
          applyLight(letter.el, shown);
          letter.painted = shown;
        }
      }

      if (!p) return;
      const docY = hp.y + view.scrollY;

      // Red de seguridad: lo que la cabeza ya ha dejado atrás al bajar recibe al
      // menos la luz de la brasa, aunque el haz no haya pasado justo al lado
      const ember = lit ? CONFIG.pageResidual : 0;

      // Títulos de la página: misma luz que el nombre, con radios según su propia letra
      for (const letter of p.letters) {
        const d = Math.hypot(hp.x - letter.x, docY - letter.y);
        const li = letter.lightSize * CONFIG.lightInner;
        const lr = letter.lightSize * CONFIG.lightReach;
        const f = clamp01((d - li) / (lr - li));
        let k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        if (docY > letter.y + letter.fontSize) k = Math.max(k, ember);
        const shown = updateEnergy(letter, k, dt, flickerGain, CONFIG.pageResidual);
        if (Math.abs(shown - letter.painted) > 0.004) {
          applyLight(letter.el, shown);
          letter.painted = shown;
        }
      }

      // Bloques de la página: misma luz, medida hasta el borde más cercano de cada caja
      for (const block of p.lights) {
        const d = distToBox(hp.x, docY, block.box);
        const f = clamp01((d - CONFIG.pageInner) / (CONFIG.pageReach - CONFIG.pageInner));
        let k = lit ? alpha * (1 - smoothstep(f)) ** CONFIG.lightFalloff : 0;
        if (docY > block.box.bottom) k = Math.max(k, ember);
        const shown = updateEnergy(block, k, dt, flickerGain, CONFIG.pageResidual);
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
      const g = geomRef.current;
      if (!g) return;
      const p = pageRef.current;
      const scrollY = window.scrollY;
      const s = heroProgress(scrollY);

      if (mode === null) {
        const section = sectionRef.current;
        const range = section.offsetHeight - window.innerHeight;
        restS = g.restU;
        if (scrollY < 2 && range > 0) {
          // Colocar el scroll en el punto de reposo: deja recorrido por encima
          // para que el usuario pueda subir y devolver la luz a la oscuridad
          window.scrollTo(0, section.offsetTop + restS * range);
          mode = 'intro';
          introStart = now;
          headRef.current = g.entryLen;
          tailRef.current = 0;
        } else {
          // Entrada a mitad de página: el haz aparece ya en su sitio, sin recorrer
          // a toda velocidad el camino desde el principio
          finishIntro();
          headRef.current = targetFor(g, p, scrollY);
          tailRef.current = 0;
        }
      }

      let target;
      let alpha = 1;
      if (mode === 'intro') {
        if (!synced && Math.abs(s - restS) < 0.005) synced = true;
        const elapsed = now - introStart - CONFIG.introDelay;
        const introT = clamp01(elapsed / CONFIG.introDuration);
        alpha = clamp01(elapsed / 600); // el haz aparece con un fundido, no de golpe
        const u = g.entryU + easeInOutSine(introT) * (g.restU - g.entryU);
        target = lengthAtTime(g.lut, g.timeMap, u);
        // Si el usuario hace scroll durante la intro, toma el control
        if ((synced && Math.abs(s - restS) > 0.005) || introT >= 1) finishIntro();
      }
      if (mode === 'free') target = targetFor(g, p, scrollY);
      target = Math.min(target, trackTotal({ hero: g.lut, page: p?.lut }));

      const prevHead = headRef.current;
      headRef.current += (target - prevHead) * (1 - Math.exp(-CONFIG.follow * dt));

      // Estela: lo recorrido en los últimos tailTime s, orientada según el sentido del movimiento.
      // Pasa por cero al cambiar de sentido, así que se recoge y se vuelve a estirar sin saltos.
      const velocity = dt > 0 ? (headRef.current - prevHead) / dt : 0;
      const minTail = g.fontSize * CONFIG.tailMin;
      const maxTail = g.fontSize * CONFIG.tailMax;
      const prevTail = tailRef.current;
      const dir = Math.abs(velocity) > 2 ? Math.sign(velocity) : Math.sign(prevTail) || 1;
      const wanted = dir * Math.min(maxTail, Math.max(minTail, Math.abs(velocity) * CONFIG.tailTime));
      tailRef.current = prevTail + (wanted - prevTail) * (1 - Math.exp(-5 * dt));

      paint(g, p, headRef.current, tailRef.current, dt, now, alpha);

      const showHint = mode === 'free' && Math.abs(s - restS) < 0.02 && (!p || scrollY < p.start);
      if (showHint !== hintShown) {
        hintShown = showHint;
        hintRef.current.style.opacity = showHint ? '1' : '0';
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const tuneApi = TUNE && {
    targets: { CONFIG, LIGHT },
    defaults: TUNE_DEFAULTS,
    repaint: () => {
      lettersRef.current.forEach((l) => { l.painted = -1; });
      subLettersRef.current.forEach((l) => { l.painted = -1; });
      pageRef.current?.lights.forEach((l) => { l.painted = -1; });
      pageRef.current?.letters.forEach((l) => { l.painted = -1; });
    },
    regenerate: () => measureRef.current?.(),
    setHeight: () => { sectionRef.current.style.height = `${CONFIG.scrollScreens * 100}vh`; },
    getSeed: () => seedRef.current,
    newSeed: () => {
      seedRef.current = Math.floor(Math.random() * 1e9) + 1;
      setSeedParam(seedRef.current);
      measureRef.current?.();
      return seedRef.current;
    },
    replayIntro: () => {
      setSeedParam(seedRef.current);
      window.location.reload();
    },
  };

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
                  opacity={segmentOpacity(GLOW, i)}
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
                  opacity={segmentOpacity(TAIL, i)}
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
        ref={sectionRef}
        className="relative"
        style={{ height: reduced ? '100vh' : `${CONFIG.scrollScreens * 100}vh` }}
      >
        <a
          href="#projects"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-md focus:bg-[#f6ead6] focus:px-4 focus:py-2 focus:text-[#111113] focus:outline-none focus:ring-2 focus:ring-[#ffb560]"
        >
          Saltar a proyectos
        </a>

        {TunePanel && (
          <Suspense fallback={null}>
            <TunePanel api={tuneApi} />
          </Suspense>
        )}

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

      {/* Grano: textura industrial apenas perceptible, sobre toda la página */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 opacity-[0.045]"
        style={{ backgroundImage: GRAIN }}
      />
    </>
  );
}
