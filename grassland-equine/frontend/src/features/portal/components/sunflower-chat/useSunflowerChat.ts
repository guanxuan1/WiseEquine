import { useCallback, useEffect, useRef, useState } from 'react'
import type { SunflowerAnswer } from '../../content/sunflower-answers'

export interface ChatLine {
  id: string
  text: string
  side: 'in' | 'out'
}

export interface SunflowerChat {
  lines: ChatLine[]
  typing: boolean
  activeIndex: number
  answer: SunflowerAnswer
  pick: (index: number) => void
  setVisible: (next: boolean) => void
}

const OUT_DELAY = 450
const LINE_DELAY = 1250
const HOLD_BASE = 5200

// 逐条播放回答。进入视口后先演示第一问，访客点选任一问题即由访客接管。
export function useSunflowerChat(answers: SunflowerAnswer[], reduced: boolean): SunflowerChat {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lines, setLines] = useState<ChatLine[]>([])
  const [typing, setTyping] = useState(false)
  const [visible, setVisibleState] = useState(false)
  // 回答与轮播各自持有计时器，互不取消。
  const steps = useRef<number[]>([])
  const carousel = useRef<number | undefined>(undefined)
  const token = useRef(0)
  const stopped = useRef(reduced)
  const played = useRef(false)

  const clearSteps = useCallback(() => {
    steps.current.forEach(id => window.clearTimeout(id))
    steps.current = []
  }, [])

  const play = useCallback((index: number) => {
    clearSteps()
    const run = ++token.current
    const answer = answers[index]
    if (!answer) return
    setActiveIndex(index)
    setLines([])
    setTyping(false)

    const plan: { at: number; act: () => void }[] = [
      { at: 0, act: () => setLines([{ id: `${index}-q`, text: answer.question, side: 'out' }]) },
    ]
    let at = OUT_DELAY
    answer.lines.forEach((text, position) => {
      plan.push({ at, act: () => setTyping(true) })
      plan.push({ at: at + 850, act: () => {
        setTyping(false)
        setLines(current => [...current, { id: `${index}-a${position}`, text, side: 'in' }])
      } })
      at += LINE_DELAY
    })

    plan.forEach(item => {
      if (reduced) {
        item.act()
        return
      }
      steps.current.push(window.setTimeout(() => {
        if (token.current === run) item.act()
      }, item.at))
    })
  }, [answers, clearSteps, reduced])

  const hold = useCallback(() => OUT_DELAY + (answers[activeIndex]?.lines.length ?? 0) * LINE_DELAY + HOLD_BASE,
    [answers, activeIndex])

  // 进入视口后先演示第一问。
  useEffect(() => {
    if (!visible || played.current || answers.length === 0) return
    played.current = true
    play(0)
  }, [answers.length, play, visible])

  // 未被访客接管时，按回答长度逐问轮播。
  useEffect(() => {
    if (carousel.current !== undefined) window.clearTimeout(carousel.current)
    if (!visible || stopped.current || answers.length === 0) return
    carousel.current = window.setTimeout(() => {
      play((activeIndex + 1) % answers.length)
    }, hold())
    return () => {
      if (carousel.current !== undefined) {
        window.clearTimeout(carousel.current)
        carousel.current = undefined
      }
    }
  }, [activeIndex, answers.length, hold, play, visible])

  useEffect(() => clearSteps, [clearSteps])

  const pick = useCallback((index: number) => {
    stopped.current = true
    play(index)
  }, [play])

  const setVisible = useCallback((next: boolean) => {
    setVisibleState(next)
  }, [])

  return { lines, typing, activeIndex, answer: answers[activeIndex], pick, setVisible }
}
