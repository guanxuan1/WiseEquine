/**
 * 篇内目录墙与页面之间的滚轮归属。
 *
 * 这一页的页面滚动由共用层接管，卡片墙这一片要自己接滚轮，
 * 两边得先说清谁在处理：轨道此刻还能不能往这个方向推？
 * 能就轨道自己推，推不动就把滚轮交回页面，读者接着往下读。
 *
 * 轨道与页面分处两个组件目录，页面滚动层不能直接调用轨道，
 * 这里是一份模块级的登记：轨道把「自己所在的元素」与「推轨道的办法」
 * 挂上来，页面滚动层在滚轮落进卡片墙时问一句，问到了就由轨道接手。
 */

/** 轨道交给页面滚动层的一份说明。 */
export interface RailScroll {
  /** 轨道所在的元素；滚轮落在它里面才算落在轨道上。 */
  element: HTMLElement
  /**
   * 推轨道。
   *
   * 返回 true 表示这一滚由轨道吃下，页面不再动；
   * 返回 false 表示轨道推不动，交回页面，读者接着往下读。
   */
  push: (delta: number) => boolean
}

let current: RailScroll | null = null

/**
 * 已经由轨道接下的滚轮。
 *
 * 滚轮先经页面滚动层（window 上捕获）再到轨道元素，两处都会问轨道。
 * 记下接过的这一次，轨道元素上那一次就不重复处理。
 */
const claimed = new WeakSet<Event>()

/** 轨道挂上自己的一份说明，返回的函数把它撤下来。 */
export function registerRailScroll(next: RailScroll) {
  current = next
  return () => {
    if (current === next) current = null
  }
}

/** 这一滚轨道是不是已经接过了。 */
export function railScrollClaimed(event: WheelEvent) {
  return claimed.has(event)
}

/**
 * 把这一滚交给轨道。
 *
 * 滚轮得落在轨道元素里面才归轨道管；轨道不在或推不动时交回页面。
 * 触控板的横向滑动也走这里，纵向的由页面滚动层问过来。
 */
export function dispatchRailScroll(event: WheelEvent) {
  if (!current) return false
  const target = event.target instanceof Element ? event.target : null
  if (!target || !current.element.contains(target)) return false
  const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (raw === 0) return false
  // 行与页两种滚动单位按浏览器惯例折算成像素。
  let delta = raw
  if (event.deltaMode === 1) delta *= 16
  else if (event.deltaMode === 2) delta *= window.innerHeight
  if (!current.push(delta)) return false
  claimed.add(event)
  event.preventDefault()
  return true
}
