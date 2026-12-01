import { createRoot } from 'react-dom/client'
import { preload } from 'react-dom'
import App from './App'
import { media } from './features/portal/content/home'
import './styles/tokens.css'
import './styles/global.css'

if (window.location.pathname === '/') {
  preload(media.hero, { as: 'image', fetchPriority: 'high' })
}
const container = document.getElementById('root')
if (container) createRoot(container).render(<App />)
