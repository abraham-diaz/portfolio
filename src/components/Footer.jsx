import LitHeading from './LitHeading';

// Final del recorrido: el haz termina aquí y se queda encendido sobre el nombre
export default function Footer() {
  return (
    <footer className="relative px-6 pb-16 pt-8">
      <div className="flex flex-col items-center gap-2 text-center text-sm">
        <LitHeading as="p" className="text-lg font-light tracking-wide">
          Abraham Díaz Ahijón
        </LitHeading>
        <p data-light className="lit font-light">
          Full Stack Developer Jr. · JavaScript · TypeScript · Python · Node.js
        </p>
        <p data-light className="lit-muted mt-2 font-light">
          © {new Date().getFullYear()} · Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
