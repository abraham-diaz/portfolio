import LitHeading from './LitHeading';

// Proyecto: imagen y texto lado a lado, alternando el lado en cada tarjeta para
// que el haz baje en zigzag. El borde, la imagen y cada texto se iluminan por
// separado según lo cerca que pase el haz.
export default function ProjectCard({ project, flip }) {
  const isSvg = project.image?.endsWith('.svg');

  return (
    <article
      data-light
      className="lit-line grid overflow-hidden rounded-2xl border md:grid-cols-2"
    >
      <div
        data-light
        className={`lit-media flex aspect-[4/3] items-center justify-center bg-[#0b0b0c] md:aspect-auto md:min-h-[22rem] ${
          flip ? 'md:order-2' : ''
        }`}
      >
        {project.image && (
          <img
            src={project.image}
            alt=""
            loading="lazy"
            className={isSvg ? 'h-full w-full object-contain' : 'h-full w-full object-cover'}
          />
        )}
      </div>

      <div className="flex flex-col justify-center gap-6 p-8 md:p-12">
        <LitHeading as="h3" className="text-3xl font-light leading-tight tracking-tight md:text-4xl">
          {project.title}
        </LitHeading>

        <p data-light className="lit text-base font-light leading-relaxed md:text-lg">
          {project.description}
        </p>

        <ul data-light className="flex flex-wrap gap-2" aria-label="Tecnologías">
          {project.technologies.map((tech) => (
            <li
              key={tech}
              className="lit-muted lit-line rounded-full border px-3 py-1 text-xs font-medium tracking-wide"
            >
              {tech}
            </li>
          ))}
        </ul>

        <div data-light className="flex flex-wrap gap-6 text-sm font-medium">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="lit underline decoration-1 underline-offset-4 transition-colors hover:text-[#ffc27a] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb560]"
            >
              Código en GitHub
            </a>
          )}
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="lit underline decoration-1 underline-offset-4 transition-colors hover:text-[#ffc27a] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb560]"
            >
              Ver en {project.linkLabel}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
