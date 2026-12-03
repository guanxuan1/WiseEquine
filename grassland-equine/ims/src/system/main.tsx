import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import '@/index.css'
import { ExhibitionLayout } from '@/layouts/ExhibitionLayout'
import { HallPage } from '@/pages/HallPage'
import { useAppStore } from '@/store/useAppStore'

function SystemApp() {
  const staticMode = useAppStore((s) => s.staticMode)
  return (
    <MotionConfig reducedMotion={staticMode ? 'always' : 'never'}>
      <BrowserRouter>
        <ExhibitionLayout>
          <HallPage />
        </ExhibitionLayout>
      </BrowserRouter>
    </MotionConfig>
  )
}

window.addEventListener('pagehide', () => {
  document.getElementById('root')?.replaceChildren()
})

createRoot(document.getElementById('root')!).render(<SystemApp />)
