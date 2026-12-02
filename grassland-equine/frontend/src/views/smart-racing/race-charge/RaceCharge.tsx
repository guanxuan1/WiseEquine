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
 *
 *   第二段（--race-reveal 0 → 1）
 *     下面那节赛事概览的纸面从视口底升上来，
 *     报头里那层画面被一道**柔边穹顶**从下往上吃掉 ——
 *     与首页「给草原上的白马建档」那页的 iris 揭示同源：
 *     一枚很宽很扁的椭圆，弧边从画面下沿长上来。
 *
 * 遮罩边缘不写死，而是每帧量一次纸面顶边的位置（--race-edge），
 * 这样揭开的地方与升上来的纸面严丝合缝：不会露缝，也不会提前吃掉画面。
 *
 * 为什么用 JS 而不是 CSS scroll-timeline：
 *   scroll-timeline 在 Safari 上支持不完整，而且这里要同时驱动
 *   面板位移、镜头缩放、缝的亮度、遮罩边缘，JS 更可控也更好降级。
 */

interface RaceChargeProps {
  /** 左边那块（头朝右冲）与右边那块（头朝左冲）的图源。 */
  leftSrc?: string
  rightSrc?: string
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

export function RaceCharge({
  leftSrc = media.chargeHorseLeft,
  rightSrc = media.chargeHorseRight,
}: RaceChargeProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState({ dash: 0, reveal: 0 })

  // 滚动进度 → 对冲进度 + 揭示进度 + 纸面顶边的位置。
  //
  // 报头是 sticky 的：页面滚过「跑道」之前，它一直钉在视口顶。
  // 所以进度要按实测坐标算，而不是按元素自身的位置 ——
  // 否则 sticky 一钉住，rect.top 永远是 0，进度就不动了。
  useEffect(() => {
    const root = frameRef.current
    if (!root) return
    let raf: number | null = null

    function update() {
      raf = null
      const shell = root!.closest<HTMLElement>('.portal-smart__masthead-shell')
      const overview = root!.closest<HTMLElement>('.portal-smart')
        ?.querySelector<HTMLElement>('.portal-smart__overview')
      if (!shell || !overview) return

      const viewport = Math.max(1, window.innerHeight)
      const scrollY = window.scrollY

      // 壳的顶边：报头开始被钉住的那一点。
      const shellTop = shell.getBoundingClientRect().top + scrollY
      // 概览的顶边：纸面开始升上来的那一点。
      const overviewTop = overview.getBoundingClientRect().top + scrollY

      /*
       * 跑道是两屏（.portal-smart__masthead-runway 高 200dvh）：
       *   第一屏 —— 对冲：两匹马从中缝两头跑到一起；
       *   第二屏 —— 揭示：光圈从画面中间长出来，把画面盖成纸面。
       *
       * 两段的分界就是「概览顶边抵达视口底」那一刻，
       * 也就是纸面开始往视口里升的那一刻。
       * 两段都从实测坐标推导，改了布局也不用回来改数字。
       */
      const dashEnd = overviewTop - viewport
      const dash = clamp01((scrollY - shellTop) / Math.max(1, dashEnd - shellTop))
      const reveal = clamp01((scrollY - dashEnd) / viewport)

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

  // 把进度写到整页的根上：下面那节（纸面显影）也要用同一个进度。
  useEffect(() => {
    const host = frameRef.current?.closest<HTMLElement>('.portal-smart')
    if (!host) return
    host.style.setProperty('--race-dash', progress.dash.toFixed(4))
    host.style.setProperty('--race-reveal', progress.reveal.toFixed(4))
    // 缓动（首页 --ease-in 同款：smoothstep）
    const t = progress.reveal
    host.style.setProperty('--race-open', (t * t * (3 - 2 * t)).toFixed(4))
  }, [progress])

  const style = {
    '--race-dash': progress.dash.toFixed(4),
    '--race-reveal': progress.reveal.toFixed(4),
  } as CSSProperties

  return <div className="race-charge" ref={frameRef} style={style} aria-hidden="true">
    {/*
      画面层：两块半屏 + 压暗 + 撞线。
      这一层带柔边光圈遮罩，揭示段里被挖开的地方
      露出下面那层纸面（.portal-smart__iris）。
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

  </div>
}
