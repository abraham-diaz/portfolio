import { useState } from 'react';
import { TUNE_PARAMS, setPath, snapshot, saveTune, clearTune, formatChanges } from '../lib/tune';

const groups = [...new Set(TUNE_PARAMS.map((p) => p.group))];

// Panel de afinado de la portada. Solo se carga en desarrollo.
export default function TunePanel({ api }) {
  const [open, setOpen] = useState(true);
  const [values, setValues] = useState(() => snapshot(api.targets));
  const [seed, setSeed] = useState(api.getSeed);
  const [exported, setExported] = useState(null);
  const [copied, setCopied] = useState(false);

  const change = (param, value) => {
    setPath(api.targets, param.path, value);
    setValues((v) => ({ ...v, [param.path]: value }));
    saveTune(api.targets);
    setExported(null);
    if (param.effect === 'geometry') api.regenerate();
    if (param.effect === 'height') api.setHeight();
    api.repaint();
  };

  const copy = async () => {
    const text = formatChanges(api.targets, api.defaults);
    setExported(text);
    try {
      // En http://192.168… el portapapeles no está disponible: queda el texto seleccionable
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const reset = () => {
    clearTune();
    window.location.reload();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-3 top-3 z-50 rounded-full border border-white/15 bg-[#1a1a1d]/95 px-4 py-2 text-xs font-medium text-[#e8e2d9] shadow-lg"
      >
        Ajustes
      </button>
    );
  }

  return (
    <div
      data-lenis-prevent
      className="fixed right-3 top-3 z-50 max-h-[70vh] w-[min(340px,calc(100vw-24px))] overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-[#1a1a1d]/95 p-3 text-xs text-[#e8e2d9] shadow-2xl backdrop-blur"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold">Afinado del haz</span>
        <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-[#a69d92] hover:bg-white/10">
          Ocultar
        </button>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className="rounded-md bg-[#ffb560] px-2 py-2 font-semibold text-[#111113]">
          {copied ? 'Copiado' : 'Copiar valores'}
        </button>
        <button type="button" onClick={api.replayIntro} className="rounded-md bg-white/10 px-2 py-2 hover:bg-white/15">
          Repetir intro
        </button>
        <button type="button" onClick={() => setSeed(api.newSeed())} className="rounded-md bg-white/10 px-2 py-2 hover:bg-white/15">
          Nuevo recorrido
        </button>
        <button type="button" onClick={reset} className="rounded-md bg-white/10 px-2 py-2 hover:bg-white/15">
          Restablecer
        </button>
      </div>
      <p className="mb-3 text-[#a69d92]">Recorrido: seed={seed}</p>

      {exported && (
        <textarea
          readOnly
          value={exported}
          onFocus={(e) => e.target.select()}
          rows={Math.min(10, exported.split('\n').length + 1)}
          className="mb-3 w-full rounded-md border border-white/10 bg-black/40 p-2 font-mono text-[11px] text-[#e8e2d9]"
        />
      )}

      {groups.map((group) => (
        <fieldset key={group} className="mb-3">
          <legend className="mb-1 text-[11px] uppercase tracking-wider text-[#a69d92]">{group}</legend>
          {TUNE_PARAMS.filter((p) => p.group === group).map((param) => {
            const value = values[param.path];
            const changed = value !== api.defaults[param.path];
            return (
              <label key={param.path} className="mb-2 block">
                <span className="flex justify-between gap-2">
                  <span className={changed ? 'text-[#ffb560]' : ''}>{param.label}</span>
                  <span className="font-mono tabular-nums">{value}</span>
                </span>
                <input
                  type="range"
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  value={value}
                  onChange={(e) => change(param, Number(e.target.value))}
                  className="w-full accent-[#ffb560]"
                />
                {param.effect === 'intro' && (
                  <span className="text-[10px] text-[#a69d92]">Se aplica al repetir la intro</span>
                )}
              </label>
            );
          })}
        </fieldset>
      ))}

      <p className="text-[10px] text-[#a69d92]">
        Los valores se guardan en este navegador. En naranja, los que difieren del código.
      </p>
    </div>
  );
}
