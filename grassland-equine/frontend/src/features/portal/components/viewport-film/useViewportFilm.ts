import { useEffect, useRef, useState } from 'react'

interface NetworkInfo extends EventTarget {
  saveData?: boolean
  effectiveType?: string
}

export function useViewportFilm(src: string | null, onAir: boolean) {
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'still' | 'playing' | 'failed'>('still')
  const [attached, setAttached] = useState(false)
  const unavailable = status === 'failed'

  useEffect(() => {
    const box = frame.current
    const video = player.current
    if (!src || !box || !video || !onAir || unavailable || !('IntersectionObserver' in window)) return
    const path = src
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection
    let visible = false
    let request = 0
    let pending = false

    function sync() {
      if (!video) return
      const constrained = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
      if (!visible || document.hidden || motion.matches || constrained) {
        request++
        pending = false
        video.pause()
        setStatus('still')
        return
      }
      if (pending || !video.paused) return
      if (!video.hasAttribute('src')) {
        video.src = path
        setAttached(true)
      }
      const attempt = ++request
      pending = true
      video.play().catch(() => {
        if (attempt === request) {
          pending = false
          setStatus(video.error ? 'failed' : 'still')
        }
      })
    }
    function playing() {
      pending = false
      if (!video?.paused) setStatus('playing')
    }
    function failed() {
      request++
      setStatus('failed')
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(box)
    video.addEventListener('playing', playing)
    video.addEventListener('error', failed)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    connection?.addEventListener('change', sync)
    return () => {
      request++
      observer.disconnect()
      video.removeEventListener('playing', playing)
      video.removeEventListener('error', failed)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      connection?.removeEventListener('change', sync)
      video.pause()
      setStatus(current => current === 'playing' ? 'still' : current)
    }
  }, [src, onAir, unavailable])

  return { frame, player, status, attached }
}
