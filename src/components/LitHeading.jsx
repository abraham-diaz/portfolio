// Título que el haz enciende letra a letra, igual que el nombre de la portada.
// El texto completo queda para lectores de pantalla; las letras sueltas son
// solo visuales. Sin animación (o sin JavaScript) se ve entero con lit-title.
// `stop`: sin cursor, la luz viene a recorrerlo letra a letra por su cuenta.
// `reach`: multiplica el alcance de la luz sobre sus letras; un subtítulo lo usa
// para encenderse cuando la luz pasa por el título de encima.
export default function LitHeading({ as = 'h2', children, className = '', stop = true, reach }) {
  const Tag = as;
  const words = String(children).split(' ');

  return (
    <Tag
      data-beam-stop={stop ? '' : undefined}
      data-lit-letters
      data-reach={reach}
      className={`lit-title ${className}`}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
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
    </Tag>
  );
}
