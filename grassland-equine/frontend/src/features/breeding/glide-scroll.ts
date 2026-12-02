function nestedCanTake(target: EventTarget | null, deltaY: number) {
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

export function glideScroll() {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches) return () => undefined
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
    const ease = 1 - Math.exp(-dt / 260)
    const distance = target - scroller.scrollTop
    const settled = Math.abs(distance) < 0.5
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
    if (nestedCanTake(event.target, event.deltaY)) return
    event.preventDefault()
    if (turning) {
      turning = false
      target = scroller.scrollTop
    }
    let delta = event.deltaY
    if (event.deltaMode === 1) delta *= 16
    if (event.deltaMode === 2) delta *= window.innerHeight
    if (!frame) target = scroller.scrollTop
    target = clamp(target + delta)
    if (!frame) {
      lastTime = 0
      frame = requestAnimationFrame(tick)
    }
  }

  const onScroll = () => {
    if (owned) return
    if (Math.abs(scroller.scrollTop - lastWritten) > 0.5) {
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
