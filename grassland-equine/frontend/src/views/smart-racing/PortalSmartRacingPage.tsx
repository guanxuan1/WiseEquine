import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { usePageMetadata } from '../../router/usePageMetadata'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { ViewportFilm } from '../../features/portal/components/viewport-film/ViewportFilm'
import { media } from '../../features/portal/content/home'
import type { SmartResult } from '../../features/portal/content/smart-racing'
import {
  smartChapters,
  smartEvents,
  smartHorses,
  smartSeasons,
  smartStats,
  smartStoryMeta,
  smartTopSpeed,
} from '../../features/portal/content/smart-racing'
import './smart-racing.css'
import './smart-racing-horses.css'

interface Pointer {
  x: number
  y: number
}

/** 页内四个板块。成绩、专题、档案一次读完，不再互相遮挡。 */
const sections = [
  { id: 'smart-overview', num: '01', label: '赛事概览' },
  { id: 'smart-results', num: '02', label: '赛事成绩' },
  { id: 'smart-story', num: '03', label: '赛事专题' },
  { id: 'smart-horses', num: '04', label: '马匹档案' },
]

/**
 * 折扇的抬起量：以整排中点为轴，越靠两端抬得越高。
 * 这样一排成绩单就真的像一把展开的扇子，而不是齐平的方块。
 */
function fanLift(index: number, total: number): number {
  if (total <= 1) return 0
  const center = (total - 1) / 2
  const distance = Math.abs(index - center) / center
  return Math.round(distance * 2.6 * 100) / 100
}

/** 折扇的旋转量：同样以中点为轴，两侧向外撇开。 */
function fanRotate(index: number, total: number): number {
  if (total <= 1) return 0
  const center = (total - 1) / 2
  const offset = index - center
  return Math.round(offset * 1.15 * 100) / 100
}

/** 滚动到哪一块，顶部导航就亮哪一块。 */
function useActiveSection() {
  const [active, setActive] = useState(sections[0].id)
  useEffect(() => {
    let frame: number | null = null
    function update() {
      frame = null
      const line = Math.max(120, window.innerHeight * .3)
      let current = sections[0].id
      for (const section of sections) {
        const node = document.getElementById(section.id)
        if (node && node.getBoundingClientRect().top <= line) current = section.id
      }
      setActive(current)
    }
    function queue() {
      if (frame === null) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
  return active
}

export default function PortalSmartRacingPage() {
  usePageMetadata('智慧赛事｜内蒙古马业', '马匹成绩、赛段计时、赛事专题与马匹档案。')

  const activeSection = useActiveSection()
  const [active, setActive] = useState<SmartResult | null>(null)
  const [pointer, setPointer] = useState<Pointer>({ x: 0, y: 0 })

  const horseTotal = smartHorses.length

  return <>
    <a className="skip" href="#smart-results">跳至赛事成绩</a>
    <PortalHeader />
    <main className="portal-smart">
      {/* 报头：像杂志封面一样，先把赛事名称立住。 */}
      <header className="portal-smart__masthead">
        <img className="portal-smart__masthead-photo" src={media.racing} alt="" width="1200" height="675" fetchPriority="high" />
        <div className="portal-smart__masthead-film">
          <ViewportFilm src={media.racingLoop} poster={media.racingPoster} alt="" priority
            title="赛马实况：骏马在草原赛道上全力奔驰" />
        </div>
        <div className="portal-smart__masthead-type">
          <p className="portal-smart__kicker">内蒙古马业 · 数据频道</p>
          <h1>智慧赛事</h1>
          <p className="portal-smart__english" lang="en">{smartStoryMeta.english}</p>
          <p className="portal-smart__subtitle">{smartStoryMeta.subtitle}，把每一场的分组、距离、赛段用时和冲线成绩放在同一页上。</p>
        </div>
      </header>

      {/* 顶部导航：四个板块一页读完，滚动时自动高亮。 */}
      <nav className="portal-smart__rail" aria-label="智慧赛事板块导航">
        {sections.map(section => <a key={section.id} href={`#${section.id}`}
          className="portal-smart__rail-item"
          aria-current={activeSection === section.id ? 'true' : undefined}>
          <span className="portal-smart__rail-num">{section.num}</span>
          <span className="portal-smart__rail-label">{section.label}</span>
        </a>)}
      </nav>

      {/* 一、赛事概览：统计卡与赛季索引。 */}
      <section className="portal-smart__overview" id="smart-overview" tabIndex={-1} aria-labelledby="smart-overview-title">
        <h2 id="smart-overview-title" className="portal-smart__section-title">赛事概览</h2>
        <div className="portal-smart__stats" aria-label="赛事数据概览">
          {smartStats.map(stat => <div key={stat.label} className="portal-smart__stat">
            <p className="portal-smart__stat-label">{stat.label}</p>
            <p className="portal-smart__stat-value"><strong>{stat.value}</strong><span>{stat.unit}</span></p>
            <p className="portal-smart__stat-note">{stat.note}</p>
          </div>)}
        </div>

        <div className="portal-smart__season-grid">
          {smartSeasons.map(season => {
            const events = smartEvents.filter(event => season.eventIds.includes(event.id))
            return <article key={season.year} className="portal-smart__season">
              <p className="portal-smart__season-year">{season.year}</p>
              <p className="portal-smart__season-note">{season.note}</p>
              <ul>
                {events.map(event => <li key={event.id}>
                  <Link to={`#event-${event.id}`}>{event.name}</Link>
                  <span>{event.venue} · {event.heats.length} 场</span>
                </li>)}
              </ul>
            </article>
          })}
        </div>
      </section>

      {/* 二、赛事成绩 */}
      <section className="portal-smart__events" id="smart-results" tabIndex={-1} aria-labelledby="smart-results-title">
        <h2 id="smart-results-title" className="portal-smart__section-title">赛事成绩</h2>
        {smartEvents.map(event => <article key={event.id} id={`event-${event.id}`} className="portal-smart__event"
          aria-labelledby={`event-${event.id}-title`}>
          <header className="portal-smart__event-head">
            <div>
              <p className="portal-smart__event-date">
                <time dateTime={event.date}>{event.date}</time>
                <span>{event.venue}</span>
                <span>{event.status}</span>
              </p>
              <h3 id={`event-${event.id}-title`}>{event.name}</h3>
              <p className="portal-smart__event-english" lang="en">{event.english}</p>
            </div>
            <p className="portal-smart__event-source">资料出处：{event.source}</p>
          </header>

          {event.heats.map(heat => <section key={heat.id} className="portal-smart__heat" aria-label={`${heat.label} ${heat.className}`}>
            <div className="portal-smart__heat-meta">
              <p className="portal-smart__heat-label">{heat.label}</p>
              <dl>
                <div><dt>组别</dt><dd>{heat.className}</dd></div>
                <div><dt>途程</dt><dd>{heat.distance} 米</dd></div>
                <div><dt>场地</dt><dd>{heat.condition}</dd></div>
                <div><dt>出赛</dt><dd>{heat.starters} 匹</dd></div>
              </dl>
            </div>

            <div className="portal-smart__results">
              {heat.results.map((result, index) => <figure key={result.horse + result.rank}
                className="portal-smart__result"
                style={{
                  // 折扇的错落：以整排中点为轴，两侧依次抬高，越靠边越高。
                  '--fan-lift': `${fanLift(index, heat.results.length)}rem`,
                  '--fan-rot': `${fanRotate(index, heat.results.length)}deg`,
                  '--fan-delay': `${(index % 4) * 0.05}s`,
                } as CSSProperties}
                onPointerEnter={event => {
                  setActive(result)
                  setPointer({ x: event.clientX, y: event.clientY })
                }}
                onPointerMove={event => setPointer({ x: event.clientX, y: event.clientY })}
                onPointerLeave={() => setActive(null)}
              >
                {/* 穹顶照片：椭圆裁切的顶部大圆弧，就是参考站的卡片弧度。
                    悬停时 clip 从上方打开，像一扇扇展开的折扇。
                    frame 只负责定位与比例，media 负责裁切。 */}
                <div className="portal-smart__result-media-frame">
                  <div className="portal-smart__result-media">
                    <img src={result.photo} alt={result.photoAlt} width="1200" height="675" loading="lazy" />
                    <div className="portal-smart__result-dome" aria-hidden="true" />
                    <div className="portal-smart__result-overlay" aria-hidden="true">
                      <ul className="portal-smart__result-tags">
                        <li>{result.gate} 号门</li>
                        <li>骑师 {result.rider}</li>
                        <li>{heat.condition}</li>
                      </ul>
                      <p className="portal-smart__result-note">{result.note}</p>
                    </div>
                  </div>

                  {/* 名次角标在裁切层之外，因此不会被穹顶切掉。 */}
                  <span className="portal-smart__result-rank">{String(result.rank).padStart(2, '0')}</span>
                </div>

                <figcaption className="portal-smart__result-body">
                  <p className="portal-smart__result-horse">{result.horse}</p>
                  <p className="portal-smart__result-time"><strong>{result.time}</strong><span>{heat.distance} 米</span></p>

                  {result.splits.length > 0 && <div className="portal-smart__splits">
                    <p className="portal-smart__splits-title">赛段分段计时</p>
                    <ol>
                      {result.splits.map((split, index) => <li key={split.name}>
                        <span className="portal-smart__split-name">{split.name}</span>
                        <span className="portal-smart__split-range">{split.fromM}–{split.toM} 米</span>
                        <span className="portal-smart__split-bar" aria-hidden="true">
                          <i style={{
                            '--split-speed': `${(split.speed / smartTopSpeed) * 100}%`,
                            '--split-delay': `${index * 0.09}s`,
                          } as CSSProperties} />
                        </span>
                        <span className="portal-smart__split-speed">{split.speed.toFixed(1)} 千米/小时</span>
                      </li>)}
                    </ol>
                  </div>}
                </figcaption>
              </figure>)}            </div>
          </section>)}
        </article>)}
      </section>

      {/* 三、赛事专题：完整的「奔向终点」正文，一节不少。 */}
      <section className="portal-smart__story" id="smart-story" tabIndex={-1} aria-labelledby="smart-story-title">
        <header className="portal-smart__story-head">
          <p className="portal-smart__story-english" lang="en">{smartStoryMeta.english}</p>
          <h2 id="smart-story-title">{smartStoryMeta.title}</h2>
          <p className="portal-smart__story-subtitle">{smartStoryMeta.subtitle}</p>
          <p className="portal-smart__story-intro">{smartStoryMeta.intro}</p>
        </header>

        <div className="portal-smart__story-body">
          <nav className="portal-smart__story-toc" aria-label="专题目录">
            <p className="portal-smart__story-toc-title">篇内目录</p>
            <ol>
              {smartChapters.map((chapter, index) => <li key={chapter.id}>
                <a href={`#chapter-${chapter.id}`}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{chapter.title}
                </a>
              </li>)}
            </ol>
          </nav>

          <div className="portal-smart__story-text">
            {smartChapters.map(chapter => {
              const related = chapter.eventIds
                ? smartEvents.filter(event => chapter.eventIds?.includes(event.id))
                : []
              return <section key={chapter.id} id={`chapter-${chapter.id}`} className="portal-smart__chapter"
                aria-labelledby={`chapter-${chapter.id}-title`}>
                {chapter.kicker && <p className="portal-smart__chapter-kicker">{chapter.kicker}</p>}
                <h3 id={`chapter-${chapter.id}-title`}>{chapter.title}</h3>
                {chapter.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}

                {/* 引用的赛事成绩单：与上方「赛事成绩」同源，这里只做交叉引用。 */}
                {related.length > 0 && <div className="portal-smart__chapter-links">
                  {related.map(event => <Link key={event.id} to={`#event-${event.id}`}
                    className="portal-smart__chapter-link">
                    <span>查看完整成绩单</span>
                    <strong>{event.name}</strong>
                    <em>{event.venue} · {event.date}</em>
                  </Link>)}
                </div>}

                {chapter.plate && <figure className="portal-smart__chapter-plate">
                  <img src={chapter.plate.src} alt={chapter.plate.alt} loading="lazy" />
                  <figcaption>{chapter.plate.caption}<span>{chapter.plate.credit ?? 'AI 场景示意'}</span></figcaption>
                </figure>}

                {chapter.sources.length > 0 && <aside className="portal-smart__chapter-sources" aria-label={`${chapter.title}的资料出处`}>
                  <span>资料出处</span>
                  <ul>{chapter.sources.map(source =>
                    <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul>
                </aside>}
              </section>
            })}
          </div>
        </div>
      </section>

      {/* 四、马匹档案：四列档案卡 + 血统横滚带 */}
      <section className="portal-smart__horses" id="smart-horses" tabIndex={-1} aria-labelledby="smart-horses-title">
        <header className="portal-smart__horses-head">
          <div>
            <p className="portal-smart__horses-kicker">Pedigree Archive</p>
            <h2 id="smart-horses-title" className="portal-smart__horses-title">马匹档案</h2>
          </div>
          <p className="portal-smart__horses-count">
            <b>{String(horseTotal).padStart(2, '0')}</b> 匹在册
          </p>
        </header>

        {/* 牌堆栅格：四列，每列按参考站的 0 / 66.67 / 133.33 / 200 步进错落 */}
        <div className="portal-smart__horse-grid">
          {smartHorses.map((horse, index) => {
            // 参考站实测的错落步进：0 → 66.67 → 133.33 → 200（步长 66.67px）
            const rise = (index % 4) * 66.67
            return <article key={horse.name} className="portal-smart__horse"
              style={{ '--deck-rise': `${rise.toFixed(2)}px` } as CSSProperties}>
              <div className="portal-smart__horse-inner">
                <figure className="portal-smart__horse-photo">
                  <img src={horse.photo} alt={horse.photoAlt} width="1200" height="1200" loading="lazy" />
                </figure>

                {/* 描边框：对应参考站的 is-base / is-overlay 两层 */}
                <svg className="portal-smart__horse-frame" viewBox="0 0 407 411" fill="none"
                  xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="none">
                  <path d="M8 .5h390.89a7.5 7.5 0 0 1 7.5 7.5v356.983a7.5 7.5 0 0 1-7.5 7.5H263.329a23.5 23.5 0 0 0-18.375 8.849l-16.499 20.695a22.5 22.5 0 0 1-17.593 8.473H8A7.5 7.5 0 0 1 .5 403V8A7.5 7.5 0 0 1 8 .5Z"
                    stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>

                <span className="portal-smart__horse-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="portal-smart__horse-flag">{horse.breed}</span>

                {/* 常态压字：马名与血统 */}
                <div className="portal-smart__horse-caption">
                  <h3>{horse.name}</h3>
                  <p className="portal-smart__horse-blood">{horse.bloodline}</p>
                </div>

                {/* 悬停浮出的档案面板：对应参考站的 is-overlay 框 */}
                <div className="portal-smart__horse-overlay">
                  <dl>
                    <div><dt>性别</dt><dd>{horse.sex}</dd></div>
                    <div><dt>出生</dt><dd>{horse.birthYear ? `${horse.birthYear}` : '—'}</dd></div>
                    <div><dt>毛色</dt><dd>{horse.coat}</dd></div>
                    <div><dt>用途</dt><dd>{horse.use}</dd></div>
                    <div><dt>家系</dt><dd>{horse.family}</dd></div>
                    <div><dt>记录</dt><dd>{horse.use}</dd></div>
                  </dl>
                  <p className="portal-smart__horse-record">{horse.record}</p>
                </div>
              </div>

              {/* 向左伸出的标签：对应参考站 .helmet-grid-extender */}
              <p className="portal-smart__horse-extender">{horse.name}</p>
            </article>
          })}
        </div>

        {/* 血统横滚带：照参考站的 30s linear infinite 节奏 */}
        <div className="portal-smart__horse-marquee" aria-hidden="true">
          {[0, 1].map(copy => <div key={copy} className="portal-smart__horse-marquee-track">
            {smartHorses.map(horse => <span key={`${copy}-${horse.name}`} className="portal-smart__horse-marquee-item">
              <i>{horse.sex}</i>{horse.name}<em className="portal-smart__horse-marquee-sep">/</em>
            </span>)}
          </div>)}
        </div>
      </section>
    </main>

    {/* 跟随指针的大图卡：仿 Lando Norris 站 hover 时浮出的肖像卡。 */}
    {active && <div className="portal-smart__cursor-card" aria-hidden="true"
      style={{ '--cursor-x': `${pointer.x}px`, '--cursor-y': `${pointer.y}px` } as CSSProperties}>
      <img src={active.photo} alt="" width="1200" height="675" />
      <span className="portal-smart__cursor-rank">{String(active.rank).padStart(2, '0')}</span>
      <span className="portal-smart__cursor-horse">{active.horse}</span>
    </div>}

    <PortalFooter />
  </>
}
