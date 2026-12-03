import { useLayoutEffect, useRef, useState } from 'react'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/**
 * 草原影像手记：照片带随页面滚动横向推进。
 *
 * 行程长度由照片带的实际宽度算出（窗口宽 + 行程），滚动时把带子平移到尽头。
 * 桌面用原生滚动时间线，浏览器不支持时改由滚动事件逐帧写入位移。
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
    // 原生滚动时间线可用时交给 CSS 驱动，减少逐帧脚本。
    const native = CSS.supports('animation-timeline', 'view()')
      && CSS.supports('animation-range', 'contain 0% contain 100%')
    let frame = 0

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
      if (!native) paint()
    }

    /** 逐帧把滚动进度换算成带子的横向位移。 */
    function paint() {
      frame = 0
      if (!mode.matches || native) return
      const box = root.getBoundingClientRect()
      const height = window.innerHeight
      const span = Math.max(1, box.height - height)
      const progress = clamp(-box.top / span)
      rail.style.setProperty('--sf-gallery-shift', `${(-progress * travel()).toFixed(2)}px`)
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
