import { useEffect } from 'react'
import { glideScroll } from '../../../components/scroll/glide-scroll'

/**
 * 门户专题里功能页的页面滚动。
 *
 * 智慧赛事与产业市场原先靠浏览器的原生滚动：滚轮一格一格地跳，
 * 贴顶的长段落（赛事概况、跑姿入口、超现场；市场总题、报价列表）
 * 被一格一格地推着走，段落之间的接力尤其明显。
 *
 * 改为由共用层接管滚轮：滚轮推动的是一段有惯性的滑动，
 * 与专题导览的太阳花马页、门户首页是同一套。
 * 手停之后页面还会继续走完剩下的一小段，不是走一格停一下。
 *
 * 这两页不需要停靠点，也不自己接管手势。能自身滚动的容器
 * （跑姿分析弹框、报价明细表、各用途报价图）仍由它们自己滚，
 * 滚到边之后交回页面继续滚，由共用层按容器余量判断。
 * 原生滚动仍负责触屏、键盘与锚点。
 */

/** 页面上的原生模态框（跑姿分析、影像放大）是否开着。 */
function modalOpen() {
  return document.querySelector('dialog[open]') !== null
}

/**
 * 指针是否落在模态框的正文里（而不是遮罩上）。
 *
 * 遮罩是 <dialog> 元素自身那一片，点在它上面时事件目标是 dialog；
 * 落在面板里时目标是 dialog 的子元素。用这一层区分，
 * 免得把遮罩上的滚轮当成弹框里的滚轮。
 */
function insideModal(target: EventTarget | null) {
  const node = target instanceof Element ? target : null
  return node !== null && !!node.closest('dialog[open] > *')
}

/**
 * 落在模态框遮罩上的滚轮：吃掉它，页面与原生滚动都不动。
 *
 * 弹框里的正文照常由共用层的嵌套判断交给它自己滚，
 * 所以这里只挡遮罩那一部分。遮罩是页面之外的另一层，
 * 滚轮在上面走时把背后的页面推走会让人以为弹框没有打开。
 */
function swallowBackdrop(event: WheelEvent) {
  if (!modalOpen() || insideModal(event.target)) return false
  event.preventDefault()
  return true
}

export function usePortalPageScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    return glideScroll({ consume: swallowBackdrop })
  }, [enabled])
}
