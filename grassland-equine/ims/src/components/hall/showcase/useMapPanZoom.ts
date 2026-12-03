import { useCallback, useRef, useState } from 'react'

export interface MapPanZoomState {
  x: number
  y: number
  scale: number
}

const MIN_SCALE = 0.55
const MAX_SCALE = 4.5

export function useMapPanZoom(initial: MapPanZoomState = { x: 0, y: 0, scale: 1 }) {
  const [view, setView] = useState(initial)
  const dragRef = useRef<{ px: number; py: number; vx: number; vy: number } | null>(null)
  const initialRef = useRef(initial)
  initialRef.current = initial

  const resetView = useCallback(() => {
    setView(initialRef.current)
  }, [])

  const onWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const factor = e.deltaY > 0 ? 0.9 : 1.1

    setView((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor))
      const ratio = nextScale / prev.scale
      return {
        scale: nextScale,
        x: mx - (mx - prev.x) * ratio,
        y: my - (my - prev.y) * ratio,
      }
    })
  }, [])

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { px: e.clientX, py: e.clientY, vx: view.x, vy: view.y }
  }, [view.x, view.y])

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    setView((prev) => ({
      ...prev,
      x: drag.vx + (e.clientX - drag.px),
      y: drag.vy + (e.clientY - drag.py),
    }))
  }, [])

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null
    e.currentTarget.releasePointerCapture(e.pointerId)
  }, [])

  const transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`

  return {
    view,
    transform,
    resetView,
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
