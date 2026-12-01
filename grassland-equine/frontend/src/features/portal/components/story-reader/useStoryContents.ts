import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { PortalStory } from '../../content/stories'

export function useStoryContents(story: PortalStory) {
  const [current, setCurrent] = useState(story.sections[0].id)
  const [expanded, setExpanded] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sections = story.sections.map(section => document.getElementById(section.id))
    let frame: number | null = null
    function update() {
      frame = null
      const readingLine = Math.max(72, window.innerHeight * .22)
      let active = story.sections[0].id
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= readingLine) active = section.id
      }
      setCurrent(active)
    }
    function queueUpdate() {
      if (frame === null) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', queueUpdate, { passive: true })
    window.addEventListener('resize', queueUpdate)
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queueUpdate)
      window.removeEventListener('resize', queueUpdate)
    }
  }, [story])

  const currentTitle = story.sections.find(section => section.id === current)?.title

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && expanded) {
      setExpanded(false)
      opener.current?.focus()
    }
  }

  return {
    current, currentTitle, expanded, opener, onKeyDown,
    setExpanded,
    close: () => setExpanded(false),
  }
}
