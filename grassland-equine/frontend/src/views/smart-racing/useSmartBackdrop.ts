import { useEffect, type RefObject } from 'react'

/**
 * 整页一块底色，跟着滚轮在章节之间混色。
 * 做法对齐 landonorris.com：不是定时渐变，而是下一节靠近阅读线时，
 * 把上一节的颜色按滚动距离混进下一节。减动效也不另加动画，颜色仍停在滚动位置上。
 *
 * 用的是本页自己的夜色、象牙色和羊皮纸，不搬参照站的色值。
 */
type RGB = readonly [number, number, number]

const STOPS: { id: string; rgb: RGB }[] = [
  { id: 'smart-hero', rgb: [17, 22, 15] },
  { id: 'smart-overview', rgb: [246, 245, 233] },
  { id: 'smart-gait', rgb: [233, 231, 217] },
  // 超现场接住跑姿分析的羊皮纸，不再另换一色。
  { id: 'smart-scene', rgb: [233, 231, 217] },
]

function mix(from: RGB, to: RGB, amount: number): RGB {
  return [
    Math.round(from[0] + (to[0] - from[0]) * amount),
    Math.round(from[1] + (to[1] - from[1]) * amount),
    Math.round(from[2] + (to[2] - from[2]) * amount),
  ]
}

function luminance([red, green, blue]: RGB) {
  const channel = (value: number) => {
    const unit = value / 255
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

export function useSmartBackdrop(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const stops = STOPS.flatMap(stop => {
      const el = root.querySelector<HTMLElement>(`#${stop.id}`)
      return el ? [{ ...stop, el }] : []
    })
    if (stops.length === 0) return

    let frame = 0
    const paint = () => {
      frame = 0
      const viewport = window.innerHeight
      const probe = viewport * 0.42
      // 下一节从屏幕下沿走到阅读线的这一段，就是这一次换色的全程。
      const span = viewport - probe
      let index = 0
      for (let i = 0; i < stops.length; i++) {
        if (stops[i].el.getBoundingClientRect().top <= probe) index = i
      }
      const current = stops[index]
      const next = stops[Math.min(index + 1, stops.length - 1)]
      let rgb = current.rgb
      if (next !== current) {
        const distance = next.el.getBoundingClientRect().top - probe
        const amount = 1 - Math.min(1, Math.max(0, distance / span))
        rgb = mix(current.rgb, next.rgb, amount)
      }
      // 在黑白两种字色对比度交叉的位置换字，避免停在中间灰时字色选反。
      const dark = luminance(rgb) < 0.2
      root.style.setProperty('--smart-paper', `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`)
      root.style.setProperty('--smart-text', dark ? 'rgb(246 245 233)' : 'rgb(36 41 29)')
      root.style.setProperty('--smart-muted', dark ? 'var(--smoke)' : 'var(--olive)')
      root.style.setProperty('--smart-line', dark ? 'rgb(246 245 233 / .2)' : 'rgb(36 41 29 / .16)')
      root.style.setProperty('--smart-mark', dark ? 'var(--citron)' : 'var(--olive)')
      root.dataset.tone = dark ? 'dark' : 'light'
    }

    const request = () => {
      if (frame) return
      frame = window.requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [rootRef])
}
