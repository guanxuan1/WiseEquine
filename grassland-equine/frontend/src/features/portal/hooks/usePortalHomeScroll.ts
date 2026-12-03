import { useEffect } from 'react'
import { glideScroll } from '../../../components/scroll/glide-scroll'

/**
 * 门户首页的页面滚动。
 *
 * 这一页原先靠浏览器的原生滚动：滚轮一格一格地跳，读起来发涩。
 * 页面上那些贴顶的长段落（种源、影像、赛场、产业、数据）被一格一格地推着走，
 * 中间没有连贯的推进感，段落与段落之间的接力尤其明显。
 *
 * 改为由共用层接管滚轮：滚轮推动的是一段有惯性的滑动，
 * 与专题导览的太阳花马页、数字育种页是同一套。
 * 手停之后页面还会继续走完剩下的一小段，不是走一格停一下。
 *
 * 这一页自己不需要停靠点：首页是连续的长页，不是一屏一屏翻的版面。
 * 能自身滚动的容器（市场行情表、导航面板）仍由它们自己滚，
 * 滚到边之后交回页面继续滚，由共用层按容器余量判断。
 * 原生滚动仍负责触屏、键盘与锚点。
 */
export function usePortalHomeScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    return glideScroll()
  }, [enabled])
}
