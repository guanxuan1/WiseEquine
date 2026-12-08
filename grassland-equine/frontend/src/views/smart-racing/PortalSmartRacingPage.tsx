import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageMetadata } from '../../router/usePageMetadata'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import {
  smartEvents,
  smartFixtures,
  smartHeatTotal,
  smartStats,
  smartYearSpan,
} from '../../features/portal/content/smart-racing'
import { gaitProfileOf } from '../../features/portal/content/smart-gait'
import { usePortalPageScroll } from '../../features/portal/hooks/usePortalPageScroll'
import { FanCards } from './fan-cards/FanCards'
import { GaitDialog } from './gait-dialog/GaitDialog'
import { GaitAnalysis } from './gait-dialog/GaitAnalysis'
import { GaitGate, GaitParkTitle } from './gait-gate/GaitGate'
import { RaceSceneReel } from './race-scene/RaceSceneReel'
import { SmartHero } from './smart-hero/SmartHero'
import { useSmartBackdrop } from './useSmartBackdrop'
import './smart-racing.css'

/**
 * 折扇用的马头或全身示意。
 * 这些片子不是对应马名的实拍，只用来让卡片里看见马，而不是赛场空镜。
 * 同一匹马在不同场次里用同一张。
 */
const horsePortraits: Record<string, { image: string, alt: string, position: string }> = {
  东北虎: { image: '/media/horses/horse-03.webp', alt: '示意图：一匹马的头部侧面，不对应东北虎的实拍', position: '62% 38%' },
  恩希格: { image: '/media/horses/horse-08.webp', alt: '示意图：一匹马的头部，不对应恩希格的实拍', position: '60% 34%' },
  爆克斯: { image: '/media/horses/horse-21.webp', alt: '示意图：一匹马的正面头部，不对应爆克斯的实拍', position: 'center 38%' },
  坦克300: { image: '/media/horses/horse-12.webp', alt: '示意图：一匹马的正面头部，不对应坦克300的实拍', position: '48% 52%' },
  阿木尔: { image: '/media/horses/horse-02.webp', alt: '示意图：一匹马迎面跑来的全身，不对应阿木尔的实拍', position: 'center 40%' },
  格日乐: { image: '/media/bridle.webp', alt: '示意图：一匹马的头部侧面，不对应格日乐的实拍', position: '18% 48%' },
  敖包: { image: '/media/white-herd.webp', alt: '示意图：一匹马的头部，不对应敖包的实拍', position: '80% 40%' },
  赛罕: { image: '/media/horses/horse-14.webp', alt: '示意图：一匹马迎面走来的全身，不对应赛罕的实拍', position: 'center 34%' },
  乌兰: { image: '/media/horses/horse-10.webp', alt: '示意图：一匹马的头部，不对应乌兰的实拍', position: '22% 40%' },
  巴特尔: { image: '/media/horses/horse-20.webp', alt: '示意图：一匹马人立的全身，不对应巴特尔的实拍', position: 'center 36%' },
  莫日根: { image: '/media/horses/horse-09.webp', alt: '示意图：一匹马迎面站立的全身，不对应莫日根的实拍', position: '28% 42%' },
  那日图: { image: '/media/horses/horse-10.webp', alt: '示意图：一匹马的头部，不对应那日图的实拍', position: '76% 46%' },
  追风: { image: '/media/horses/horse-01.webp', alt: '示意图：一匹马的头部，不对应追风的实拍', position: '34% 36%' },
}

/** 被点开的成绩档案：哪一场、哪个场次、哪一匹马。 */
interface OpenDossier {
  eventId: string
  eventName: string
  heatLabel: string
  horse: string
}

export default function PortalSmartRacingPage() {
  usePageMetadata('智慧赛事｜内蒙古马业', '先看这场比赛的概况，再顺着一匹马看跑姿，最后看超现场的生成影像。')

  // 跑姿分析弹框：点开哪张成绩档案，就看哪匹马的跑姿。
  usePortalPageScroll()
  const [open, setOpen] = useState<OpenDossier | null>(null)

  // 弹框要拿到「名次 / 完赛成绩 / 赛段计时」这些字段，
  // 所以从事件表里把那条结果找出来。
  const dossier = useMemo(() => {
    if (!open) return null
    for (const event of smartEvents) {
      if (event.id !== open.eventId) continue
      for (const heat of event.heats) {
        if (heat.label !== open.heatLabel) continue
        const result = heat.results.find(item => item.horse === open.horse)
        if (result) return { event, heat, result }
      }
    }
    return null
  }, [open])

  const mainRef = useRef<HTMLElement>(null)
  useSmartBackdrop(mainRef)
  const gaitProfile = open ? gaitProfileOf(open.horse) : null
  const horseCards = [...smartEvents]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap(event => event.heats.flatMap(heat => heat.results.map(result => {
      const portrait = horsePortraits[result.horse] ?? horsePortraits['爆克斯']
      return {
        id: `${heat.id}-${result.horse}`,
        title: result.horse,
        subtitle: `${result.gate} 号门 · 骑师 ${result.rider}`,
        caption: result.note,
        image: portrait.image,
        imageAlt: portrait.alt,
        imagePosition: portrait.position,
        badge: `${result.gate}号`,
        meta: `${result.time} · ${heat.distance} 米`,
        eventId: event.id,
        eventName: event.name,
        heatLabel: heat.label,
      }
    })))
  const fixtureYears = Array.from(new Set(smartFixtures.map(fixture => fixture.date.slice(0, 4))))
    .sort((a, b) => Number(b) - Number(a))

  return <>
    <a className="skip" href="#smart-overview">跳至赛事概况</a>
    <PortalHeader overHero />
    <main className="portal-smart" ref={mainRef}>
      <SmartHero />

      {/* 一、赛事概览：数字用编辑式排版，赛季用时间线；不再堆圆角卡片。 */}
      <section className="portal-smart__overview" id="smart-overview" tabIndex={-1} aria-labelledby="smart-overview-title">
        <header className="portal-smart__overview-head">
          <div className="portal-smart__overview-heading">
            <p className="portal-smart__overview-kicker">
              <span aria-hidden="true">01</span>
              <span lang="en">Race Overview</span>
            </p>
            <h2 id="smart-overview-title" className="portal-smart__overview-title">赛事概况</h2>
          </div>
          <p className="portal-smart__overview-lead">
            已录入 {smartEvents.length} 场、{smartHeatTotal} 个场次，覆盖 {smartYearSpan}。
            呼和浩特站来自协会赛报，其余录入场次为演示样本。
            下面的日程还列了尚未写入成绩的日期。
          </p>
        </header>

        {/* 指标条：细线分区，不做卡片 */}
        <dl className="portal-smart__figures">
          {smartStats.map(stat => <div key={stat.label} className="portal-smart__figure">
            <dt className="portal-smart__figure-label">{stat.label}</dt>
            <dd className="portal-smart__figure-body">
              <span className="portal-smart__figure-value">
                <b>{stat.value}</b>
                <i>{stat.unit}</i>
              </span>
              <span className="portal-smart__figure-note">{stat.note}</span>
            </dd>
          </div>)}
        </dl>

        {/* 赛事日程：已录入成绩的日期可以点进跑姿，其余只排日期 */}
        <section className="portal-smart__timeline" aria-labelledby="smart-overview-seasons-title">
          <div className="portal-smart__timeline-head">
            <h3 id="smart-overview-seasons-title">赛事日程</h3>
            <span lang="en">Race Calendar</span>
          </div>

          <ol className="portal-smart__timeline-list">
            {fixtureYears.map(year => {
              const rows = smartFixtures
                .filter(fixture => fixture.date.startsWith(year))
                .sort((a, b) => a.date.localeCompare(b.date))
              const recorded = rows.filter(fixture => fixture.eventId).length
              return <li key={year} className="portal-smart__timeline-item">
                <p className="portal-smart__timeline-year">{year}</p>
                <div className="portal-smart__timeline-body">
                  <p className="portal-smart__timeline-note">
                    {rows.length} 条日程
                    <span>{recorded} 场已录入成绩</span>
                  </p>
                  <ul className="portal-smart__timeline-events">
                    {rows.map(fixture => {
                      const event = smartEvents.find(item => item.id === fixture.eventId)
                      const dateLabel = fixture.endDate
                        ? `${fixture.date} 至 ${fixture.endDate.slice(5)}`
                        : fixture.date
                      const name = event
                        ? <Link to={`#event-${event.id}`} className="portal-smart__timeline-link">{fixture.name}</Link>
                        : <span className="portal-smart__timeline-name">{fixture.name}</span>
                      return <li key={fixture.id}>
                        {name}
                        <span className="portal-smart__timeline-meta">{dateLabel} · {fixture.venue}</span>
                        <span className={fixture.status === '已结束'
                          ? 'portal-smart__timeline-status'
                          : 'portal-smart__timeline-status is-open'}>
                          {fixture.origin} · {fixture.status}
                        </span>
                        <span className="portal-smart__timeline-heats">
                          {event ? `${event.heats.length} 个场次` : '成绩未录入'}
                        </span>
                      </li>
                    })}
                  </ul>
                </div>
              </li>
            })}
          </ol>
        </section>
      </section>

      {/* 概况之后的入口：两侧影像朝中间收，两列都进入本页跑姿。 */}
      <GaitGate />

      {/* 二、跑姿分析：只有马的卡片。左右按钮把全部出赛马转进扇面。 */}
      <section className="portal-smart__gait" id="smart-gait" tabIndex={-1} aria-labelledby="smart-gait-title">
        <h2 id="smart-gait-title" className="sr-only">跑姿分析</h2>
        <GaitParkTitle />
        {smartEvents.map(event => <span key={event.id} id={`event-${event.id}`} />)}
        <FanCards
          cards={horseCards}
          onSelect={card => {
            if (!card.eventId || !card.eventName || !card.heatLabel) return
            setOpen({
              eventId: card.eventId,
              eventName: card.eventName,
              heatLabel: card.heatLabel,
              horse: card.title,
            })
          }}
        />
      </section>

      {/* 三、赛事超现场：夜色底上的竖屏手机墙 */}
      <section className="portal-smart__scene" id="smart-scene" tabIndex={-1} aria-labelledby="smart-scene-title">
        <header className="portal-smart__scene-head">
          <div>
            <p className="portal-smart__overview-kicker">
              <span aria-hidden="true">03</span>
              <span lang="en">AIGC</span>
            </p>
            <h2 id="smart-scene-title" className="portal-smart__overview-title">赛事超现场</h2>
          </div>
          <p className="portal-smart__overview-lead">
            十只竖屏都会循环播放。带「AIGC」角标的两只是生成影像；固定机位是这页原有的赛道侧拍；另外七只是场景短片。这些都不对应本页某一场、某一匹马的实拍记录。
          </p>
        </header>

        <RaceSceneReel />
      </section>
    </main>

    {/* 跑姿分析弹框：点开成绩档案时浮出来 */}
    <GaitDialog
      open={open !== null && dossier !== null && gaitProfile !== null}
      title={open?.horse ?? ''}
      english={open ? `${open.eventName} · ${open.heatLabel}` : undefined}
      onClose={() => setOpen(null)}>
      {dossier && gaitProfile && <GaitAnalysis
        result={dossier.result}
        profile={gaitProfile}
        race={{
          eventName: dossier.event.name,
          date: dossier.event.date,
          venue: dossier.event.venue,
          source: dossier.event.source,
          heatLabel: dossier.heat.label,
          className: dossier.heat.className,
          distance: dossier.heat.distance,
          condition: dossier.heat.condition,
          starters: dossier.heat.starters,
        }}
      />}
    </GaitDialog>

    <PortalFooter />
  </>
}
