import { useLayoutEffect } from 'react';
import Lenis from 'lenis';

/** Scroll suave de toda la página con Lenis, mientras el componente esté montado. */
export function useLenis() {
  // useLayoutEffect: su bucle se registra antes que el del haz (useEffect), así en
  // cada frame Lenis mueve primero el scroll y el haz lo lee ya actualizado; si
  // no, el haz va un frame por detrás del contenido y da tirones al hacer scroll
  useLayoutEffect(() => {
    const lenis = new Lenis({
      // Interpolación continua: cada golpe de rueda se suma al movimiento que ya
      // había en vez de arrancar una animación nueva con su acelerón inicial
      lerp: 0.075,
      syncTouch: false,    // scroll nativo en móvil
      touchMultiplier: 2,
      wheelMultiplier: 1,
      infinite: false,
      // Los enlaces #seccion (navegación) bajan con el mismo scroll suave;
      // con movimiento reducido saltan directamente
      // (el margen bajo la navegación fija lo pone scroll-mt en cada sección)
      anchors: { immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches },
    });

    // Añadir clase al HTML para estilos específicos de Lenis
    document.documentElement.classList.add('lenis');

    // RequestAnimationFrame loop para Lenis
    let frame;
    function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }

    frame = requestAnimationFrame(raf);

    // Cleanup
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      document.documentElement.classList.remove('lenis');
    };
  }, []);
}
