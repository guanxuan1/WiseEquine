import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { media } from '../../../features/portal/content/home'
import './race-charge.css'

/**
 * 报头的「双马对冲」开场。
 *
 * 画面：左右两块半屏，各铺满一半、整幅高。
 *   左边 = 左边马.jpg → 整幅向右平移，向着中缝冲
 *   右边 = 右边马.jpg → 整幅向左平移，向着中缝冲
 *
 * 滚动分两段：
 *   第一段（--race-dash 0 → 1）
 *     两块画面**真的横向平移** —— 左边那张向右推、右边那张向左推，
 *     两匹马迎着对方跑到中缝上撞出一道光；镜头同时推近。
 *     这里刻意不用 clip-path 挤压：挤压像剪刀剪裁，读不出「在对冲」。
 *   第二段（--race-reveal 0 → 1）
 *     下面那节赛事概览从底部**漫上来**（首页「牧场手记」那套光圈语言），
 *     两匹马的画面被一道柔边光圈从下往上吃掉，纸面内容随之显形。
 *
 * 滚动驱动：报头是 sticky 的，进度要按壳的跑道长度算（见下面的 update）。
 * 为什么用 JS 而不是 CSS scroll-timeline：
 *   scroll-timeline 在 Safari 上支持不完整，而且这里要同时驱动
 *   面板位移、镜头缩放、缝的亮度、遮罩半径，JS 更可控也更好降级。
 */

interface RaceChargeProps {
  /** 左边那块（头朝右冲）与右边那块（头朝左冲）的图源。 */
  leftSrc?: string
  rightSrc?: string
}

export function RaceCharge({
  leftSrc = media.chargeHorseLeft,
  rightSrc = media.chargeHorseRight,
}: RaceChargeProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState({ dash: 0, reveal: 0 })

  // 滚动进度 → 对冲进度 + 揭示进度。
  //
  // 报头是 sticky 的：页面滚过「跑道」之前，它一直钉在视口顶。
  // 所以进度要按跑道长度来算，而不是按元素自身的位置 ——
  // 否则 sticky 一钉住，rect.top 永远是 0，进度就不动了。
  //
  // 跑道 = 壳的高度 − 报头的高度（壳底部多出来的那一截）。
  // 跑道末尾那一屏留给「揭示」：赛事概览正好从底部升上来填满视口。
  useEffect(() => {
    const root = frameRef.current
    if (!root) return
    let raf: number | null = null

    function update() {
      raf = null
      const masthead = root!.closest('.portal-smart__masthead')
      const shell = root!.closest('.portal-smart__masthead-shell')
      const shellH = shell ? shell.getBoundingClientRect().height : 0
      const mastH = masthead ? masthead.getBoundingClientRect().height : 0
      /*
       * 报头 sticky 在壳里：从壳顶一路钉到壳底。
       * 钉住的那段行程长度 = 壳高 − 报头高。
       * 进度 = 壳已经滚走多少 / 行程长度。
       */
      const travel = Math.max(1, shellH - mastH)
      const shellTop = shell ? shell.getBoundingClientRect().top : 0
      const mastTop = masthead ? masthead.getBoundingClientRect().top : 0
      /*
       * 壳向上滚走多少，报头就相对壳移动了多少。
       * shell.top 会变成负数（壳滚出视口顶），mast.top 被钉在 0，
       * 所以「壳已走的距离」= mast.top − shell.top。
       */
      const moved = Math.max(0, mastTop - shellTop)

      /*
       * 揭示段 = 一整屏：赛事概览从视口底升到视口顶，正好一屏的行程。
       * 对冲段占剩下的跑道 —— 两匹马先撞上，撞完之后才开始揭示。
       */
      const revealTravel = Math.max(1, window.innerHeight)
      const dashTravel = Math.max(1, travel - revealTravel)
      const dash = Math.min(1, moved / dashTravel)
      const reveal = Math.min(1, Math.max(0, (moved - dashTravel) / revealTravel))

      setProgress(prev =>
        Math.abs(prev.dash - dash) < 0.002 && Math.abs(prev.reveal - reveal) < 0.002
          ? prev
          : { dash, reveal })
    }

    function queue() {
      if (raf === null) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  // 把进度写到整页的根上：下面那节（光圈揭示）也要用同一个进度。
  useEffect(() => {
    const host = frameRef.current?.closest('.portal-smart')
    if (!host) return
    host.style.setProperty('--race-dash', progress.dash.toFixed(4))
    host.style.setProperty('--race-reveal', progress.reveal.toFixed(4))
  }, [progress])

  const style = {
    '--race-dash': progress.dash.toFixed(4),
    '--race-reveal': progress.reveal.toFixed(4),
  } as CSSProperties

  return <div className="race-charge" ref={frameRef} style={style} aria-hidden="true">
    {/*
      画面层：外面套一层，柔边光圈从这里往上张开，
      圈外还是两匹马的画面，圈里露出下面那节升上来的纸面内容
      （首页「牧场手记」那套揭示语言）。
    */}
    <div className="race-charge__stage">
      {/*
        左右两块半屏面板，各铺满一半、图 cover 填满。
        滚动时两块画面向中缝对撞，图随之推近放大。
      */}
      <div className="race-charge__panel race-charge__panel--left">
        <img className="race-charge__shot" src={leftSrc} alt="" fetchPriority="high" />
      </div>

      <div className="race-charge__panel race-charge__panel--right">
        <img className="race-charge__shot" src={rightSrc} alt="" fetchPriority="high" />
      </div>

      {/* 压暗层：左下压深让标题读得清，中缝方向保持通透 */}
      <div className="race-charge__shade" />

      {/* 中缝：两块画面交接处的酸绿撞线 */}
      <div className="race-charge__seam" />
    </div>

    {/* 光圈边缘的辉光：揭示段从下往上漫开时漏出的一圈暖光 */}
    <div className="race-charge__iris" />
  </div>
}
