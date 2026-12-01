import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { scrollYForShot, usePinnedSequenceLayout, useScrollSequence } from '../../hooks/useScrollSequence'
import { generationOf, horseAt } from './pedigree-layout'

const timing = { enterVh: 52, exitVh: 52 }

function belongsToPath(position: number, selected: number) {
  const distance = generationOf(selected) - generationOf(position)
  return distance >= 0 && Math.floor(selected / 2 ** distance) === position
}

export function usePedigreeExplorer() {
  const { trackRef, active } = useScrollSequence(3, timing)
  const pinned = usePinnedSequenceLayout()
  const [readingDepth, setReadingDepth] = useState(1)
  const [chosen, setChosen] = useState(1)
  const nodeRefs = useRef(new Map<number, HTMLButtonElement>())
  const pendingFocus = useRef<number | null>(null)
  const depth = pinned ? active + 1 : readingDepth
  // When scrolling back, keep the same line of descent in the generation that's still visible.
  const selected = Math.floor(chosen / 2 ** Math.max(0, generationOf(chosen) - depth))
  const horse = horseAt(selected)
  const child = selected === 1 ? undefined : horseAt(Math.floor(selected / 2))
  const selectedDepth = generationOf(selected)

  function highlightsBranch(position: number) {
    return belongsToPath(position, selected) || Math.floor(position / 2) === selected
  }

  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (target === null) return
    if (window.matchMedia('(max-width: 48rem)').matches && depth !== Math.max(1, generationOf(target))) return
    const node = nodeRefs.current.get(target)
    const branchTitle = trackRef.current?.querySelector<HTMLButtonElement>(`[data-descendant="${target}"]`)
    const control = node?.offsetWidth ? node : branchTitle
    if (control?.offsetWidth) {
      control.focus({ preventScroll: true })
      pendingFocus.current = null
    }
  }, [depth, chosen, trackRef])

  function showGeneration(next: number) {
    if (!pinned) {
      setReadingDepth(next)
      return
    }
    const track = trackRef.current
    if (!track || next === depth) return
    window.scrollTo({ top: scrollYForShot(track, next - 1, 3, timing), behavior: 'instant' })
  }

  function pick(position: number, focus = false) {
    pendingFocus.current = focus ? position : null
    setChosen(position)
    const next = generationOf(position)
    if (next > depth) showGeneration(next)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, position: number) {
    const layer = generationOf(position)
    const start = 2 ** layer
    let next = position
    switch (event.key) {
      case 'ArrowRight': if (layer < 3) next *= 2; break
      case 'ArrowLeft': next = Math.max(1, Math.floor(position / 2)); break
      case 'ArrowUp': next = Math.max(start, position - 1); break
      case 'ArrowDown': next = Math.min(start * 2 - 1, position + 1); break
      default: return
    }
    if (next === position) return
    event.preventDefault()
    if (layer !== generationOf(next) && window.matchMedia('(max-width: 48rem)').matches) {
      showGeneration(Math.max(1, generationOf(next)))
    }
    pick(next, true)
  }

  function registerNode(position: number, element: HTMLButtonElement | null) {
    if (element) nodeRefs.current.set(position, element)
    else nodeRefs.current.delete(position)
  }

  function traceParents() {
    showGeneration(selectedDepth + 1)
    pick(selected * 2, true)
  }

  function selectGeneration(value: string) {
    showGeneration(Number(value))
  }

  return {
    trackRef, depth, selected, horse, child, selectedDepth,
    highlightsBranch, selectGeneration, pick, navigate, registerNode, traceParents,
  }
}
