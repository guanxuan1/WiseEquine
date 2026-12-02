import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { usePageMetadata } from '../../router/usePageMetadata'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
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
              {heat.results.map(result => <figure key={result.horse + result.rank}
                className="portal-smart__result"
                onPointerEnter={event => {
                  setActive(result)
                  setPointer({ x: event.clientX, y: event.clientY })
                }}
                onPointerMove={event => setPointer({ x: event.clientX, y: event.clientY })}
                onPointerLeave={() => setActive(null)}
              >
                <div className="portal-smart__result-media">
                  <img src={result.photo} alt={result.photoAlt} width="1200" height="675" loading="lazy" />
                  <span className="portal-smart__result-rank">{String(result.rank).padStart(2, '0')}</span>
                  <span className="portal-smart__result-chip">{heat.condition}</span>
                </div>
                <figcaption className="portal-smart__result-body">
                  <p className="portal-smart__result-horse">{result.horse}</p>
                  <p className="portal-smart__result-time"><strong>{result.time}</strong><span>{heat.distance} 米</span></p>
                  <ul className="portal-smart__result-tags">
                    <li>{result.gate} 号门</li>
                    <li>骑师 {result.rider}</li>
                  </ul>
                  <p className="portal-smart__result-note">{result.note}</p>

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
              </figure>)}
            </div>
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

      {/* 四、马匹档案：卡片拼贴 */}
      <section className="portal-smart__horses" id="smart-horses" tabIndex={-1} aria-labelledby="smart-horses-title">
        <h2 id="smart-horses-title" className="portal-smart__section-title">马匹档案</h2>
        <div className="portal-smart__horse-grid">
          {smartHorses.map((horse, index) => {
            const offset = index - (horseTotal - 1) / 2
            return <article key={horse.name} className="portal-smart__horse" style={{
              '--fan-rot': `${(offset * 3.4).toFixed(2)}deg`,
              '--fan-lift': `${(Math.abs(offset) * 9).toFixed(1)}px`,
              '--fan-delay': `${(index * 0.06).toFixed(2)}s`,
            } as CSSProperties}>
              <figure className="portal-smart__horse-photo">
                <img src={horse.photo} alt={horse.photoAlt} width="1200" height="800" loading="lazy" />
                <span className="portal-smart__horse-flag">{horse.breed}</span>
              </figure>
              <div className="portal-smart__horse-body">
                <h3>{horse.name}</h3>
                <dl>
                  <div><dt>品种</dt><dd>{horse.breed}</dd></div>
                  <div><dt>性别</dt><dd>{horse.sex}</dd></div>
                  <div><dt>出生</dt><dd>{horse.birthYear ? `${horse.birthYear} 年` : '—'}</dd></div>
                  <div><dt>毛色</dt><dd>{horse.coat}</dd></div>
                  <div><dt>家系</dt><dd>{horse.family}</dd></div>
                  <div><dt>用途</dt><dd>{horse.use}</dd></div>
                </dl>
                <p className="portal-smart__horse-blood">{horse.bloodline}</p>
                <p className="portal-smart__horse-record">{horse.record}</p>
              </div>
            </article>
          })}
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
