import { useEffect, useRef } from 'react'

function entered(node: HTMLElement) {
  const box = node.getBoundingClientRect()
  if (box.height <= 0) return false
  const limit = window.innerHeight * 0.9
  const visible = Math.min(box.bottom, limit) - Math.max(box.top, 0)
  return visible >= Math.min(box.height, limit) * 0.12
}

export function useMarketRise<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      node.classList.add('is-in')
      return
    }
    const reveal = () => {
      if (!entered(node)) return false
      node.classList.add('is-in')
      return true
    }
    if (reveal()) return
    const onScroll = () => { if (reveal()) window.removeEventListener('scroll', onScroll) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return ref
}
