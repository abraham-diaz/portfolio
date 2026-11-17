import LightHero from './components/LightHero.jsx';
import TechSkills from './components/TechSkills.jsx';
import Projects from './components/Projects.jsx';
import Footer from './components/Footer.jsx';

import { useLenis } from './hooks/useLenis';
import { LenisContext } from './contexts/LenisContext';

// Prototipo de la portada "hilo de luz". El header queda fuera mientras se
// valida la apertura: el brief pide oscuridad sin elementos que compitan.
function App() {
  const lenis = useLenis();

  return (
    <LenisContext.Provider value={lenis}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <LightHero />

        <section id="skills">
          <TechSkills />
        </section>

        <section id="projects">
          <Projects />
        </section>

        <Footer />
      </div>
    </LenisContext.Provider>
  );
}

export default App;
