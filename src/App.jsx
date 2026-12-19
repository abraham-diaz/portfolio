import LightHero from './components/LightHero.jsx';
import Nav from './components/Nav.jsx';
import TechSkills from './components/TechSkills.jsx';
import Projects from './components/Projects.jsx';
import Footer from './components/Footer.jsx';

import { useLenis } from './hooks/useLenis';
import { LenisContext } from './contexts/LenisContext';

// Una sola superficie oscura para toda la página: el haz de luz nace en la
// portada y sigue bajando por el contenido. Las secciones van por encima de
// las capas fijas del haz (relative), sin fondo propio que lo tape.
function App() {
  const lenis = useLenis();

  return (
    <LenisContext.Provider value={lenis}>
      <div className="min-h-screen bg-[#111113] font-sans">
        <LightHero />
        <Nav />

        <main className="relative">
          <section id="skills" className="scroll-mt-24">
            <TechSkills />
          </section>

          <section id="projects" className="scroll-mt-24">
            <Projects />
          </section>
        </main>

        <Footer />
      </div>
    </LenisContext.Provider>
  );
}

export default App;
