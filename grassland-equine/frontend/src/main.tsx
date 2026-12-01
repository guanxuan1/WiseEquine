import { createRoot } from 'react-dom/client'
import { preload } from 'react-dom'
import App from './App'
import { media } from './features/portal/content/home'
import { startMonitoring } from './observability/monitoring'
import './styles/tokens.css'
import './styles/global.css'

if (window.location.pathname === '/') {
  preload(media.hero, { as: 'image', fetchPriority: 'high' })
}
const container = document.getElementById('root')
if (container) {
  const monitoring = startMonitoring(import.meta.env.VITE_SENTRY_DSN)
  createRoot(container, monitoring?.rootOptions).render(<App onRouteError={monitoring?.onRouteError} />)
}
