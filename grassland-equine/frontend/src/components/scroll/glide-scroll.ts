/**
 * 页面级平滑滚动：滚轮不直接改滚动位置，而是攒一个目标位置，
 * 页面每帧朝目标靠拢一小步，逼近速度按真实时间做指数衰减。
 *
 * 读起来与数字育种页一致：滚轮推动的是一段有惯性的滑动，
 * 手停之后页面还会继续走完剩下的一小段，不会像原生滚动那样一格一格地跳。
 * 原生滚动负责触屏、键盘与锚点；这里只接管滚轮。
 */

/** 逼近目标的时间常数（毫秒）。越大收敛越慢，惯性拖得越长。 */
const EASE_TAU = 260
/** 与目标的差小于这个值就认为已经到位。 */
const SETTLED = .5

/**
 * 一处停靠点。
 *
 * `at` 是停靠的位置，页面滚到这里就按住不再越过。
 * `step` 为 true 表示这次停靠要触发一次翻页动作；
 * 有些停靠只是拦住滚动，不带翻页。
 */
export interface GlideHold {
  /** 停靠位置，页面滚动坐标。 */
  at: number
  /** 这次停靠是否伴随翻页动作。 */
  step?: boolean
}

export interface GlideOptions {
  /**
   * 先于页面接管处理这次滚轮。返回 true 表示已经处理完，页面不再动。
   * 用于可独立滚动的历史记录一类区域。
   */
  consume?: (event: WheelEvent) => boolean
  /**
   * 返回 true 表示这次滚轮不归页面管。用于画布一类自己接管手势的地方。
   */
  ignore?: (target: EventTarget | null) => boolean
  /**
   * 页面上的停靠点。返回数值时，滚动被这一段按住，不会越过它。
   * 用于「一屏一屏翻」的版面；返回 null 表示这一段没有停靠。
   */
  hold?: (deltaY: number, position: number) => GlideHold | null
  /**
   * 停靠点被按住时触发一次，用于翻页的附加动作。
   */
  onHold?: (deltaY: number, position: number, hold: GlideHold) => void
  /**
   * 指针落在可独立滚动的容器里时，返回 true 表示这段滚动交给容器自己处理。
   * 默认按「最近的能滚的祖先容器」判断。
   */
  nested?: (target: EventTarget | null, deltaY: number) => boolean
  /** 减动效下不接管滚轮。 */
  reduced?: boolean
}

let seekImpl: ((top: number) => void) | null = null

/** 把页面滑到指定位置，用翻页时长走完，滚轮仍用原来的缓动。 */
export function glideTo(top: number) {
  if (seekImpl) {
    seekImpl(top)
    return
  }
  const scroller = document.scrollingElement
  if (scroller) scroller.scrollTop = top
}

/**
 * 指针落在能独立滚动的容器里，且容器自己还有余量可滚时，交给它处理。
 * 容器已经滚到边（往上滚在顶、往下滚在底）时交回页面继续滚。
 */
export function nestedCanTake(target: EventTarget | null, deltaY: number) {
  let node = target instanceof Element ? target : null
  const root = document.scrollingElement
  while (node && node !== root && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node)
    const overflow = `${style.overflowY} ${style.overflow}`
    if ((overflow.includes('auto') || overflow.includes('scroll')) && node.scrollHeight > node.clientHeight + 1) {
      const atTop = node.scrollTop <= 0
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true
    }
    node = node.parentElement
  }
  return false
}

/**
 * 接管本页的滚轮滚动。
 *
 * 滚轮只累积目标位置，真正动页面的是每帧的逼近动画：
 * 每帧吃掉差距的一小部分，差得越远吃得越多。
 */
export function glideScroll(options: GlideOptions = {}) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const consume = options.consume
  const ignore = options.ignore
  const hold = options.hold
  const onHold = options.onHold
  const nested = options.nested ?? nestedCanTake
  if (motion.matches || options.reduced) return () => undefined
  const scroller = document.scrollingElement
  if (!scroller) return () => undefined

  let target = scroller.scrollTop
  let lastWritten = scroller.scrollTop
  let frame = 0
  let owned = false
  let lastTime = 0
  let turning = false
  let turnFrom = scroller.scrollTop
  let turnTo = scroller.scrollTop
  let turnStart = 0
  let turnDuration = 1

  const clamp = (value: number) => {
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
    return Math.min(max, Math.max(0, value))
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  const easeInOut = (amount: number) => (amount < 0.5 ? 2 * amount * amount : 1 - ((-2 * amount + 2) ** 2) / 2)

  const tick = (now: number) => {
    if (turning) {
      const amount = Math.min(1, (now - turnStart) / turnDuration)
      owned = true
      scroller.scrollTop = turnFrom + (turnTo - turnFrom) * easeInOut(amount)
      owned = false
      lastWritten = scroller.scrollTop
      if (amount >= 1) {
        turning = false
        target = turnTo
        frame = 0
        return
      }
      frame = requestAnimationFrame(tick)
      return
    }
    const dt = Math.min(40, lastTime ? now - lastTime : 16)
    lastTime = now
    // 按真实时间衰减，帧率变化不影响收敛速度。
    const ease = 1 - Math.exp(-dt / EASE_TAU)
    const distance = target - scroller.scrollTop
    const settled = Math.abs(distance) < SETTLED
    owned = true
    scroller.scrollTop = settled ? target : scroller.scrollTop + distance * ease
    owned = false
    lastWritten = scroller.scrollTop
    if (settled) {
      frame = 0
      return
    }
    frame = requestAnimationFrame(tick)
  }

  const seek = (top: number) => {
    const next = clamp(top)
    const pages = Math.abs(next - scroller.scrollTop) / Math.max(1, window.innerHeight)
    if (pages < 0.04) {
      turning = false
      target = next
      owned = true
      scroller.scrollTop = next
      owned = false
      lastWritten = next
      stop()
      return
    }
    turning = true
    turnFrom = scroller.scrollTop
    turnTo = next
    turnStart = performance.now()
    turnDuration = Math.round(460 * Math.max(1, Math.min(pages, 5)))
    target = next
    if (!frame) frame = requestAnimationFrame(tick)
  }
  seekImpl = seek

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (ignore?.(event.target)) return
    if (consume?.(event)) return
    const held = hold?.(event.deltaY, scroller.scrollTop) ?? null
    if (held != null) {
      event.preventDefault()
      const pos = scroller.scrollTop
      const arriving = event.deltaY > 0 ? pos < held.at - 24 : pos > held.at + 24
      if (!arriving) {
        if (turning) turning = false
        target = held.at
        if (Math.abs(pos - held.at) > 0.5) {
          owned = true
          scroller.scrollTop = held.at
          owned = false
          lastWritten = held.at
        }
        if (held.step) onHold?.(event.deltaY, pos, held)
        return
      }
      if (turning) {
        turning = false
        target = pos
      }
    } else if (nested(event.target, event.deltaY)) {
      return
    } else {
      event.preventDefault()
      if (turning) {
        turning = false
        target = scroller.scrollTop
      }
    }
    let delta = event.deltaY
    if (event.deltaMode === 1) delta *= 16
    if (event.deltaMode === 2) delta *= window.innerHeight
    if (!frame) target = scroller.scrollTop
    target = clamp(target + delta)
    if (held != null) {
      target = event.deltaY > 0 ? Math.min(target, held.at) : Math.max(target, held.at)
    }
    if (!frame) {
      lastTime = 0
      frame = requestAnimationFrame(tick)
    }
  }

  const onScroll = () => {
    if (owned) return
    // 页面被别处改动（锚点、键盘、程序滚动）时立刻交还控制权。
    if (Math.abs(scroller.scrollTop - lastWritten) > SETTLED) {
      turning = false
      target = scroller.scrollTop
      lastWritten = scroller.scrollTop
      stop()
    }
  }

  const onMotion = () => {
    if (!motion.matches) return
    stop()
    window.removeEventListener('wheel', onWheel, true)
  }

  window.addEventListener('wheel', onWheel, { passive: false, capture: true })
  document.addEventListener('scroll', onScroll, true)
  motion.addEventListener('change', onMotion)
  return () => {
    if (seekImpl === seek) seekImpl = null
    stop()
    window.removeEventListener('wheel', onWheel, true)
    document.removeEventListener('scroll', onScroll, true)
    motion.removeEventListener('change', onMotion)
  }
}
