import { useLayoutEffect, useRef } from 'react';
import Lenis from 'lenis';

/**
 * Hook para inicializar y manejar el lifecycle de Lenis smooth scroll
 * @returns {Lenis | null} Instancia de Lenis o null si no está inicializado
 */
export function useLenis() {
  const lenisRef = useRef(null);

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

    lenisRef.current = lenis;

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
      lenisRef.current = null;
    };
  }, []);

  return lenisRef.current;
}
