import LitHeading from './LitHeading';
import { ReactIcon, ViteIcon, TailwindIcon, JavaScriptIcon, NodeIcon, TypeScriptIcon, ExpressIcon, PrismaIcon, PythonIcon, MySQLIcon, DockerIcon, GitIcon, PostgreSQLIcon } from './TechIcons';

const skills = [
  { name: 'JavaScript', icon: JavaScriptIcon, category: 'Lenguajes' },
  { name: 'TypeScript', icon: TypeScriptIcon, category: 'Lenguajes' },
  { name: 'Python',     icon: PythonIcon,     category: 'Lenguajes' },
  { name: 'React',      icon: ReactIcon,      category: 'Frontend' },
  { name: 'Tailwind',   icon: TailwindIcon,   category: 'Frontend' },
  { name: 'Node.js',    icon: NodeIcon,       category: 'Backend' },
  { name: 'Express',    icon: ExpressIcon,    category: 'Backend' },
  { name: 'Prisma',     icon: PrismaIcon,     category: 'Backend' },
  { name: 'PostgreSQL', icon: PostgreSQLIcon, category: 'Base de datos' },
  { name: 'MySQL',      icon: MySQLIcon,      category: 'Base de datos' },
  { name: 'Vite',       icon: ViteIcon,       category: 'Herramientas' },
  { name: 'Docker',     icon: DockerIcon,     category: 'Herramientas' },
  { name: 'Git',        icon: GitIcon,        category: 'Herramientas' },
];

const categoryOrder = ['Lenguajes', 'Frontend', 'Backend', 'Base de datos', 'Herramientas'];

const skillsByCategory = categoryOrder.map((cat) => ({
  label: cat,
  skills: skills.filter((s) => s.category === cat),
}));

// data-beam-stop: el haz cruza este elemento de lado a lado (LitHeading ya lo lleva).
// data-light: el elemento se ilumina cuando el haz pasa cerca.
export default function TechSkills() {
  return (
    <div className="px-6 pb-32 pt-12 md:pb-40 md:pt-16">
      <div className="mx-auto max-w-5xl">
        <header className="mb-16 text-center md:mb-20">
          <LitHeading className="text-4xl font-extralight tracking-tight md:text-6xl">
            Tecnologías
          </LitHeading>
          <LitHeading as="p" stop={false} reach={5} className="mt-4 text-base font-light tracking-wide md:text-lg">
            Herramientas con las que trabajo
          </LitHeading>
        </header>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
          {skillsByCategory.map((group) => (
            <div key={group.label} data-beam-stop>
              <h3 data-light className="lit-muted mb-4 text-xs font-medium uppercase tracking-[0.25em]">
                {group.label}
              </h3>
              <ul className="flex flex-col gap-3">
                {group.skills.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <li key={skill.name} data-light className="lit flex items-center gap-3 text-sm font-light md:text-base">
                      <Icon size={22} className="shrink-0" />
                      {skill.name}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
