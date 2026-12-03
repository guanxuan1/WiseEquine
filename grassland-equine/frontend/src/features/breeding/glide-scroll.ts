/** 指针在已展开的历史记录上时，只滚动这段记录。 */
function historyPane(target: EventTarget | null) {
  const node = target instanceof Element ? target : null
  const history = node?.closest<HTMLElement>('.hm-history')
  if (!history) return null
  if (history.scrollHeight > history.clientHeight + 1) return history
  return history.closest<HTMLElement>('.hm-block') ?? history
}

function pedigreeAnchor() {
  const node = document.querySelector<HTMLElement>('#horse-card-2 .radial-pedigree')
  if (!node || node.dataset.expanded !== 'false') return null
  const anchor = Number(node.closest<HTMLElement>('.breed-deck__card')?.dataset.anchor)
  return Number.isFinite(anchor) ? anchor : null
}

/** 图谱还在展开时，未到这张牌可以退回；到了或越过就停在牌上。 */
function pedigreeHold(deltaY: number, pos: number) {
  if (deltaY === 0) return null
  const anchor = pedigreeAnchor()
  if (anchor == null) return null
  if (pos < anchor - 24 && deltaY < 0) return null
  return anchor
}

function measureHold(deltaY: number) {
  const node = document.querySelector<HTMLElement>('#horse-card-1 .hm')
  if (!node || deltaY === 0) return null
  const edge = node.dataset.edge
  if (edge !== 'start' && edge !== 'mid' && edge !== 'end') return null
  if (deltaY > 0 && edge === 'end') return null
  if (deltaY < 0 && edge === 'start') return null
  const anchor = Number(node.closest<HTMLElement>('.breed-deck__card')?.dataset.anchor)
  return Number.isFinite(anchor) ? anchor : null
}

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
    const expandAnchor = pedigreeAnchor()
    if (expandAnchor != null && scroller.scrollTop > expandAnchor - 24 && target > expandAnchor) target = expandAnchor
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
    if (event.target instanceof Element && event.target.closest('.kinship')) return
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    const history = historyPane(event.target)
    if (history) {
      event.preventDefault()
      let delta = event.deltaY
      if (event.deltaMode === 1) delta *= 16
      if (event.deltaMode === 2) delta *= history.clientHeight
      history.scrollTop += delta
      return
    }
    const held = pedigreeHold(event.deltaY, scroller.scrollTop) ?? measureHold(event.deltaY)
    const stepping = held != null && pedigreeHold(event.deltaY, scroller.scrollTop) == null
    if (held != null) {
      event.preventDefault()
      const pos = scroller.scrollTop
      const arriving = event.deltaY > 0 ? pos < held - 24 : pos > held + 24
      if (!arriving) {
        if (turning) turning = false
        target = held
        if (Math.abs(pos - held) > 0.5) {
          owned = true
          scroller.scrollTop = held
          owned = false
          lastWritten = held
        }
        if (stepping) window.dispatchEvent(new CustomEvent('hm-step', { detail: event.deltaY > 0 ? 1 : -1 }))
        return
      }
      if (turning) {
        turning = false
        target = pos
      }
      let delta = event.deltaY
      if (event.deltaMode === 1) delta *= 16
      if (event.deltaMode === 2) delta *= window.innerHeight
      if (!frame) target = pos
      target = clamp(target + delta)
      target = event.deltaY > 0 ? Math.min(target, held) : Math.max(target, held)
      if (!frame) {
        lastTime = 0
        frame = requestAnimationFrame(tick)
      }
      return
    }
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
