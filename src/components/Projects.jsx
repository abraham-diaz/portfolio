import LitHeading from './LitHeading';
import ProjectRow from './ProjectRow';

const projects = [
  {
    title: 'Semanta',
    tagline: 'Motor semántico embebido para SQLite, escrito en Rust.',
    description: 'Extensión nativa de SQLite en Rust que construye un grafo de conocimiento persistente sobre búsqueda vectorial. HNSW propone candidatos, un LLM externo confirma si existe una relación real entre dos fragmentos y Semanta la guarda; la búsqueda amplía los vecinos más cercanos a través de ese grafo. Todo se usa desde SQL.',
    technologies: ['Rust', 'SQLite', 'HNSW', 'LLM'],
    github: 'https://github.com/abraham-diaz/semanta',
    image: '/images/semanta.svg',
  },
  {
    title: 'Cadence IA',
    tagline: 'Asistente de entrenamiento que lee tu ritmo cardíaco.',
    description: 'Lee los entrenamientos exportados de Fitbit (TCX), detecta series y descansos a partir de la curva de pulso, mide la recuperación y compara cada sesión con las anteriores. Gemini redacta una valoración y ayuda a diseñar planes de entrenamiento. PWA en React con API en FastAPI, autoalojada en una Raspberry Pi.',
    technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'SQLite', 'Gemini', 'Docker'],
    github: 'https://github.com/abraham-diaz/cadence-ia',
    image: '/images/cadence.png',
  },
  {
    title: 'Lumen',
    tagline: 'RAG local para preguntar a tus repositorios de código.',
    description: 'Indexa repositorios Git troceando el código por funciones y clases con tree-sitter. Combina búsqueda vectorial (pgvector) y de texto completo con Reciprocal Rank Fusion, y responde con un LLM local (Gemma 2 2B) citando los fragmentos exactos. Sin nube ni claves de API.',
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'llama.cpp', 'Docker'],
    github: 'https://github.com/abraham-diaz/Lumen',
    image: '/images/lumen.png',
  },
  {
    title: 'GLaDOS',
    tagline: 'Gestión de conocimiento con RAG y búsqueda vectorial.',
    description: 'Sistema de gestión de conocimiento con RAG y embeddings duales (MiniLM + MPNet). Los conceptos auto-evolucionan según recurrencia temporal usando búsqueda vectorial con pgvector. Arquitectura de microservicios con Express, FastAPI, PostgreSQL 16 + pgvector, y PWA con JWT.',
    technologies: ['TypeScript', 'Express', 'FastAPI', 'PostgreSQL', 'pgvector', 'Docker'],
    github: 'https://github.com/abraham-diaz/GLaDos',
    image: '/images/glados.svg',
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
    title: 'finanz-ai',
    tagline: 'Finanzas personales autoalojadas, pensadas para el móvil.',
    description: 'Registra ingresos y gastos desde el móvil y mantiene al día el saldo de cada cuenta. Panel mensual con resumen y evolución del saldo, gastos por categoría, filtros y gastos recurrentes que genera un cron. Monorepo con pnpm, desplegado con Docker en una Raspberry Pi detrás de Tailscale.',
    technologies: ['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'Docker'],
    github: 'https://github.com/abraham-diaz/finanz-ai',
    image: '/images/finanz.svg',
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
