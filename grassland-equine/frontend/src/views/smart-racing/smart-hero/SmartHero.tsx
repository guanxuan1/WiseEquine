import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { smartStats } from '../../../features/portal/content/smart-racing'
import './smart-hero.css'

/**
 * 首屏影像墙用的场景示意。
 * 这些图不对应某一场公开赛的实拍，只用来交代赛场、马匹和牧养动作。
 * 取景焦点按竖幅裁切留住主体：马头、骑手或量尺。
 */
const columns: { src: string; pos: string }[][] = [
  [
    { src: '/media/meadow.webp', pos: 'center 46%' },
    { src: '/media/dusk.webp', pos: 'center 62%' },
    { src: '/media/grazing.webp', pos: 'center 52%' },
  ],
  [
    { src: '/media/white-herd.webp', pos: 'center 40%' },
    { src: '/media/breed-field-poster.webp', pos: 'center 42%' },
    { src: '/media/racing-loop.webp', pos: 'center 45%' },
  ],
  [
    { src: '/media/gallop.webp', pos: '78% 52%' },
    { src: '/media/grooming.webp', pos: '42% 48%' },
    { src: '/media/hooves.webp', pos: 'center 55%' },
  ],
  [
    { src: '/media/charge-horse-left.webp', pos: '70% 40%' },
    { src: '/media/field-check.webp', pos: 'center 42%' },
    { src: '/media/paddock.webp', pos: '28% 46%' },
  ],
  [
    { src: '/media/charge-horse-right.webp', pos: '36% 46%' },
    { src: '/media/horses/horse-01.webp', pos: '42% 48%' },
    { src: '/media/bridle.webp', pos: '22% 42%' },
  ],
]

const figures = [
  { value: smartStats[0].value, label: '个场次' },
  { value: smartStats[1].value, label: '匹冠军' },
  { value: smartStats[3].value, label: '匹建档' },
]

const chapters = [
  { href: '#smart-overview', label: '赛事概况' },
  { href: '#smart-gait-entry', label: '跑姿分析' },
  { href: '#smart-scene', label: '超现场' },
]

export function SmartHero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle('is-off', !entry.isIntersecting)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return <section className="smart-hero" id="smart-hero" ref={root} aria-labelledby="smart-hero-title">
    <div className="smart-hero__bg" aria-hidden="true">
      <div className="smart-hero__wall">
        {columns.map((shots, index) => <div
          key={shots[0].src}
          className="smart-hero__col"
          style={{ '--wall-duration': `${18 + index * 4}s` } as CSSProperties}>
          {[0, 1].map(copy => shots.map((shot, shotIndex) => {
            const next = shots[(shotIndex + 1) % shots.length]
            return <span
              className="smart-hero__tile"
              key={`${copy}-${shot.src}`}
              style={{ '--cycle': `${8 + shotIndex * 1.4}s`, '--cycle-delay': `${-(index * 1.1 + shotIndex * 2.4)}s` } as CSSProperties}>
              <img src={shot.src} alt="" width="540" height="960" decoding="async" draggable={false}
                style={{ objectPosition: shot.pos }} />
              <img className="is-next" src={next.src} alt="" width="540" height="960" decoding="async" draggable={false}
                style={{ objectPosition: next.pos }} />
            </span>
          }))}
        </div>)}
      </div>
    </div>

    <div className="smart-hero__in">
      <p className="smart-hero__kicker" style={{ '--d': '120ms' } as CSSProperties}>
        <span>内蒙古马业</span>
        <span lang="en">Smart racing</span>
      </p>
      <h1 id="smart-hero-title" className="smart-hero__title">
        <span className="smart-hero__line">
          <span className="smart-hero__rise" style={{ '--d': '220ms' } as CSSProperties}>智慧赛事</span>
        </span>
        <span className="smart-hero__line">
          <span className="smart-hero__title-em">看完这一程。</span>
        </span>
      </h1>
      <p className="smart-hero__lead" style={{ '--d': '600ms' } as CSSProperties}>
        一场的分组、途程和名次放在一起。<br />
        点开其中一匹，顺着它这一程往下看。
      </p>
      <p className="smart-hero__note" style={{ '--d': '680ms' } as CSSProperties}>背后的画面会轮换着播，是场景或生成影像，不是某一场的实拍。</p>

      <div className="smart-hero__bar">
        <div className="smart-hero__actions" style={{ '--d': '740ms' } as CSSProperties}>
          <a className="smart-hero__go" href="#smart-overview">
            从成绩看起
            <svg className="smart-hero__arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9M8.5 4.2 12.4 8 8.5 11.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a className="smart-hero__talk" href="#smart-scene">
            <i className="smart-hero__dot" aria-hidden="true" />
            看赛场画面
          </a>
        </div>
        <ul className="smart-hero__stats" style={{ '--d': '880ms' } as CSSProperties}>
          {figures.map(figure => <li key={figure.label}>
            <b>{figure.value}</b>
            <span>{figure.label}</span>
          </li>)}
        </ul>
      </div>
    </div>

    <nav className="smart-hero__rail" aria-label="本页章节" style={{ '--d': '1020ms' } as CSSProperties}>
      <a href="#smart-hero" aria-current="page">智慧赛事</a>
      <span className="smart-hero__rail-side">
        {chapters.map(chapter => <a key={chapter.label} href={chapter.href}>{chapter.label}</a>)}
      </span>
    </nav>
  </section>
}
