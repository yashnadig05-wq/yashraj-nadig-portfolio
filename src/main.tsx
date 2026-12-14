import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource-variable/manrope'
import './styles.css'
import App from './App'
import { world } from './state/store'

// Expose world state for debugging / automated visual checks.
if (import.meta.env.DEV || location.search.includes('debug')) {
  ;(window as unknown as { __world: typeof world }).__world = world
  if (location.search.includes('snap')) world.snap = true
}

createRoot(document.getElementById('root')!).render(
  <App />,
)
