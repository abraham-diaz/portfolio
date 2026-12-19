import LitHeading from './LitHeading';
import ProjectRow from './ProjectRow';

const projects = [
  {
    title: 'GLaDOS',
    tagline: 'Gestión de conocimiento con RAG y búsqueda vectorial.',
    description: 'Sistema de gestión de conocimiento con RAG y embeddings duales (MiniLM + MPNet). Los conceptos auto-evolucionan según recurrencia temporal usando búsqueda vectorial con pgvector. Arquitectura de microservicios con Express, FastAPI, PostgreSQL 16 + pgvector, y PWA con JWT.',
    technologies: ['TypeScript', 'Express', 'FastAPI', 'PostgreSQL', 'pgvector', 'Docker'],
    github: 'https://github.com/abraham-diaz/GLaDos',
    image: '/images/glados.svg',
  },
  {
    title: 'devstarter-cli',
    tagline: 'CLI en npm que genera proyectos desde plantillas.',
    description: 'CLI publicada en npm que automatiza el scaffolding de proyectos con templates profesionales. Soporta frontend, backend y monorepo con detección automática de package manager.',
    technologies: ['TypeScript', 'Node.js', 'Vitest', 'npm'],
    github: 'https://github.com/abraham-diaz/devstarter-cli',
    link: 'https://www.npmjs.com/package/devstarter-tool',
    linkLabel: 'npm',
    image: '/images/devstarter.svg',
  },
  {
    title: 'Nexum',
    tagline: 'Gestor de proyectos personal al estilo Notion.',
    description: 'Aplicación full-stack de gestión de proyectos personal tipo Notion. Combina bases de datos con vistas tabla/kanban, documentos rich-text con Tiptap y proyectos jerárquicos anidados.',
    technologies: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
    github: 'https://github.com/abraham-diaz/nexum',
    image: '/images/nexum.png',
  },
  {
    title: 'DevUtils Manager',
    tagline: 'Extensión de VS Code para guardar y reutilizar snippets.',
    description: 'Extensión para VS Code que permite guardar, organizar e insertar fragmentos de código reutilizables.',
    technologies: ['TypeScript', 'VS Code API', 'Webpack'],
    github: 'https://github.com/abraham-diaz/devutils-manager',
    link: 'https://marketplace.visualstudio.com/items?itemName=abrahamdiazdev.devutils-manager',
    linkLabel: 'VS Marketplace',
    image: '/images/devutils.svg',
  },
];

export default function Projects() {
  return (
    <div className="px-6 pb-32 md:pb-40">
      <div className="mx-auto max-w-4xl">
        <header className="mb-16 text-center md:mb-24">
          <LitHeading className="text-4xl font-extralight tracking-tight md:text-6xl">
            Proyectos
          </LitHeading>
          <LitHeading as="p" stop={false} reach={5} className="mt-4 text-base font-light tracking-wide md:text-lg">
            Algunos de mis trabajos recientes
          </LitHeading>
        </header>

        <ul>
          {projects.map((project, index) => (
            <ProjectRow key={project.title} project={project} index={index} />
          ))}
        </ul>
      </div>
    </div>
  );
}
