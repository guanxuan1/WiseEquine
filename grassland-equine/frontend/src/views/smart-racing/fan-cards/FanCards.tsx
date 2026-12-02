import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import './fan-cards.css'

export interface FanCard {
  id: string
  /** 卡片主标题 */
  title: string
  /** 副标题 */
  subtitle?: string
  /** 一行说明 */
  caption?: string
  /** 图片 */
  image: string
  imageAlt: string
  /** 角标，例如名次 */
  badge?: string
  /** 底部一行数据 */
  meta?: string
}

interface FanCardsProps {
  cards: FanCard[]
  /** 标题，全大写衬线 */
  title: string
  english?: string
}

/** 折扇最多摆 6 张卡，与参考站一致。 */
const MAX_CARDS = 6

/**
 * 折扇卡片组。
 *
 * 几何参数（照 landonorris.com 的 callout-socials 实测值校准）：
 *   · 6 张卡，角度 (i - 2.5) × 8deg → −20° −12° −4° +4° +12° +20°
 *   · 统一 transform-origin: 50% 100% —— 所有卡的底边中心重合于容器底中点，
 *     这就是折扇的共同支点
 *   · 卡宽 clamp(150px, 21vw, 300px)，aspect-ratio 3 / 4.1，圆角 30px
 *   · z-index = 10 − round(|i − 2.5|)，中心卡最高
 *   · 相邻卡中心距 ≈ 卡宽的 47%（叠压约 53%）
 *   · 舞台高度 ≥ 58vh
 *
 * 悬停时的「邻避让」（照原站实测数据反推）：
 *   原站在 callout-socials 上悬停第 2 张时，各卡的位移变化是
 *   左侧 i=1: −49.8px，i=0: 0（已顶到边界）
 *   右侧 i=3: +149.3px，i=4: +85.3px，i=5: +35.6px，i=6: 0
 *   悬停卡自身: 放大 +0.075、上浮 33px、角度不变
 *
 *   即：位移量随「离悬停卡的距离」逐级衰减，越远让得越少，
 *   像波浪一样把扇面推开，为焦点卡腾出空间。
 *   旋转则按距离叠加 0.6°–1.5° 的反向增量，把扇形进一步撑开。
 *
 * 关键点：扇形是「排列」的结果，不是卡片的形状。
 * 因此这里没有给任何卡片加弧形遮罩或扇形裁切，
 * 卡片一律是带圆角的矩形，姿态完全由 transform 决定。
 */
export function FanCards({ cards, title, english }: FanCardsProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)

  // 入场：容器进入视口 25% 时触发
  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    if (!('IntersectionObserver' in window)) {
      setEntered(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setEntered(true)
          observer.disconnect()
        }
      }
    }, { threshold: 0.25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // 只取前 6 张，与参考站的张数一致
  const shown = cards.slice(0, MAX_CARDS)
  const total = shown.length
  const axis = (total - 1) / 2
  // 中文标题不加负字距，104px 下会把字挤在一起
  const isHan = /[一-鿿]/.test(title)

  return <section className="fan-cards" aria-labelledby="fan-cards-title">
    <header className="fan-cards__head">
      <div className="fan-cards__headline">
        <p className="fan-cards__english" lang="en">{english}</p>
        <h2 id="fan-cards-title" className="fan-cards__title" data-script={isHan ? 'han' : 'latin'}>
          {title}
        </h2>
      </div>
      {/* 出场计数：参照站的数字用大号等宽字形 */}
      <p className="fan-cards__count">
        <b>{String(total).padStart(2, '0')}</b>
        <span>匹出赛</span>
      </p>
    </header>

    <div
      ref={wrapRef}
      className="fan-cards__stage"
      data-entered={entered ? 'true' : 'false'}
      onPointerLeave={() => setHovered(null)}
    >
      {shown.map((card, index) => {
        // ③ 角度：以中轴为基准，每张一步 8°
        const deg = (index - axis) * 8
        // ④ z 序：中心最高，向外递减
        const z = 10 - Math.round(Math.abs(index - axis))
        // 水平间距：原站相邻卡中心距 107–147px，卡宽 267–323px，
        // 折算成卡宽百分比约 0.45。
        const spread = 0.42
        const offset = index - axis
        // 抬升：原站每张卡另叠一层 translateY，越靠外抬得越高，
        // 这是折扇顶部散成弧线的原因（纯靠旋转只能得到 31px 的落差）。
        const lift = Math.abs(index - axis) * 40
        // 入场延迟：从中心向外的涟漪
        const delay = Math.abs(index - axis) * 70
        /*
         * 透视缩放：原站每张卡宽度不同（中心 267px、最外 323px），
         * 这是扇形「纵深」的来源 —— 越靠边的卡看起来更大、越近。
         *
         * 这里用「调整布局宽度」而不是 scale()：
         * scale 会让渲染宽度超出布局宽度 63%，导致相邻卡重叠过深、
         * 外侧卡还会被推出视口。改成 width 后布局宽度 = 渲染宽度，
         * 几何自洽，transform 的百分比基准也跟着变准。
         */
        const perspective = 1 + Math.pow(Math.abs(offset), 1.15) * 0.075

        /* ---------------------------------------------------------------
         * 邻避让：算出每张卡在「有悬停」时该让开多远、让开多少角度。
         *
         * 原站实测（悬停 idx2，各卡的 Δtx / Δdeg）：
         *   左侧 d=1: −49.8px  Δdeg −1.5°   |  d=2: 0（已抵边界）
         *   右侧 d=1: +149.3px Δdeg +1.5°   |  d=2: +85.3px Δdeg +1.0°
         *         d=3: +35.6px  Δdeg +0.75°  |  d=4: 0（已抵边界）
         *   焦点卡: 上浮 33px、放大 0.075、角度不变、z 置顶
         *
         * 避让量直接用原站实测的像素值，桌面端可与原站逐像素对齐。
         * 左右不对称是原站本来的样子：左侧只让半卡宽，因为左边更挤。
         * 窄屏由 CSS 的 --fan-dodge-scale 统一缩放（见 fan-cards.css）。
         * --------------------------------------------------------------- */
        const active = hovered !== null
        const dist = hovered === null ? 0 : Math.abs(index - hovered)
        const isLeft = hovered !== null && index < hovered
        // 右侧避让曲线（px）：照原站 149→85→36→0 反推
        const RIGHT_DODGE = [149, 85, 36, 0]
        // 左侧避让曲线（px）：原站左侧只让到 d=1 就抵到边界
        const LEFT_DODGE = [50, 0]
        const dodgeAmount = active && dist > 0
          ? (isLeft ? (LEFT_DODGE[dist - 1] ?? 0) : (RIGHT_DODGE[dist - 1] ?? 0))
          : 0
        // 避让方向：左侧为负（左移），右侧为正（右移）
        const dodgeX = dodgeAmount === 0 ? 0 : (isLeft ? -dodgeAmount : dodgeAmount)
        // 额外旋转：左侧逆时针、右侧顺时针，随距离衰减
        const dodgeDeg = active && dist > 0
          ? (isLeft ? -1 : 1) * Math.min(1.6, 1.6 / Math.pow(dist, 0.7))
          : 0
        // 焦点卡的上浮与放大（照原站：上浮 33px，净放大 0.075）
        const focusLift = hovered === index ? 33 : 0
        // 焦点卡的 z 序要压过所有人
        const zIndex = hovered === index ? 99 : z

        const side = hovered === null
          ? 'none'
          : index === hovered
            ? 'focus'
            : index < hovered ? 'left' : 'right'

        return <article
          key={card.id}
          className="fan-cards__card"
          data-hovered={hovered === index ? 'true' : 'false'}
          data-side={side}
          style={{
            '--fan-deg': `${deg}deg`,
            '--fan-z': zIndex,
            '--fan-offset': `${(offset * spread).toFixed(4)}`,
            '--fan-lift': `${lift.toFixed(1)}px`,
            '--fan-delay': `${delay}ms`,
            // 避让量直接注入自定义属性，CSS 只负责插值
            '--fan-dodge-x': `${dodgeX.toFixed(1)}px`,
            '--fan-dodge-deg': `${dodgeDeg.toFixed(2)}deg`,
            '--fan-focus-lift': `${focusLift}px`,            // 透视：靠调整布局宽度实现纵深，布局宽 = 渲染宽，几何自洽
            '--fan-card-scale': perspective.toFixed(4),
            // 焦点卡的交互放大（临时超出布局宽度，与原站一致）
            '--fan-focus-scale': hovered === index ? '1.075' : '1',
          } as CSSProperties}
          onPointerEnter={() => setHovered(index)}
        >
          <figure className="fan-cards__media">
            <img src={card.image} alt={card.imageAlt} width="1200" height="1640" loading="lazy" />
          </figure>

          <div className="fan-cards__body">
            {card.badge && <span className="fan-cards__badge">{card.badge}</span>}
            <h3 className="fan-cards__card-title">{card.title}</h3>
            {card.subtitle && <p className="fan-cards__card-subtitle">{card.subtitle}</p>}
            {card.meta && <p className="fan-cards__card-meta">{card.meta}</p>}
            {card.caption && <p className="fan-cards__card-caption">{card.caption}</p>}
          </div>
        </article>
      })}
    </div>
  </section>
}
