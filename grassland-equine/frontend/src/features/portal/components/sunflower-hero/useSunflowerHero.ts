import { useCallback, useEffect, useRef, useState } from 'react'

export interface SunflowerHeroState {
  /** 当前幕的下标。 */
  index: number
  /** 自动轮播是否运行。访客点选后为 false。 */
  playing: boolean
  /** 访客点选标签。 */
  select: (next: number) => void
  /** 访客按左右箭头翻幕。 */
  step: (delta: number) => void
  /** 区块进入视口时开始计时。 */
  setVisible: (next: boolean) => void
}

const SLIDE_MS = 7000

// 轮播计时器与访客操作分开：访客一旦点选或翻幕，自动推进即停止。
export function useSunflowerHero(count: number, reduced: boolean): SunflowerHeroState {
  const [index, setIndex] = useState(0)
  const [visible, setVisibleState] = useState(false)
  const [touched, setTouched] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const advance = useCallback((next: number) => {
    setIndex(((next % count) + count) % count)
  }, [count])

  const select = useCallback((next: number) => {
    setTouched(true)
    advance(next)
  }, [advance])

  const step = useCallback((delta: number) => {
    setTouched(true)
    setIndex(current => ((current + delta) % count + count) % count)
  }, [count])

  // 可见且未被访客接管时，按幕推进。
  useEffect(() => {
    if (!visible || touched || reduced || count < 2) return
    timer.current = window.setTimeout(() => {
      advance(index + 1)
    }, SLIDE_MS)
    return () => {
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current)
        timer.current = undefined
      }
    }
  }, [advance, count, index, reduced, touched, visible])

  const setVisible = useCallback((next: boolean) => {
    setVisibleState(next)
  }, [])

  useEffect(() => () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current)
  }, [])

  return { index, playing: visible && !touched && !reduced, select, step, setVisible }
}
