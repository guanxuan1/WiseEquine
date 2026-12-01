import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

type Group = 'topics' | 'services'

export function useHeaderNavigation(locationKey: string) {
  const nav = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<Group | null>(null)
  const hoverPreview = useRef(false)
  const leaveTimer = useRef<number | undefined>(undefined)
  const switchTimer = useRef<number | undefined>(undefined)

  function stay() {
    window.clearTimeout(leaveTimer.current)
  }

  function cancelSwitch() {
    window.clearTimeout(switchTimer.current)
  }

  function close() {
    stay()
    cancelSwitch()
    hoverPreview.current = false
    setOpen(null)
  }

  function preview(group: Group, event: PointerEvent) {
    if (event.pointerType !== 'mouse' || open === group) return
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
    stay()
    cancelSwitch()
    const show = () => {
      hoverPreview.current = true
      setOpen(group)
    }
    if (open === null) show()
    else switchTimer.current = window.setTimeout(show, 160)
  }

  function leave() {
    if (hoverPreview.current && !nav.current?.querySelector('[data-nav-panel]:focus-within')) {
      // Allow diagonal pointer travel from a trigger to the far side of its panel.
      leaveTimer.current = window.setTimeout(close, 220)
    }
  }

  function toggle(group: Group, expanded: boolean) {
    stay()
    cancelSwitch()
    // Clicking a hover preview keeps it open for exploring its links.
    const keepOpen = expanded || hoverPreview.current
    hoverPreview.current = false
    setOpen(keepOpen ? group : null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && open !== null) {
      event.preventDefault()
      nav.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
      close()
    }
  }

  useEffect(() => {
    close()
    return () => {
      stay()
      cancelSwitch()
    }
  }, [locationKey])

  useEffect(() => {
    if (open === null) return
    const onOutside = (event: Event) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [open])

  return { nav, open, preview, stay, leave, cancelSwitch, toggle, close, onKeyDown }
}
