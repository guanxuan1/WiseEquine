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
        // 水平间距：相邻卡中心距 ≈ 卡宽的 52%（落在 40%–55% 区间）
        const spread = 0.378
        const offset = index - axis
        // 抬升：原站每张卡另叠一层 translateY，越靠外抬得越高，
        // 这是折扇顶部散成弧线的原因（纯靠旋转只能得到 31px 的落差）。
        const lift = Math.abs(index - axis) * 40
        // 入场延迟：从中心向外的涟漪
        const delay = Math.abs(index - axis) * 70

        return <article
          key={card.id}
          className="fan-cards__card"
          data-hovered={hovered === index ? 'true' : 'false'}
          style={{
            '--fan-deg': `${deg}deg`,
            '--fan-z': z,
            '--fan-offset': `${(offset * spread).toFixed(4)}`,
            '--fan-lift': `${lift.toFixed(1)}px`,
            '--fan-delay': `${delay}ms`,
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
