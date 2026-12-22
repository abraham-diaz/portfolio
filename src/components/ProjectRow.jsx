import { useId, useState } from 'react';
import LitHeading from './LitHeading';

const linkClass =
  'lit underline decoration-1 underline-offset-4 transition-colors hover:text-[#ffc27a] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb560]';

// Fila del índice de proyectos: número, icono pequeño, título, una frase y las
// tecnologías. La descripción completa y los enlaces se despliegan al pulsar.
// Sin caja: solo una línea fina que también se enciende con el haz.
export default function ProjectRow({ project, index }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggle = () => setOpen((o) => !o);

  return (
    <li data-light className="lit-line border-t last:border-b">
      <div
        onClick={toggle}
        className="grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-4 py-7 md:gap-8 md:py-9"
      >
        <div className="flex items-center gap-4 md:gap-6">
          <span data-light className="lit-muted hidden w-6 text-xs font-medium tabular-nums tracking-widest md:block">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div data-light className="lit-media h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#0b0b0c] md:h-14 md:w-14">
            {project.image && <img src={project.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
          </div>
        </div>

        <div className="min-w-0">
          <LitHeading as="h3" className="text-2xl font-light leading-tight tracking-tight md:text-4xl">
            {project.title}
          </LitHeading>
          <p data-light className="lit mt-2 text-sm font-light md:text-base">
            {project.tagline}
          </p>
          <p data-light className="lit-muted mt-2 text-xs tracking-wide">
            {project.technologies.join(' · ')}
          </p>
        </div>

        <button
          type="button"
          data-light
          onClick={(event) => {
            event.stopPropagation();
            toggle();
          }}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? 'Ocultar' : 'Ver'} detalles de ${project.title}`}
          className="lit-muted lit-line flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:text-[#ffc27a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb560]"
        >
          <svg
            viewBox="0 0 16 16"
            className={`h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-45' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M8 2v12M2 8h12" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Desplegable: el alto se anima de 0fr a 1fr; cerrado queda inerte para el teclado */}
      <div
        id={panelId}
        inert={!open}
        className="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-5 pb-9 md:pl-[8.5rem] md:pr-16">
            <p data-light className="lit max-w-2xl text-base font-light leading-relaxed md:text-lg">
              {project.description}
            </p>
            <div data-light className="flex flex-wrap gap-6 text-sm font-medium">
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Código en GitHub
                </a>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Ver en {project.linkLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
