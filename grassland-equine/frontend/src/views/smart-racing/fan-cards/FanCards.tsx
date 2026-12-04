import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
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
  /**
   * 点开某张卡时调用。
   *
   * 给了这个回调，卡片就变成可点的（role=button + 键盘可达），
   * 用来把成绩档案接到跑姿分析弹框上；
   * 不给就还是纯展示。
   */
  onSelect?: (card: FanCard, index: number) => void
  /** 卡片右上角的一行小字，比如「点开看跑姿」 */
  hint?: string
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
export function FanCards({ cards, title, english, onSelect, hint }: FanCardsProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  /*
   * 窄屏时折扇要收窄：转角与横向间距都要跟着缩，
   * 否则最外两张卡会被挤出视口。
   * 断点与 fan-cards.css 里的媒体查询保持一致。
   */
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    if (!('matchMedia' in window)) return
    const mq = window.matchMedia('(max-width: 44rem)')
    const sync = () => setCompact(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  // 转角步长：桌面 6.5°/张，窄屏收到 4.5°/张
  const degStep = compact ? 0.7 : 1
  // 横向间距：窄屏收到 72%
  const spreadScale = compact ? 0.72 : 1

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

  /*
   * stage 上的指针移动：按事件落点判定焦点卡。
   * 落在卡上 → 聚焦该卡；落在空白（含内边距）→ 清空焦点。
   * 用 data-index 标记，避免依赖 DOM 顺序或闭包里的 index。
   */
  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null
    const card = target?.closest?.('[data-fan-index]') as HTMLElement | null
    if (!card) {
      if (hovered !== null) setHovered(null)
      return
    }
    const index = Number(card.dataset.fanIndex)
    if (Number.isInteger(index) && index !== hovered) setHovered(index)
  }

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

    {hint && <p className="fan-cards__hint">{hint}</p>}

    <div
      ref={wrapRef}
      className="fan-cards__stage"
      data-entered={entered ? 'true' : 'false'}
      /*
       * 悬停态的进出统一在 stage 上判定：
       *   · pointermove 时看指针落在哪张卡上 → 设焦点
       *   · 指针离开 stage → 清空焦点
       *
       * 为什么不用卡上的 onPointerEnter/onPointerLeave：
       *   ① 卡与卡重叠 40%+，指针移到相邻卡时事件顺序不可靠；
       *   ② 焦点卡上浮放大会改变几何，指针下方的元素随之变化，
       *      而元素变化不会重新触发 enter，导致焦点卡"卡住"不放手；
       *   ③ stage 有左右内边距，指针移到内边距（不在任何卡上）时
       *      stage 的 leave 不触发，悬停态会残留 —— 这正是「鼠标移开
       *      卡片后效果不消失」的原因。
       * 改成在 stage 上按坐标判定，这三种情况都能正确收敛到「无焦点」。
       */
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => setHovered(null)}
    >
      {shown.map((card, index) => {
        // ③ 角度：以中轴为基准，每张一步 6.5deg → −16.25° … +16.25°
        // 转角比原站的 ±21° 小：我们的卡更高，同角度会把卡顶甩得更高，
        // 那样即使下沉也难做出凸形，还会把整组拉出舞台框架。
        //
        // 转角与间距都随视口收窄（degStep / spreadScale），
        // 否则窄屏最外卡会被挤出视口。
        const deg = (index - axis) * 6.5 * degStep
        const spread = 0.66 * spreadScale
        // ④ z 序：中心最高，向外递减
        const z = 10 - Math.round(Math.abs(index - axis))
        const offset = index - axis
        /*
         * 抬升：所有卡底边对齐（bottom: 0），靠 translateY 把中心卡抬到最高，
         * 外侧卡抬得少 —— 顶部轮廓自然散成一条**外凸**的弧线。
         *
         * 原站实测各卡顶部 y = 252 / 194 / 146 / 127（中心最高，凸形）；
         * 原站正是靠 translateY 取正值把外侧卡往下推，抵消 ±21° 旋转的甩高。
         *
         * 注意：绕「底边中心」旋转时卡顶会被甩起来，卡越高甩得越高，
         * 所以转角必须配合卡高一起定 —— 这里用 ±6.5°/张（比原站的 ±21° 小）。
         *
         * lift = 中心卡的抬升量 − 随位置递减的部分，
         * 递减量经浏览器实测标定：顶部落差约 58px，与原站同向。
         */
        /*
         * 抬升：中心卡抬得最高，外侧卡依次降低 ——
         * 顶部轮廓因此是外凸的弧线。
         *
         * 原站实测（顶边 / 底边）：
         *   i=0  252 / 664   i=1  194 / 634   i=2  146 / 609
         *   i=3  127 / 594   i=4  146 / 609   i=5  194 / 634   i=6  252 / 664
         * 可见原站的底边本来就不齐平（外侧低 70px），
         * 顶边则是中心最高（凸形）。
         * 这两件事同时成立，靠的是「统一卡高 + translateY 递减 + 旋转」。
         */
        const lift = 160 - Math.abs(offset) * 40
        // 入场延迟：从中心向外的涟漪
        const delay = Math.abs(index - axis) * 70
        /*
         * 扇片的形状（照原站实测）：
         *   原站各卡高宽比 = 1.749 / 1.538 / 1.392 / 1.276（中心→最外）
         *   渲染宽度 267 / 301 / 316 / 323px —— 都是细长款。
         *
         * ratio 给的是「高宽比」，中心 1.75、最外 1.28：
         *   中心窄而高、最外宽而扁，跟真折扇一样。
         *   之前用 1.283 起头（接近方形），看着就太宽了。
         */
        const perspective = 1 + Math.pow(Math.abs(offset), 1.15) * 0.032
        const ratio = 1.75 - Math.pow(Math.abs(offset), 1.1) * 0.115

        /* ---------------------------------------------------------------
         * 邻避让：算出每张卡在「有悬停」时该让开多远、让开多少角度。
         *
         * 原站实测（悬停 idx2，各卡的 Δtx / Δdeg）：
         *   左侧 d=1: −49.8px  Δdeg −1.5°   |  d=2: 0（已抵边界）
         *   右侧 d=1: +149.3px Δdeg +1.5°   |  d=2: +85.3px Δdeg +1.0°
         *         d=3: +35.6px  Δdeg +0.75°  |  d=4: 0（已抵边界）
         *   焦点卡: 上浮 33px、放大 0.075、角度不变、z 置顶
         *   （原站的 0.075 太小、焦点卡几乎看不出来，
         *     这里放大到 0.18 + 上浮 56px，让它完整浮出扇面）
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
        /*
         * 焦点卡的上浮与放大。
         *
         * 参考站实测（悬停 idx2）：
         *   焦点卡 scale 0.9276 → 1.0019 —— 注意不是「在 0.9276 基础上再放大」，
         *   而是**回到中心卡的尺寸**（中心卡 scale = 1.0）。
         *   焦点卡 ty 17.3 → −16（上浮 33px）。
         *
         * 也就是说：焦点卡在扇面里本就被缩小过，悬停时把它「还原」成
         * 中心卡的尺寸并抬起 —— 视觉上它就最醒目。
         * 我之前用 scale(1.18) 是在已缩小的卡上再放大 18%，
         * 跟原站不是一回事，而且会把卡撑出扇面。
         *
         * 这里照原站：焦点卡的缩放系数取「中心卡的 1.0」，
         * 即 --fan-card-scale 之外再乘一个 focusScale。
         */
        const focusLift = hovered === index ? 33 : 0

        const side = hovered === null
          ? 'none'
          : index === hovered
            ? 'focus'
            : index < hovered ? 'left' : 'right'

        return <article
          key={card.id}
          className="fan-cards__card"
          data-fan-index={index}
          data-hovered={hovered === index ? 'true' : 'false'}
          data-side={side}
          data-actionable={onSelect ? 'true' : 'false'}
          role={onSelect ? 'button' : undefined}
          tabIndex={onSelect ? 0 : undefined}
          aria-label={onSelect ? `${card.title}，点开查看跑姿分析` : undefined}
          onClick={onSelect ? () => onSelect(card, index) : undefined}
          onKeyDown={onSelect ? event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onSelect(card, index)
            }
          } : undefined}
          style={{
            '--fan-deg': `${deg}deg`,
            // z 序保持不变：悬停不改变上下覆盖次序。
            // 焦点卡的完整可见靠邻居被推开实现（原站实测 Δz 全为 0），
            // 提 z-index 会让焦点卡整体浮到最上层，破坏原有的层叠关系。
            '--fan-z': z,
            '--fan-offset': `${(offset * spread).toFixed(4)}`,
            '--fan-lift': `${lift.toFixed(1)}px`,
            '--fan-delay': `${delay}ms`,
            // 避让量直接注入自定义属性，CSS 只负责插值
            '--fan-dodge-x': `${dodgeX.toFixed(1)}px`,
            '--fan-dodge-deg': `${dodgeDeg.toFixed(2)}deg`,
            '--fan-focus-lift': `${focusLift}px`,
            // 透视：靠调整布局宽度实现纵深，布局宽 = 渲染宽，几何自洽
            '--fan-card-scale': perspective.toFixed(4),
            // 高宽比：外侧卡更扁（照原站 1.749 → 1.276）
            '--fan-card-ratio': ratio.toFixed(4),
            // 焦点卡的交互放大：还原成中心卡的尺寸（原站 0.9276 → 1.0）
            '--fan-focus-scale': hovered === index ? '1.08' : '1',
          } as CSSProperties}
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
