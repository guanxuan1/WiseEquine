import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'

interface AutoPlayOptions {
  onTrigger: () => void
  idleMs?: number
  enabled?: boolean
}

export function useAutoPlay({ onTrigger, idleMs = 30000, enabled = true }: AutoPlayOptions) {
  const autoPlay = useAppStore((s) => s.autoPlay)
  const staticMode = useAppStore((s) => s.staticMode)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!enabled || !autoPlay || staticMode) return
    timerRef.current = setTimeout(onTrigger, idleMs)
  }, [onTrigger, idleMs, enabled, autoPlay, staticMode])

  useEffect(() => {
    resetTimer()
    const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll']
    const handler = () => resetTimer()
    events.forEach((e) => window.addEventListener(e, handler))
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      events.forEach((e) => window.removeEventListener(e, handler))
    }
  }, [resetTimer])

  return { resetTimer }
}
