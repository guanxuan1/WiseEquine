import { useLayoutEffect, useRef, useState } from 'react'

const within = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => value * value * (3 - 2 * value)

// Each section holds its stage until the next stage has finished revealing.
// Only native document scroll advances the sequence, including when going back.
export function useStoryScroll() {
  const reelRef = useRef<HTMLElement>(null)
  const [onAir, setOnAir] = useState<string | null>(null)

  useLayoutEffect(() => {
    const reel = reelRef.current
    if (!reel) return
    const sections = Array.from(reel.querySelectorAll<HTMLElement>('.story-pass'))
    const stages = sections.map(section => section.querySelector<HTMLElement>('.stage'))
    const mode = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)')
    let frame = 0
    let previousScene: string | null = null

    function render() {
      frame = 0
      if (!mode.matches || !reel) return
      const height = stages[0]?.offsetHeight ?? window.innerHeight
      const positions = sections.map(section => -section.getBoundingClientRect().top / height)
      const incoming = positions.map((position, index) => index === 0 ? 1 : ease(within(position / 0.68)))
      let dominant = sections[0].id
      sections.forEach((section, index) => {
        const arrival = incoming[index]
        const departure = incoming[index + 1] ?? 0
        const visible = arrival > 0 && departure < 1
        if (arrival >= 0.55) dominant = section.id
        section.dataset.visible = String(visible)
        const stage = stages[index]
        if (!visible || !stage) return
        const travel = within((positions[index] + 0.05) / 1.6)
        stage.style.setProperty('--veil', ((1 - arrival) * 100).toFixed(3) + '%')
        stage.style.setProperty('--mix', arrival.toFixed(4))
        stage.style.setProperty('--zoom', (1 + travel * .055).toFixed(4))
        stage.style.setProperty('--drift', (-travel * 1.3).toFixed(3) + '%')
        stage.style.setProperty('--copy-y', ((1 - arrival) * 42 - departure * 32 - travel * 12).toFixed(2) + 'px')
        stage.style.setProperty('--copy-alpha', (within(arrival * 1.6) * (1 - departure * .88)).toFixed(4))
      })
      if (dominant !== previousScene) {
        previousScene = dominant
        setOnAir(dominant)
      }
    }
    function schedule() {
      if (!frame && mode.matches) frame = requestAnimationFrame(render)
    }
    function configure() {
      if (!reel) return
      reel.classList.toggle('is-directed', mode.matches)
      if (mode.matches) render()
      else {
        previousScene = null
        setOnAir(null)
      }
    }
    configure()
    const observer = new ResizeObserver(schedule)
    observer.observe(reel)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('pageshow', schedule)
    mode.addEventListener('change', configure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pageshow', schedule)
      mode.removeEventListener('change', configure)
    }
  }, [])
  return { reelRef, onAir }
}
