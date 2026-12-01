import { useRef, useSyncExternalStore, type KeyboardEvent } from 'react'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import { frames } from './sunflower-archive.data'

const overlap = { enterVh: 52, exitVh: 52 }
const motionQuery = 'screen and (prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)'
const isPinned = () => window.matchMedia(motionQuery).matches
function subscribeLayout(callback: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

/** An ordinary document anchor at the middle of the shot's usable motion interval. */
export function anchorPosition(index: number) {
  const center = (index + .5) / frames.length
  const viewportOffset = overlap.enterVh - center * (100 + overlap.enterVh + overlap.exitVh)
  return 'calc(' + center * 100 + '% + ' + viewportOffset + 'dvh)'
}

export function useSunflowerArchive() {
  const { trackRef, active } = useScrollSequence(frames.length, overlap)
  const pinned = useSyncExternalStore(subscribeLayout, isPinned, () => false)
  const photos = useRef<Array<HTMLElement | null>>([])

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const last = frames.length - 1
    let current = active
    if (!pinned) {
      const next = photos.current.findIndex(photo => photo && photo.getBoundingClientRect().bottom > window.innerHeight / 2)
      current = next < 0 ? last : next
    }
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = current + 1; break
      case 'ArrowLeft':
      case 'ArrowUp': next = current - 1; break
      case 'Home': next = 0; break
      case 'End': next = last; break
      default: return
    }
    if (next < 0 || next > last) return
    event.preventDefault()
    document.getElementById(frames[next].id)?.scrollIntoView({ block: pinned ? 'start' : 'center', behavior: 'instant' })
  }

  function registerPhoto(index: number, element: HTMLElement | null) {
    photos.current[index] = element
  }

  return { trackRef, active, pinned, navigate, registerPhoto }
}
