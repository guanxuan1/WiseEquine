import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

interface ChapterTiming { enterVh?: number; exitVh?: number }
const motionQuery = '(prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)'
const usesPinnedLayout = () => window.matchMedia(motionQuery).matches

function subscribeToLayout(listener: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

export function usePinnedSequenceLayout() {
  return useSyncExternalStore(subscribeToLayout, usesPinnedLayout, () => false)
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))

function chapterTravel(box: DOMRect, enterVh: number, exitVh: number) {
  const viewport = window.innerHeight
  const total = Math.max(1, box.height - viewport)
  const enter = viewport * enterVh / 100
  const exit = viewport * exitVh / 100
  return { enter, exit, content: Math.max(1, total - enter - exit) }
}

export function scrollYForShot(track: HTMLElement, index: number, count: number, { enterVh = 0, exitVh = 0 }: ChapterTiming = {}) {
  const box = track.getBoundingClientRect()
  const { enter, content } = chapterTravel(box, enterVh, exitVh)
  return window.scrollY + box.top + enter + content * (index + .5) / count
}

/** Map travel through a sticky section to a CSS progress value and a discrete shot. */
export function useScrollSequence(count: number, { enterVh = 0, exitVh = 0 }: ChapterTiming = {}) {
  const trackRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const mode = matchMedia(motionQuery)
    let frame = 0
    let near = true
    let previousProgress = ''
    let previousShot = -1

    function measure() {
      frame = 0
      if (!track) return
      const box = track.getBoundingClientRect()
      const { enter, exit, content } = chapterTravel(box, mode.matches ? enterVh : 0, mode.matches ? exitVh : 0)
      const progress = clamp((-box.top - enter) / content)
      if (enter) {
        // A fragment target can land a fraction of a CSS pixel before its scroll margin.
        const arrival = enter + box.top <= 1 ? 1 : clamp(-box.top / enter)
        track.style.setProperty('--arrival', arrival.toFixed(5))
        track.dataset.entered = String(arrival >= 1)
      }
      if (exit) {
        const beyondContent = -box.top - enter - content
        const departure = beyondContent <= 1 ? 0 : clamp(beyondContent / exit)
        track.style.setProperty('--departure', departure.toFixed(5))
        track.dataset.departing = String(departure > 0)
      }
      const value = progress.toFixed(5)
      if (value !== previousProgress) {
        track.style.setProperty('--progress', value)
        previousProgress = value
      }
      const shot = Math.min(count - 1, Math.floor(progress * count))
      if (shot !== previousShot) {
        setActive(shot)
        previousShot = shot
      }
    }
    function schedule() {
      if (!frame && near) frame = requestAnimationFrame(measure)
    }
    function revealFocused(event: FocusEvent) {
      if (!track || !mode.matches || !(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return
      const box = track.getBoundingClientRect()
      const { enter, content, exit } = chapterTravel(box, enterVh, exitVh)
      if (enter && -box.top < enter) window.scrollBy({ top: box.top + enter + 1, behavior: 'instant' })
      else if (exit && -box.top > enter + content) window.scrollBy({ top: box.top + enter + content - 1, behavior: 'instant' })
    }
    const visibility = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      measure()
    }, { rootMargin: '40% 0px' })
    const resize = new ResizeObserver(schedule)
    measure()
    visibility.observe(track)
    resize.observe(track)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    mode.addEventListener('change', schedule)
    if (enterVh || exitVh) track.addEventListener('focusin', revealFocused)
    return () => {
      visibility.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      mode.removeEventListener('change', schedule)
      track.removeEventListener('focusin', revealFocused)
    }
  }, [count, enterVh, exitVh])

  return { trackRef, active }
}
