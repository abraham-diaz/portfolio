# Brief de diseño — Portfolio personal de Abraham Díaz

*Documento vivo · versión inicial basada en las decisiones de la conversación*

## Idea central

**Todo existe. La luz lo descubre.** El portfolio representa un espacio oscuro donde el contenido —nombre, textos e imágenes— ya está presente, aunque latente. Un hilo de luz ámbar recorre ese espacio y revela lo que encuentra. La experiencia invita a descubrir el trabajo siguiendo su recorrido.

## Dirección artística e identidad visual

- **Atmósfera:** minimalista, cinematográfica e industrial; con sensación de espacio, profundidad y superficies apenas perceptibles.
- **Fondo:** grafito muy oscuro, con textura sutil si ayuda a dar profundidad.
- **Luz:** ámbar cálido, contenido y orgánico; evita el aspecto de neón o de efecto decorativo.
- **Tipografía:** Manrope, ligera y elegante, cuidando especialmente la legibilidad y el contraste.
- **Principio rector:** cada efecto debe dar protagonismo al hilo, mantener la lectura clara y contribuir a la idea de descubrir contenido mediante la luz.

## El hilo y su comportamiento

El hilo es la fuente de luz. Su **cabeza** es el punto más brillante y revela el contenido cercano; su **cola** pierde intensidad a medida que se aleja. Lo que queda atrás vuelve gradualmente a la oscuridad.

Las letras no emiten luz propia: el paso del hilo las carga de luz temporalmente. Se iluminan cuando las alcanza y se apagan poco después, cuando la energía se aleja. El contenido no aparece de golpe ni se limita necesariamente a un pequeño círculo de linterna: la luz debe sentirse integrada en el espacio y hacer legible lo que toca.

## Apertura y descubrimiento

1. **Oscuridad:** aparece el fondo grafito, con textura apenas visible y sin elementos que compitan por la atención.
2. **Aparece el hilo:** se dibuja progresivamente y deja ver su halo cálido.
3. **Invitación a bajar:** el recorrido hace un gesto descendente que sugiere que hay más contenido, sin depender de una flecha convencional.
4. **Primer indicio del nombre:** al terminar la animación inicial queda visible una parte de «Abraham Díaz», suficiente para despertar curiosidad.
5. **Revelación con scroll:** al desplazarse, el usuario hace avanzar la luz y revela las letras del nombre. La misma lógica puede guiar el recorrido posterior por la página.

El movimiento del usuario debe sentirse conectado con el avance y retroceso de la luz: al alejarse el hilo, lo revelado pierde iluminación.

## UX y accesibilidad

La atmósfera nunca debe impedir orientarse ni leer. Mantener una versión de texto legible aunque la animación no se ejecute; ofrecer controles y enlaces reconocibles; respetar la preferencia de movimiento reducido; y asegurar contraste suficiente en los estados iluminado y tenue. La interacción no debe depender exclusivamente del scroll, del color o de la animación. Estos puntos son requisitos de diseño para concretar y validar.

## Contenido y proyectos

Presentar cada proyecto con claridad y contexto: qué es, cuál fue la contribución de Abraham y qué resultado o aprendizaje merece atención. El hilo puede revelar imágenes, títulos y descripciones, pero no debe esconder información esencial ni ralentizar el acceso a ella. Priorizar una selección cuidada y una jerarquía sencilla; la luz acompaña el contenido, no lo sustituye.

## Implementación — ideas tentativas

Aún no son decisiones técnicas. Se podría dibujar el recorrido con SVG o Canvas y vincular su progreso a la animación inicial y al scroll. El texto podría conservar una capa accesible normal y usar una máscara o gradiente animado para simular la carga de luz. Conviene probar rendimiento, adaptación a móvil, control por teclado y comportamiento con movimiento reducido antes de elegir el enfoque.

## Preguntas abiertas y siguientes pasos

- ¿Cuál es el trazado exacto del hilo en la portada y dónde termina su primera animación?
- ¿Qué fragmento del nombre se revela al inicio y cuánto dura la luz sobre cada letra?
- ¿El hilo continúa como guía en todo el portfolio o se reserva para la portada y los momentos clave?
- ¿Qué proyectos, textos e imágenes forman la selección inicial?
- ¿Qué nivel de textura industrial aporta profundidad sin distraer?
- Prototipar la secuencia de apertura y el primer tramo de scroll; revisar legibilidad, móvil y accesibilidad antes de fijar la implementación.
