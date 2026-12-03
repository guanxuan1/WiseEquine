import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@/index.css'
import { CommandPage } from '@/pages/CommandPage'

window.addEventListener('pagehide', () => {
  document.getElementById('root')?.replaceChildren()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="h-full">
        <CommandPage />
      </div>
    </BrowserRouter>
  </StrictMode>,
)
