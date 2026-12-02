import { useCallback, useEffect, useRef, useState } from 'react'

const PLAY_MS = 6500

export interface SunflowerContentsState {
  /** 正在自动滚动播放的卡片下标。 */
  playIndex: number
  /** 访客指向的卡片下标，优先于自动播放。 */
  hoverIndex: number | null
  /** 详情窗口打开的章节下标，null 表示未打开。 */
  openIndex: number | null
  /** 是否提示标签可点击。 */
  hint: boolean
  hover: (index: number | null) => void
  open: (index: number) => void
  close: () => void
  setVisible: (next: boolean) => void
}

// 墙上一次只滚动一张卡片，与参考站的“One site scrolls at a time”一致。
// 访客指向某张卡片时由访客接管，停止自动轮播。
export function useSunflowerContents(count: number, reduced: boolean): SunflowerContentsState {
  const [playIndex, setPlayIndex] = useState(0)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [hint, setHint] = useState(false)
  const [visible, setVisibleState] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const hinted = useRef(false)

  useEffect(() => {
    if (!visible || reduced || hoverIndex !== null || count < 2) return
    timer.current = window.setTimeout(() => {
      setPlayIndex(current => (current + 1) % count)
    }, PLAY_MS)
    return () => {
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current)
        timer.current = undefined
      }
    }
  }, [count, hoverIndex, playIndex, reduced, visible])

  // 首次进入视口时提示一次，点过之后不再提示。
  useEffect(() => {
    if (!visible || hinted.current || reduced) return
    hinted.current = true
    setHint(true)
  }, [reduced, visible])

  const hover = useCallback((index: number | null) => {
    setHoverIndex(index)
    if (index !== null) setHint(false)
  }, [])

  const open = useCallback((index: number) => {
    setHint(false)
    setPlayIndex(index)
    setOpenIndex(index)
  }, [])

  const close = useCallback(() => setOpenIndex(null), [])

  const setVisible = useCallback((next: boolean) => {
    setVisibleState(next)
  }, [])

  return { playIndex, hoverIndex, openIndex, hint, hover, open, close, setVisible }
}
