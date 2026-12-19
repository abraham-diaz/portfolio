import { useEffect, useState } from 'react';

// Para añadir Demo o Contacto basta con una entrada más y una sección con ese id
const LINKS = [
  { id: 'skills', label: 'Tecnologías' },
  { id: 'projects', label: 'Proyectos' },
];

// Navegación fija y casi invisible. No existe durante la portada: aparece al
// terminar de verla y se queda arriba en un ámbar muy tenue, sin barra ni fondo.
// Se enciende al pasar el ratón o con el teclado, y la sección actual queda
// un poco más encendida que el resto. El scroll suave lo pone Lenis (anchors).
export default function Nav() {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(null);

  // Visible cuando la portada ya ha terminado (su parte inferior sube de media pantalla)
  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const update = () => setVisible(hero.getBoundingClientRect().bottom <= window.innerHeight * 0.5);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Sección actual: la que ocupa la línea media de la pantalla
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Secciones"
      className={`fixed inset-x-0 top-0 z-20 flex justify-center pt-5 transition-opacity duration-1000 focus-within:opacity-100 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Fundido del mismo grafito que el fondo: el texto que pasa por debajo no se mezcla con los enlaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20"
        style={{ background: 'linear-gradient(#111113 25%, rgba(17,17,19,0))' }}
      />
      <ul className="relative flex gap-7 text-[11px] font-medium uppercase tracking-[0.25em] md:gap-10 md:text-xs">
        {LINKS.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              className="nav-link rounded px-1 py-2 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb560]"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
