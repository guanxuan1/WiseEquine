import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/** 一章停在阅读位置的时长。 */
const DWELL_MS = 6500
/** 一章滑到下一章所用的时间，轨道流动的节拍。 */
const SCROLL_MS = 900
/**
 * 指针离开卡片墙或窗口后，窗口再等多久才收回。
 *
 * 卡片墙与窗口之间有一段空隙，指针从卡片挪到窗口要横穿过去。
 * 指针一离开卡片就立刻收窗，读者还没挪到窗口窗口就没了，
 * 这一小段空隙就让读者挪不过去。稍等一瞬再收，读者能顺利挪进窗口。
 */
const CLOSE_GRACE_MS = 500

export interface SunflowerContentsState {
  /** 轨道上此刻停在阅读位置的那一章。 */
  playIndex: number
  /**
   * 此刻停在画面正中的那张卡在轨道里的序号。
   *
   * 轨道里放了三段章节（左右各一份副本），同一章有三个位置；
   * 这个序号指出的是其中真正在正中的那一份，高亮跟着它走。
   */
  playItem: number
  /** 访客指着的那一章，优先于正在播放的那一章。 */
  hoverIndex: number | null
  /** 点开固定在窗口里的章节，0 是“整篇”，1 号起才是九章，null 表示没有固定。 */
  openIndex: number | null
  /**
   * 当前展示在背景照片与巨型字上的那一章。
   * 点开的一章优先，其次访客指着的，最后才是轨道上正在播放的那一张。
   */
  activeIndex: number
  /** 轨道是否在视口内；在视口里轨道才流动。 */
  visible: boolean
  /** 轨道是否已经进过视口；进过之后读者才可能看见下方的窗口。 */
  seen: boolean
  /**
   * 访客是否指着卡片墙这一片区域。
   *
   * 下方的浏览器窗口在指着卡片墙或指着窗口本身时浮出来：
   * 两者之间有一段空隙，指针横穿过去时不应让窗口闪一下，
   * 所以移开不是立刻收回，而是稍等一瞬再收。
   */
  railHover: boolean
  /**
   * 访客是否在窗口里读正文。
   *
   * 窗口浮出来后读者会把指针挪进窗口读，读者离开卡片墙不等于离开窗口，
   * 窗口不能因此中途收回；指针彻底离开窗口后窗口才收回。
   */
  windowHover: boolean
  /** 读者最后指着的那一章，指针挪进窗口后窗口继续显示这一章。 */
  readIndex: number | null
  hover: (index: number | null) => void
  open: (index: number) => void
  close: () => void
  /** 读者在窗口里读正文时轨道暂停，读完离开再继续流动。 */
  enterWindow: () => void
  leaveWindow: () => void
  /** 指着卡片墙这一片区域，窗口随之浮出或收回。 */
  hoverRail: (value: boolean) => void
  /** 指针在窗口里，窗口保持浮出。 */
  hoverWindow: (value: boolean) => void
}

/** 滑到下一章时的缓动，起步慢、收尾也慢，读起来像一次推动而不是跳。 */
function easeInOutCubic(value: number) {
  return value < .5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2
}

/**
 * 篇内目录墙：九个章节排成一条循环流动的轨道。
 *
 * 轨道内部放两段章节（前九章加一份副本），靠整体位移一直往前走，
 * 走到头时把位移拨回起点，画面上仍是同一张卡片，读起来一圈接一圈。
 * 每一章先滑到阅读位置，停 DWELL_MS 毫秒，再滑向下一章；
 * 停着的那一章就是「正在播放」的一章，背景照片、巨型字与下方窗口跟着换。
 * 轨道上没有滚动条，读者也不必手动拖。
 */
export function useSunflowerContents(
  count: number,
  reduced: boolean,
  rail: RefObject<HTMLDivElement | null>,
): SunflowerContentsState {
  const [playIndex, setPlayIndex] = useState(0)
  const [playItem, setPlayItem] = useState(count)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [visible, setVisibleState] = useState(false)
  const [seen, setSeen] = useState(false)
  const [railHover, setRailHover] = useState(false)
  const [windowHover, setWindowHover] = useState(false)
  /** 读者最后指着的那一章，指针挪进窗口后窗口继续显示这一章。 */
  const [readIndex, setReadIndex] = useState<number | null>(null)

  /**
   * 收起窗口的定时器。
   *
   * 指针离开卡片墙或窗口时不是立刻收窗，而是排一个短暂的定时器；
   * 读者在这段时间里挪回窗口就把定时器撤掉，窗口不闪。
   */
  const closing = useRef<number | undefined>(undefined)

  /**
   * 指针此刻落在哪一片。
   *
   * 卡片墙与窗口是同一片的两头：读者从卡片挪到窗口要横穿一段空隙，
   * 这一段空隙若直接收窗，读者还没挪到窗口窗口就没了。
   * 这里记下指针实际落在哪一头，收窗前按这份实情判断，不凭印象。
   */
  const zone = useRef({ rail: false, browser: false })

  // 循环内部用 ref 记账：每帧只读，不触发 React 更新。
  const loop = useRef({
    x: 0,
    step: 0,
    /**
     * 停位一律对齐视口正中。
     *
     * 这一段是「第一章停在正中」时轨道要往左挪多少：
     * 轨道左端到视口正中，再减去半张卡片。
     * 某一章停在正中时，轨道位移就是 base 加上第几章乘以间距。
     */
    base: 0,
    play: 0,
    hover: null as number | null,
    phase: 'dwell' as 'dwell' | 'scroll',
    dwell: DWELL_MS / 1000,
    from: 0,
    to: 0,
    elapsed: 0,
    align: null as number | null,
    held: false,
    visible: false,
    /** 此刻停在画面正中的那张卡在轨道里的序号。 */
    item: 0,
  })

  const setVisible = useCallback((next: boolean) => {
    loop.current.visible = next
    setVisibleState(next)
    if (next) setSeen(true)
  }, [])

  // 指着卡片时轨道停下来，读者不会被底下滑走的卡片带着跑。
  const hover = useCallback((index: number | null) => {
    loop.current.hover = index
    loop.current.held = index !== null
    // 记住最后指着的那一章：读者把指针挪进窗口读时，
    // 窗口里要继续显示这一章，不能换成轨道上正在播的那一章。
    if (index !== null) setReadIndex(index)
    setHoverIndex(index)
  }, [])

  const open = useCallback((index: number) => {
    setOpenIndex(index)
    // 点开某一章时轨道滑到那一章并停住，正文与卡片才对得上。
    loop.current.align = index === 0 ? 0 : index - 1
    loop.current.held = true
  }, [])

  const close = useCallback(() => {
    setOpenIndex(null)
    const state = loop.current
    state.align = null
    state.held = false
    state.phase = 'dwell'
    state.dwell = DWELL_MS / 1000
  }, [])

  // 读者在窗口里读正文时轨道暂停，读完离开再继续流动。
  const enterWindow = useCallback(() => {
    loop.current.held = true
  }, [])

  const leaveWindow = useCallback(() => {
    const state = loop.current
    if (state.hover === null) state.held = false
  }, [])

  /**
   * 撤掉待收的定时器。
   *
   * 指针重新落回卡片墙或窗口时调用，窗口不收。
   */
  const cancelClose = useCallback(() => {
    if (closing.current !== undefined) {
      window.clearTimeout(closing.current)
      closing.current = undefined
    }
  }, [])

  /**
   * 指针此刻是否落在这片里（卡片墙或窗口）。
   *
   * 收窗前先问一句：读者还在不在这一片？还在就不收。
   * 落点由两头的进入离开事件记下，不靠坐标推算，
   * 指针横穿中间那段空隙时两边都是「不在」，窗口靠这段时间续命。
   */
  const pointerInside = useCallback(() => zone.current.rail || zone.current.browser, [])

  /** 指针彻底离开这一片（卡片墙与窗口都不在）时，窗口才收回。 */
  const scheduleClose = useCallback(() => {
    cancelClose()
    closing.current = window.setTimeout(() => {
      closing.current = undefined
      // 指针在这段时间里可能又挪回了卡片墙或窗口，那就不收。
      if (pointerInside()) return
      setRailHover(false)
      setWindowHover(false)
      // 读者彻底离开这一片，记住的章节也一并放下，
      // 下一次进来时窗口跟的是轨道正在播的那一章。
      setReadIndex(null)
    }, CLOSE_GRACE_MS)
  }, [cancelClose, pointerInside])

  // 指着卡片墙这一片时，下方的窗口浮出来。
  const hoverRail = useCallback((value: boolean) => {
    zone.current.rail = value
    if (value) {
      cancelClose()
      setRailHover(true)
      return
    }
    scheduleClose()
  }, [cancelClose, scheduleClose])

  // 指针挪进窗口读正文时窗口保持浮出，读者不会因为移开卡片而失去这一章。
  const hoverWindow = useCallback((value: boolean) => {
    zone.current.browser = value
    if (value) {
      cancelClose()
      setWindowHover(true)
      return
    }
    scheduleClose()
  }, [cancelClose, scheduleClose])

  useEffect(() => {
    const node = rail.current
    if (!node) return
    const track = node.firstElementChild as HTMLElement | null
    if (!track) return

    if (reduced) {
      setVisibleState(true)
      setSeen(true)
      loop.current.visible = true
      return
    }

    let frame = 0
    let last = performance.now()

    // 量出相邻两章之间的间距与停位的中点，流速与停位据此换算。
    const measure = () => {
      const items = track.querySelectorAll<HTMLElement>('.sunflower-contents__item')
      if (items.length < 2) return
      const step = items[1].offsetLeft - items[0].offsetLeft
      if (step > 0) loop.current.step = step
      const viewport = node.clientWidth
      const card = items[0].offsetWidth
      // 正本那组的第一张：轨道里放三段，中间那段是真正的那九章。
      const origin = items[Math.min(count, items.length - 1)]
      if (viewport <= 0 || card <= 0 || !origin) return
      // 量的时候先把轨道复位，量出它不位移时这张卡的位置。
      // 轨道自身的位移正好抵消这一段，所以量到的就是停位该有的基准。
      const previous = track.style.transform
      track.style.transform = 'none'
      const left = origin.getBoundingClientRect().left
      track.style.transform = previous
      // 轨道是通栏的，它的中线就是视口的中线。
      const railCenter = node.getBoundingClientRect().left + viewport / 2
      // 这一章停在正中时轨道要往左挪的距离。
      const next = Math.max(0, left + card / 2 - railCenter)
      // 基准变了就同步挪动当前位置，窗口尺寸变化时画面正中的那张卡不会跑偏。
      const shift = next - loop.current.base
      if (shift !== 0) {
        const state = loop.current
        state.base = next
        state.x += shift
        state.from += shift
        state.to += shift
      } else {
        loop.current.base = next
      }
    }
    measure()

    // 起手就让第一章落在画面正中，而不是停在左边缘。
    loop.current.x = loop.current.base
    loop.current.to = loop.current.base

    const observer = new ResizeObserver(measure)
    observer.observe(track)
    observer.observe(node)

    const tick = (now: number) => {
      const state = loop.current
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      if (state.step === 0) measure()
      const step = state.step

      if (step > 0) {
        const segment = step * count
        // 停位一律落在视口正中：某章的轨道位置加上居中基准。
        const base = state.base

        if (state.align !== null) {
          // 定住某一章：朝那个停位滑过去。
          const target = state.align * step + base
          if (state.phase !== 'scroll' || state.to !== target) {
            state.phase = 'scroll'
            state.from = state.x
            state.to = target
            state.elapsed = 0
          }
        } else if (state.phase === 'dwell' && state.visible && !state.held) {
          // 停够时长就滑向下一章。
          state.dwell -= delta
          if (state.dwell <= 0) {
            state.phase = 'scroll'
            state.from = state.x
            state.to = (Math.round((state.x - base) / step) + 1) * step + base
            state.elapsed = 0
          }
        }

        if (state.phase === 'scroll') {
          const duration = SCROLL_MS / 1000
          state.elapsed = Math.min(state.elapsed + delta, duration)
          const progress = duration === 0 ? 1 : state.elapsed / duration
          state.x = state.from + (state.to - state.from) * easeInOutCubic(progress)
          if (progress >= 1) {
            state.x = state.to
            if (state.align !== null) {
              // 对准了就停在这里，等读者读完。
              state.align = null
              state.phase = 'dwell'
              state.dwell = Number.POSITIVE_INFINITY
            } else {
              state.phase = 'dwell'
              state.dwell = DWELL_MS / 1000
              // 走到副本的起点就拨回起点，画面上仍是同一张卡片。
              if (state.x >= segment + base) state.x -= segment
            }
          }
        }

        track.style.transform = `translate3d(${-state.x}px, 0, 0)`

        // 停着的那一章即为正在播放的一章。
        // 轨道里放了三段章节，`offset` 是正本那组第一张的位置；
        // 加上它得到当前停在画面正中的那张卡在轨道里的序号。
        const offset = Math.round((state.x - base) / step)
        const current = ((offset % count) + count) % count
        // 轮播绕回时会经过左右两份副本，画面上仍是同一张卡片。
        // 高亮跟着当前真正在正中的那一份走，绕回的一瞬也不会错位。
        const item = offset + count
        if (item !== state.item) {
          state.item = item
          setPlayItem(item)
        }
        if (current !== state.play) {
          state.play = current
          setPlayIndex(current)
        }
      }

      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [count, rail, reduced])

  // 轨道是否在视口内：进过视口才开始流动，下方的窗口也随之展开。
  useEffect(() => {
    const node = rail.current
    if (!node) return
    if (reduced) {
      loop.current.visible = true
      setVisibleState(true)
      setSeen(true)
      return
    }
    const observer = new IntersectionObserver(entriesIn => {
      const next = entriesIn[0]?.isIntersecting ?? false
      loop.current.visible = next
      setVisibleState(next)
      if (next) setSeen(true)
    }, { threshold: 0.15 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [rail, reduced])

  // 组件拆掉时把待收的定时器撤掉，别在页面走了还去改状态。
  useEffect(() => cancelClose, [cancelClose])

  const activeIndex = openIndex !== null
    ? (openIndex === 0 ? 0 : openIndex - 1)
    : (hoverIndex ?? playIndex)

  return {
    playIndex, playItem, hoverIndex, readIndex, openIndex, activeIndex, visible, seen, railHover, windowHover,
    hover, open, close, enterWindow, leaveWindow, hoverRail, hoverWindow,
  }
}
