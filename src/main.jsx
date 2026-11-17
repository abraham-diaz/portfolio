import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// La portada coloca el scroll por su cuenta al cargar; si el navegador restaurase
// la posición anterior, la intro del haz se saltaría en cada recarga.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
