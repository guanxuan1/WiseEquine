import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Drawer } from '../../features/breeding/components/Drawer'
import { demoDossier, demoEvents } from '../../features/breeding/dossierDemo'
import { metricLabel } from '../../features/breeding/labels'
import type { CompetitionRecord, GrowthRecord, Horse, MetricCode } from '../../features/breeding/types'
import './horse-measure.css'

const GrowthChart = lazy(() => import('../../features/breeding/components/GrowthChart'))

const metrics: MetricCode[] = ['height', 'weight', 'girth', 'length']
const sheets = ['home', ...metrics, 'event'] as const
type Sheet = (typeof sheets)[number]
type RangeId = '6m' | '1y' | 'all'

const english: Record<MetricCode, string> = { height: 'Height', weight: 'Weight', girth: 'Chest Girth', length: 'Body Length' }
const notes: Record<MetricCode, string> = {
  height: '髻甲最高点到地面的垂直距离。',
  weight: '来自称重记录，不是体型评分或身价。',
  girth: '肩胛后缘绕胸廓一周的长度。',
  length: '肩端到坐骨端的水平距离。',
}
const ranges = [['6m', '近 6 个月'], ['1y', '近 1 年'], ['all', '全部']] as const

interface MeasurePoint {
  date: string
  value: number
  unit: string
  source: '档案' | '演示模拟'
  method: string
  recorder: string
}

export function HorseMeasureStory({ horse, growth, races }: {
  horse: Horse
  growth: GrowthRecord[]
  races: CompetitionRecord[]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<Sheet>('home')
  const [sheet, setSheet] = useState<Sheet>('home')
  const [entered, setEntered] = useState<Partial<Record<Sheet, boolean>>>({ home: true })
  const [range, setRange] = useState<RangeId>('1y')
  const [open, setOpen] = useState<MetricCode | null>(null)
  const [opened, setOpened] = useState<MeasurePoint | null>(null)
  const [passWheel, setPassWheel] = useState(false)
  const [eventBeat, setEventBeat] = useState(0)
  const [eventReady, setEventReady] = useState(false)
  const [peek, setPeek] = useState<Sheet | null>(null)
  const eventHoldRef = useRef(false)
  sheetRef.current = sheet
  const mine = growth.filter(item => item.horse_id === horse.horse_id)
  const demo = demoDossier(horse.horse_id).measures
  const archivedRaces = [...races].filter(item => item.horse_id === horse.horse_id).sort((a, b) => b.date.localeCompare(a.date))
  const simulatedRaces = archivedRaces.length === 0
  const orderedRaces = simulatedRaces ? demoEvents(horse.horse_id) : archivedRaces
  const active = sheets.indexOf(sheet)
  const eventHolding = sheet === 'event' && !eventReady
  eventHoldRef.current = eventHolding
  const edge = eventHolding ? 'mid' : active <= 0 ? 'start' : active >= sheets.length - 1 ? 'end' : 'mid'
  const pile = sheets.slice(0, active + 1)
  const focusSheet = peek && pile.includes(peek) ? peek : sheet
  const fanStep = pile.length <= 2 ? 7 : pile.length <= 4 ? 8 : 6.5

  const series = (code: MetricCode): MeasurePoint[] => {
    const real = mine
      .filter(item => item.metric_code === code)
      .sort((a, b) => a.record_date.localeCompare(b.record_date))
      .map(item => ({
        date: item.record_date,
        value: item.value,
        unit: item.unit,
        source: '档案' as const,
        method: item.method,
        recorder: item.recorder,
      }))
    if (real.length > 0) return real
    return demo.filter(item => item.metric === code).map(item => ({
      date: item.date,
      value: item.value,
      unit: item.unit,
      source: '演示模拟' as const,
      method: '演示测杖',
      recorder: '演示模拟',
    }))
  }

  useEffect(() => {
    setSheet('home')
    setOpen(null)
    setPeek(null)
    setEntered({ home: true })
  }, [horse.horse_id])

  useEffect(() => {
    setPeek(null)
    setEntered(current => current[sheet] ? current : { ...current, [sheet]: true })
  }, [sheet])

  useEffect(() => {
    if (sheet !== 'event') {
      setEventBeat(0)
      setEventReady(false)
      return
    }
    const steps = 1 + Math.max(0, orderedRaces.length - 1)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || passWheel) {
      setEventBeat(steps)
      setEventReady(true)
      return
    }
    setEventBeat(0)
    setEventReady(false)
    const timers = Array.from({ length: steps }, (_, index) => window.setTimeout(() => setEventBeat(index + 1), (index + 1) * 680))
    timers.push(window.setTimeout(() => setEventReady(true), steps * 680 + 560))
    return () => timers.forEach(id => window.clearTimeout(id))
  }, [sheet, horse.horse_id, orderedRaces.length, passWheel])

  useEffect(() => {
    const media = window.matchMedia('(max-width: 860px), (prefers-reduced-motion: reduce)')
    const apply = () => setPassWheel(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const deck = root?.closest<HTMLElement>('.breed-deck')
    if (!root || !deck) return
    let locked = false
    let timer = 0
    let prevCursor = -1
    const cursorNow = () => {
      const scroller = document.scrollingElement
      const stage = deck.querySelector<HTMLElement>('.breed-deck__stage')
      if (!scroller || !stage) return 0
      const stageH = stage.offsetHeight
      const travel = Math.max(1, deck.offsetHeight - stageH - stageH)
      const pinned = Math.max(0, -deck.getBoundingClientRect().top)
      const passed = Math.min(travel, Math.max(0, pinned - stageH))
      const count = deck.querySelectorAll('.breed-deck__card').length
      return (passed / travel) * Math.max(1, count - 1)
    }
    const onStep = (event: Event) => {
      const direction = (event as CustomEvent<number>).detail
      if (direction !== 1 && direction !== -1) return
      if (eventHoldRef.current) return
      const index = sheets.indexOf(sheetRef.current)
      const next = index + direction
      if (next < 0 || next >= sheets.length || locked) return
      locked = true
      setSheet(sheets[next] ?? 'home')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { locked = false }, 720)
    }
    const onScroll = () => {
      const cursor = cursorNow()
      if (prevCursor >= 0 && prevCursor < 0.55 && cursor >= 0.55) setSheet('home')
      if (prevCursor >= 0 && prevCursor > 1.45 && cursor <= 1.45) setSheet(sheets[sheets.length - 1] ?? 'event')
      prevCursor = cursor
    }
    window.addEventListener('hm-step', onStep)
    document.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('hm-step', onStep)
      document.removeEventListener('scroll', onScroll, true)
      window.clearTimeout(timer)
    }
  }, [])

  const jump = (code: Sheet) => setSheet(code)
  const metricSheet = metrics.includes(sheet as MetricCode) ? sheet as MetricCode : 'height'
  const filled = metrics.filter(code => series(code).length > 0).length
  const race = orderedRaces[0]
  const crumb = (code: Sheet) => {
    if (code === 'home') return { label: '体尺', value: String(filled), unit: '项' }
    if (code === 'event') return { label: '赛事', value: race?.rank ?? '—', unit: '' }
    const point = series(code).at(-1)
    return { label: metricLabel[code].label, value: point ? String(point.value) : '—', unit: point?.unit ?? '' }
  }
  const frontLines = (code: Sheet) => {
    if (code === 'home') {
      const bits = metrics.map(item => {
        const point = series(item).at(-1)
        return point ? `${metricLabel[item].label} ${point.value}` : metricLabel[item].label
      })
      const date = metrics.map(item => series(item).at(-1)?.date).filter((item): item is string => Boolean(item)).sort().at(-1)
      return [date ?? '暂无测量日期', `${bits[0]} · ${bits[1]}`, `${bits[2]} · ${bits[3]}`]
    }
    if (code === 'event') {
      if (!race) return ['暂无赛事日期', '档案里还没有这项记录']
      return [race.date, `${race.event_name} · ${race.class_name}`]
    }
    const points = series(code)
    const latest = points.at(-1)
    return [latest?.date ?? '暂无测量日期', comparedWithLast(code, points)]
  }

  return <div ref={rootRef} className="hm" data-edge={passWheel ? undefined : edge}>
    <div className="hm-split">
      <figure className="hm-pin">
        <img src={horse.photo} alt="" />
        <figcaption>示意图，不是 {horse.horse_id} 的实拍</figcaption>
        <div
          className="hm-float-pile"
          onPointerLeave={event => {
            if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
            setPeek(null)
          }}
        >
          {pile.map((code, index) => {
            const front = code === focusSheet
            const fan = (index - (pile.length - 1) / 2) * fanStep
            const item = crumb(code)
            const title = `${item.label} ${item.value}${item.unit ? ` ${item.unit}` : ''}`
            return <aside
              key={code}
              className="hm-float"
              data-front={front ? 'true' : 'false'}
              style={{
                '--hm-fan': fan,
                zIndex: front ? pile.length + 2 : index + 1,
              } as CSSProperties}
              tabIndex={0}
              role="button"
              aria-pressed={front}
              aria-label={title}
              onPointerEnter={() => setPeek(code)}
              onFocus={() => setPeek(code)}
              onBlur={event => {
                if (event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) return
                setPeek(null)
              }}
              onClick={() => jump(code)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  jump(code)
                }
              }}
            >
              {front
                ? <FloatCopy label={item.label} value={item.value} unit={item.unit} lines={frontLines(code)} />
                : <>
                  <p className="hm-float__label">{item.label}</p>
                  <p className="hm-float__crumb">{item.value}{item.unit ? ` ${item.unit}` : ''}</p>
                </>}
            </aside>
          })}
        </div>
      </figure>
      <div className="hm-rail">
        <div className="hm-stage">
          <nav className="hm-index" aria-label="体尺与赛事">
            <button type="button" aria-current={sheet === 'home' ? 'true' : undefined} onClick={() => jump('home')}>首页</button>
            {metrics.map(code => <button key={code} type="button" aria-current={sheet === code ? 'true' : undefined} onClick={() => jump(code)}>{metricLabel[code].label}</button>)}
            <button type="button" aria-current={sheet === 'event' ? 'true' : undefined} onClick={() => jump('event')}>赛事</button>
          </nav>
          <div className="hm-sheet" data-state={active === 0 ? 'current' : 'past'} inert={sheet !== 'home'}>
            <HomeSection growthFor={series} onOpen={jump} />
          </div>
          {metrics.map((code, index) => {
            const place = index + 1
            const state = place < active ? 'past' : place === active ? 'current' : 'next'
            return <div key={code} className="hm-sheet" data-state={state} inert={state !== 'current'}>
              <MetricSection
                code={code}
                index={index}
                rows={series(code)}
                range={range}
                open={open === code}
                live={state === 'current'}
                entered={Boolean(entered[code])}
                onToggle={() => setOpen(current => current === code ? null : code)}
                onRange={setRange}
                onOpen={setOpened}
              />
            </div>
          })}
          <div className="hm-sheet" data-state={sheet === 'event' ? 'current' : 'next'} inert={sheet !== 'event'}>
            <EventSection races={orderedRaces} simulated={simulatedRaces} beat={sheet === 'event' ? eventBeat : 0} entered={Boolean(entered.event)} />
          </div>
        </div>
      </div>
    </div>
    <Drawer open={opened !== null} title={opened ? `${opened.date} ${metricLabel[metricSheet].label}` : '测量'} onClose={() => setOpened(null)}>
      {opened ? <>
        <p>结果：{opened.value} {opened.unit}</p>
        <p>来源：{opened.source}</p>
        <p>方法：{opened.method}</p>
        <p>记录人：{opened.recorder}</p>
        <p>这些数字不是评分、身价或育种价值。</p>
      </> : null}
    </Drawer>
  </div>
}

function FloatCopy({ label, value, unit, lines }: { label: string, value: string, unit: string, lines: string[] }) {
  return <>
    <p className="hm-float__label">{label}</p>
    <p className="hm-float__value">{value}{unit ? <small>{unit}</small> : null}</p>
    {lines.map(line => <p key={line}>{line}</p>)}
  </>
}

function comparedWithLast(code: MetricCode, points: MeasurePoint[]) {
  const latest = points.at(-1)
  const previous = points.at(-2)
  if (!latest) return ''
  if (!previous) return '只有这一次记录'
  const diff = Math.round((latest.value - previous.value) * 10) / 10
  if (diff === 0) return '与上次相同'
  const word: Record<MetricCode, [string, string]> = {
    height: ['高', '低'],
    weight: ['重', '轻'],
    girth: ['大', '小'],
    length: ['长', '短'],
  }
  const [up, down] = word[code]
  return `比上次${diff > 0 ? up : down} ${Math.abs(diff)} ${latest.unit}`
}

function HomeSection({ growthFor, onOpen }: { growthFor: (code: MetricCode) => MeasurePoint[], onOpen: (code: Sheet) => void }) {
  const simulated = metrics.every(code => growthFor(code).at(-1)?.source === '演示模拟')
  return <section className="hm-block is-in">
    <p className="hm-kicker">Home</p>
    <h2>体尺</h2>
    <p className="hm-lede">{simulated
      ? '档案里还没有这四项实测，下面用该编号固定的演示模拟补齐。这些数字不是评分或身价。点一项，或向下滚动，进入对应切片。'
      : '这四项是这匹马已有的实测，不是评分或身价。点一项，或向下滚动，进入对应切片。'}</p>
    <ul className="hm-home">
      {metrics.map(code => {
        const item = growthFor(code).at(-1)
        return <li key={code}>
          <button type="button" onClick={() => onOpen(code)}>
            <span>{metricLabel[code].label}</span>
            <strong>{item ? <>{item.value}<small>{item.unit}</small></> : '—'}</strong>
            <time>{item ? `${item.date}${item.source === '演示模拟' ? ' · 演示模拟' : ''}` : '暂无记录'}</time>
          </button>
        </li>
      })}
    </ul>
  </section>
}

function EventSection({ races, simulated, beat, entered }: { races: RaceLine[], simulated: boolean, beat: number, entered: boolean }) {
  const latest = races[0]
  const older = races.slice(1)
  return <section className={`hm-block${entered ? ' is-in' : ''}`} data-beat={beat}>
    <p className="hm-kicker">Event</p>
    <h2>赛事</h2>
    <p className="hm-figure">{latest ? latest.rank : '—'}</p>
    <p className="hm-meta">{latest ? `${latest.date}${simulated ? ' · 演示模拟' : ''}` : '暂无赛事日期'}</p>
    <p className="hm-lede">{latest
      ? simulated
        ? `档案里还没有赛事摘录，下面用该编号固定的演示模拟补齐。${latest.event_name}，${latest.class_name}。成绩 ${latest.result_summary}`
        : `${latest.event_name}，${latest.class_name}。成绩 ${latest.result_summary}`
      : '档案里还没有这匹马的赛事记录。'}</p>
    {older.length ? <ol className="hm-events">
      {older.map((item, index) => <li key={item.record_id} data-shown={beat >= index + 2 ? 'true' : 'false'}><time>{item.date}</time><span>{item.event_name} · {item.class_name} · {item.rank}{simulated ? ' · 演示模拟' : ''}</span></li>)}
    </ol> : null}
  </section>
}

interface RaceLine {
  record_id: string
  date: string
  event_name: string
  class_name: string
  result_summary: string
  rank: string
}

function MetricSection({
  code, index, rows, range, open, live, entered, onToggle, onRange, onOpen,
}: {
  code: MetricCode
  index: number
  rows: MeasurePoint[]
  range: RangeId
  open: boolean
  live: boolean
  entered: boolean
  onToggle: () => void
  onRange: (range: RangeId) => void
  onOpen: (row: MeasurePoint) => void
}) {
  const text = metricLabel[code]
  const latest = rows.at(-1)
  const points = rows.filter(item => inRange(item.date, latest?.date ?? '', range))
  const listed = [...points].reverse()
  return <section className={`hm-block${entered ? ' is-in' : ''}`}>
    <p className="hm-kicker">{index === 0 ? 'Physical Profile' : english[code]}</p>
    <h2>{text.label}{index === 0 ? <em>{english[code]}</em> : null}</h2>
    <p className="hm-figure">{latest ? <><Count value={latest.value} /><small>{text.unit}</small></> : '—'}</p>
    <p className="hm-meta">最新测量日期 {latest ? latest.date : '—'}</p>
    <p className="hm-lede">{notes[code]}{index === 0 ? ' 照片是示意图，不是这匹马的实测轮廓。' : ''}{latest?.source === '演示模拟' ? ' 档案不足，下面用演示模拟。' : ''} 测量记录 {rows.length} 次。</p>
    <div className="hm-plot">
      <div className="hm-range" role="group" aria-label="时间范围">
        {ranges.map(([id, label]) => <button key={id} type="button" aria-pressed={range === id} onClick={() => onRange(id)}>{label}</button>)}
      </div>
      {points.length < 2
        ? <p className="hm-lede">{points[0] ? `${points[0].date} 只有一次记录，不连成趋势线。` : '这个时间范围内没有可绘制的记录。'}</p>
        : live
          ? <Suspense fallback={<p className="hm-lede">正在准备曲线。</p>}><GrowthChart key={range} points={points.map(item => ({ date: item.date, value: item.value, recorder: item.recorder, method: item.method }))} unit={text.unit} label={text.label} stroke="#A6E3CB" height={168} /></Suspense>
          : null}
    </div>
    <button type="button" className="hm-cta" aria-expanded={open} onClick={onToggle}>{open ? '收起历史记录' : '查看历史记录'}</button>
    {open && listed.length ? <div className="hm-history"><ol>
      {listed.map(row => <li key={`${row.date}-${row.value}`}>
        <button type="button" onClick={() => onOpen(row)}>
          <time>{row.date}</time>
          <strong>{row.value} {row.unit}</strong>
          <span>{row.source}</span>
          <span>查看详情</span>
        </button>
      </li>)}
    </ol></div> : null}
  </section>
}

function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    setShown(value)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 600)
      setShown(Math.round(value * progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <>{shown}</>
}

function inRange(date: string, latest: string, range: RangeId) {
  if (!latest || range === 'all') return true
  const start = new Date(`${latest}T00:00:00`)
  start.setMonth(start.getMonth() - (range === '6m' ? 6 : 12))
  return date >= start.toISOString().slice(0, 10)
}
