import { Link } from 'react-router-dom'
import { usePageMetadata } from '../../router/usePageMetadata'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { media } from '../../features/portal/content/home'
import {
  smartEvents,
  smartHorses,
  smartSeasons,
  smartStats,
  smartTopSpeed,
} from '../../features/portal/content/smart-racing'
import './smart-racing.css'

export default function PortalSmartRacingPage() {
  usePageMetadata('智慧赛事｜内蒙古马业', '马匹成绩、赛段计时与赛事档案。')

  return <>
    <a className="skip" href="#smart-results">跳至赛事成绩</a>
    <PortalHeader />
    <main className="portal-smart">
      {/* 报头：像杂志封面一样，先把赛事名称和年份立住。 */}
      <header className="portal-smart__masthead">
        <img className="portal-smart__masthead-photo" src={media.racing} alt="" width="1200" height="675" fetchPriority="high" />
        <div className="portal-smart__masthead-type">
          <p className="portal-smart__kicker">内蒙古马业 · 数据频道</p>
          <h1>智慧赛事</h1>
          <p className="portal-smart__english" lang="en">Smart Racing</p>
          <p className="portal-smart__subtitle">把每一场的分组、距离、赛段用时和冲线成绩放在同一张成绩单上。</p>
        </div>
      </header>

      {/* 关键数据条：四个数字，像赛季统计卡。 */}
      <section className="portal-smart__stats" aria-label="赛事数据概览">
        {smartStats.map(stat => <div key={stat.label} className="portal-smart__stat">
          <p className="portal-smart__stat-label">{stat.label}</p>
          <p className="portal-smart__stat-value"><strong>{stat.value}</strong><span>{stat.unit}</span></p>
          <p className="portal-smart__stat-note">{stat.note}</p>
        </div>)}
      </section>

      {/* 赛季索引：像杂志的目录页，左右两栏。 */}
      <section className="portal-smart__seasons" aria-labelledby="smart-seasons-title">
        <h2 id="smart-seasons-title" className="portal-smart__section-title">赛季索引</h2>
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

      {/* 赛事与成绩 */}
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

            {heat.results.map(result => <figure key={result.horse + result.rank} className="portal-smart__result">
              <div className="portal-smart__result-photo">
                <img src={result.photo} alt={result.photoAlt} width="1200" height="675" loading="lazy" />
                <span className="portal-smart__result-rank">{result.rank}</span>
              </div>
              <figcaption className="portal-smart__result-body">
                <p className="portal-smart__result-horse">{result.horse}</p>
                <p className="portal-smart__result-time"><strong>{result.time}</strong><span>{heat.distance} 米</span></p>
                <p className="portal-smart__result-meta">{result.gate} 号门 · 骑师 {result.rider}</p>
                <p className="portal-smart__result-note">{result.note}</p>

                {result.splits.length > 0 && <div className="portal-smart__splits">
                  <p className="portal-smart__splits-title">赛段分段计时</p>
                  <ol>
                    {result.splits.map(split => <li key={split.name}>
                      <span className="portal-smart__split-name">{split.name}</span>
                      <span className="portal-smart__split-range">{split.fromM}–{split.toM} 米</span>
                      <span className="portal-smart__split-time">{split.seconds.toFixed(1)} 秒</span>
                      <span className="portal-smart__split-bar" aria-hidden="true">
                        <i style={{ '--split-speed': `${(split.speed / smartTopSpeed) * 100}%` } as React.CSSProperties} />
                      </span>
                      <span className="portal-smart__split-speed">{split.speed.toFixed(1)} 千米/小时</span>
                    </li>)}
                  </ol>
                </div>}
              </figcaption>
            </figure>)}
          </section>)}
        </article>)}
      </section>

      {/* 马匹档案：卡片拼贴 */}
      <section className="portal-smart__horses" aria-labelledby="smart-horses-title">
        <h2 id="smart-horses-title" className="portal-smart__section-title">马匹档案</h2>
        <div className="portal-smart__horse-grid">
          {smartHorses.map(horse => <article key={horse.name} className="portal-smart__horse">
            <figure className="portal-smart__horse-photo">
              <img src={horse.photo} alt={horse.photoAlt} width="1200" height="800" loading="lazy" />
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
          </article>)}
        </div>
      </section>
    </main>
    <PortalFooter />
  </>
}
