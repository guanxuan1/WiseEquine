import { useLayoutEffect, useRef, useState } from 'react'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/**
 * 照片带随页面滚动横向推进的阻尼时间常数（秒）。
 * 滚动停手后带子还会继续走完剩下的一小段，不会立刻钉死。
 */
const DAMP_TAU = .22
/** 与目标的差小于这个值就认为已经到位。 */
const SETTLED = .0004

/**
 * 草原影像手记：照片带随页面滚动横向推进。
 *
 * 行程长度由照片带的实际宽度算出（窗口宽 + 行程），滚动时把带子平移到尽头。
 * 带子不直接贴着滚动位置，而是每帧朝目标靠拢一小步：
 * 手停之后它还会继续走完余下的那一小段，读起来更像一段惯性。
 * 窄屏与减动效下不横向平移，照片带改成两列网格按顺序排下来。
 *
 * 宣言大字的擦除动效在标题滚进视口时才播放，读到这里字才一行行擦出来。
 */
export function useSunflowerGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [revealed, setRevealed] = useState(false)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return
    // 闭包里再取一次，保证后面的回调里类型仍被收窄。
    const root = section
    const rail = track
    const mode = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    // 带子的当前位置与目标位置，阻尼在两者之间推进。
    let shift = 0
    let target = 0
    let last = 0

    /** 照片带实际要走的距离：带子宽减去窗口宽。 */
    function travel() {
      const viewport = windowRef.current
      if (!viewport) return 0
      return Math.max(0, rail.scrollWidth - viewport.clientWidth)
    }

    function layout() {
      if (!mode.matches) {
        root.style.removeProperty('--sf-gallery-travel')
        rail.style.removeProperty('--sf-gallery-shift')
        return
      }
      const distance = travel()
      // 行程高度 = 一屏 + 带子要走的那段距离，滚动到底刚好把带子走完。
      root.style.setProperty('--sf-gallery-travel', `${distance.toFixed(1)}px`)
      root.style.height = `${(window.innerHeight + distance).toFixed(1)}px`
      paint(performance.now())
    }

    /**
     * 逐帧把带子推向目标位置。
     *
     * 带子不直接贴在滚动位置上，而是每帧朝目标靠拢一小步，
     * 手停之后它还会继续走完余下的那一小段，不会立刻钉死。
     */
    function paint(now: number) {
      frame = 0
      if (!mode.matches) return
      const box = root.getBoundingClientRect()
      const height = window.innerHeight
      const span = Math.max(1, box.height - height)
      target = clamp(-box.top / span)
      const gap = target - shift
      if (Math.abs(gap) > SETTLED) {
        // 按真实时间衰减，不受帧率影响。
        const elapsed = last ? Math.min(.1, (now - last) / 1000) : 1 / 60
        last = now
        shift += gap * (1 - Math.exp(-elapsed / DAMP_TAU))
      } else {
        shift = target
        last = now
      }
      rail.style.setProperty('--sf-gallery-shift', `${(-shift * travel()).toFixed(2)}px`)
      // 还没跟上目标就再走一帧。
      if (Math.abs(target - shift) > SETTLED) schedule()
    }

    function schedule() {
      if (!frame && mode.matches) frame = requestAnimationFrame(paint)
    }

    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(root)
    observer.observe(rail)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', layout)
    document.fonts?.ready.then(layout)
    mode.addEventListener('change', layout)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', layout)
      mode.removeEventListener('change', layout)
    }
  }, [])

  // 标题滚进视口才播放擦字动效：先前它是随页面加载就播完的，
  // 访客往下读到这一节时字早已擦完，动效也就看不见了。
  useLayoutEffect(() => {
    const title = titleRef.current
    if (!title) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) {
        setRevealed(true)
        observer.disconnect()
      }
    }, { threshold: 0.35 })
    observer.observe(title)
    return () => observer.disconnect()
  }, [])

  return { sectionRef, trackRef, windowRef, titleRef, revealed }
}
