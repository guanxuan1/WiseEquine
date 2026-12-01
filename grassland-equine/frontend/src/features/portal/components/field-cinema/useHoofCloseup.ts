import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

export function useHoofCloseup() {
  const frame = useRef<HTMLElement>(null)
  const [enlarged, setEnlarged] = useState(false)

  function setPoint(x: number, y: number) {
    frame.current?.style.setProperty('--lens-x', Math.min(100, Math.max(0, x)) + '%')
    frame.current?.style.setProperty('--lens-y', Math.min(100, Math.max(0, y)) + '%')
  }

  function onPointer(event: PointerEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    setPoint(100 * (event.clientX - box.left) / box.width, 100 * (event.clientY - box.top) / box.height)
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!frame.current || !event.key.startsWith('Arrow')) return
    const style = getComputedStyle(frame.current)
    const x = parseFloat(style.getPropertyValue('--lens-x'))
    const y = parseFloat(style.getPropertyValue('--lens-y'))
    switch (event.key) {
      case 'ArrowLeft': setPoint(x - 7, y); break
      case 'ArrowRight': setPoint(x + 7, y); break
      case 'ArrowUp': setPoint(x, y - 7); break
      case 'ArrowDown': setPoint(x, y + 7); break
      default: return
    }
    event.preventDefault()
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'touch') onPointer(event)
  }

  return { frame, enlarged, onPointer, onPointerMove, onKeyDown, setEnlarged }
}
