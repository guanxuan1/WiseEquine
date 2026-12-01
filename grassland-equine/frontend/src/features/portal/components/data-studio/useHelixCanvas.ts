import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
function project(fraction: number, phase: number) {
  const angle = fraction * TAU * 1.82 + phase
  return {
    x: 68 + fraction * 437 + Math.sin(angle) * 33,
    y: 246 - fraction * 167 + Math.sin(angle) * 62 + Math.cos(angle) * 11,
    depth: (Math.cos(angle) + 1) / 2,
  }
}

// A schematic double helix. The camera follows chapter travel; no nucleotide or specimen data is drawn.
function drawHelix(canvas: HTMLCanvasElement, progress: number) {
  const ink = canvas.getContext('2d')
  if (!ink) return
  ink.clearRect(0, 0, canvas.width, canvas.height)
  const scale = Math.min(canvas.width / 580, canvas.height / 325)
  ink.save()
  ink.translate((canvas.width - 580 * scale) / 2, (canvas.height - 325 * scale) / 2)
  ink.scale(scale, scale)
  const phase = -.55 + progress * TAU * .77
  ink.lineCap = 'round'
  for (let index = 0; index < 43; index++) {
    const fraction = index / 42
    const a = project(fraction, phase), b = project(fraction, phase + Math.PI)
    ink.beginPath()
    ink.moveTo(a.x, a.y)
    ink.lineTo(b.x, b.y)
    ink.lineWidth = 1.9
    ink.strokeStyle = 'rgba(198,218,163,.52)'
    ink.stroke()
    for (const point of [a, b]) {
      ink.beginPath()
      ink.arc(point.x, point.y, 1.65 + point.depth * 2.5, 0, TAU)
      ink.fillStyle = 'rgba(228,241,176,' + (.4 + point.depth * .57) + ')'
      ink.fill()
    }
  }
  for (const offset of [0, Math.PI]) {
    let previous = project(0, phase + offset)
    for (let index = 1; index <= 140; index++) {
      const point = project(index / 140, phase + offset)
      ink.beginPath()
      ink.moveTo(previous.x, previous.y)
      ink.lineTo(point.x, point.y)
      ink.lineWidth = 1.1 + point.depth * 2.2
      ink.strokeStyle = 'rgba(211,237,161,' + (.4 + point.depth * .54) + ')'
      ink.stroke()
      previous = point
    }
  }
  ink.restore()
}

export function useHelixCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const chapter = canvas?.closest<HTMLElement>('.data-studio')
    if (!canvas || !chapter) return
    const motion = matchMedia('screen and (prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)')
    let last = -1
    function paint() {
      if (!canvas || !chapter) return
      const travel = Number(chapter.style.getPropertyValue('--progress'))
      const progress = motion.matches ? Math.max(0, Math.min(1, travel / .215)) : .48
      if (progress === last) return
      last = progress
      drawHelix(canvas, progress)
    }
    function resize() {
      if (!canvas) return
      const resolution = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * resolution))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * resolution))
      last = -1
      paint()
    }
    const scrollPosition = new MutationObserver(paint)
    scrollPosition.observe(chapter, { attributes: true, attributeFilter: ['style'] })
    const size = new ResizeObserver(resize)
    size.observe(canvas)
    motion.addEventListener('change', paint)
    resize()
    return () => {
      scrollPosition.disconnect()
      size.disconnect()
      motion.removeEventListener('change', paint)
    }
  }, [])
  return ref
}
