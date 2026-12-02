import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { Drawer } from '../../features/breeding/components/Drawer'
import { RadialPedigree } from '../../features/breeding/components/RadialPedigree'
import { breedingStatusLabel, dossierLabel, dossierOf, metricLabel, reviewLabel, sexLabel, statusLabel, verificationLabel } from '../../features/breeding/labels'
import { withAncestors } from '../../features/breeding/catalog'
import { demoDossier } from '../../features/breeding/dossierDemo'
import { type RadialDepth } from '../../features/breeding/pedigree-layout'
import { glideTo } from '../../features/breeding/glide-scroll'
import { useBreeding, type HorseDraft } from '../../features/breeding/store'
import type { MetricCode } from '../../features/breeding/types'

const GrowthChart = lazy(() => import('../../features/breeding/components/GrowthChart'))

const cardTitles = ['主体', '体尺', '血统', '检测', '繁育', '流转'] as const

const cardTabKeys = ['subject', 'overview', 'pedigree', 'genetics', 'breeding', 'trade'] as const

const tabCard: Record<string, number> = {
  subject: 0,
  overview: 1,
  pedigree: 2,
  genetics: 3,
  health: 3,
  breeding: 4,
  racing: 4,
  trade: 5,
}

function deckScroll(node: HTMLElement) {
  const stage = node.querySelector<HTMLElement>('.breed-deck__stage')
  const stageHeight = stage?.offsetHeight ?? window.innerHeight
  const dwell = stageHeight
  const travel = Math.max(1, node.offsetHeight - stageHeight - dwell)
  return { dwell, travel }
}

export default function HorseDetailPage() {
  const { horseId = '' } = useParams()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const list = typeof location.state === 'object' && location.state && 'list' in location.state && typeof location.state.list === 'string' ? location.state.list : ''
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const tests = useBreeding(state => state.tests)
  const growth = useBreeding(state => state.growth)
  const health = useBreeding(state => state.health)
  const breedings = useBreeding(state => state.breedings)
  const foalings = useBreeding(state => state.foalings)
  const competitions = useBreeding(state => state.competitions)
  const trades = useBreeding(state => state.trades)
  const audits = useBreeding(state => state.audits)
  const saveHorse = useBreeding(state => state.saveHorse)
  const horse = horses.find(item => item.horse_id === horseId)
  const [editing, setEditing] = useState(false)
  const [baseOpen, setBaseOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [copied, setCopied] = useState('')
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])
  const [metric, setMetric] = useState<MetricCode>('height')
  const [range, setRange] = useState<'6m' | '1y' | 'all'>('1y')
  const [pedigreeDepth, setPedigreeDepth] = useState<RadialDepth>(5)
  const [pedigreeCenter, setPedigreeCenter] = useState(horseId)
  const [activeCard, setActiveCard] = useState(0)
  const deckRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setPedigreeCenter(horseId)
  }, [horseId])

  useEffect(() => {
    const node = deckRef.current
    if (!node) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cardsOf = () => [...node.querySelectorAll<HTMLElement>('.breed-deck__card')]
    const photo = node.querySelector<HTMLImageElement>('.breed-deck__card--photo img')
    let imageReady = Boolean(photo?.complete && photo.naturalWidth > 0)
    let sidesIn = false
    let sideTimer = 0
    const update = () => {
      const cards = cardsOf()
      if (motion.matches) {
        node.style.setProperty('--side', '1')
        node.querySelectorAll<HTMLElement>('.breed-deck__side').forEach(panel => { panel.inert = false })
        cards.forEach(card => {
          card.style.transform = ''
          card.style.opacity = ''
          card.style.zIndex = ''
          card.inert = false
        })
        setActiveCard(0)
        return
      }
      const { dwell, travel } = deckScroll(node)
      const pinned = Math.max(0, -node.getBoundingClientRect().top)
      const passed = Math.min(travel, Math.max(0, pinned - dwell))
      const cursor = (passed / travel) * Math.max(1, cards.length - 1)
      const reveal = Math.min(1, Math.max(0, (window.innerHeight * 0.78 - node.getBoundingClientRect().top) / (window.innerHeight * 0.42)))
      const side = Math.max(0, 1 - cursor * 1.35) * reveal
      node.style.setProperty('--side', side.toFixed(3))
      const settled = imageReady && side > 0.9 && cursor < 0.18
      if (!settled) {
        sidesIn = false
        if (sideTimer) { window.clearTimeout(sideTimer); sideTimer = 0 }
      } else if (!sidesIn && !sideTimer) {
        sideTimer = window.setTimeout(() => {
          sideTimer = 0
          sidesIn = true
          update()
        }, 860)
      }
      const copy = sidesIn ? side : 0
      node.style.setProperty('--copy', copy.toFixed(3))
      if (sidesIn) node.dataset.sides = 'in'
      else delete node.dataset.sides
      node.querySelectorAll<HTMLElement>('.breed-deck__side').forEach(panel => { panel.inert = copy < 0.55 })
      cards.forEach((card, index) => {
        const delta = index - cursor
        card.inert = Math.abs(delta) > 0.55
        if (delta > 3.4) {
          card.style.opacity = '0'
          card.style.zIndex = '0'
          card.style.transform = 'translateY(72px) scale(.9)'
          return
        }
        if (delta > 0) {
          const depth = Math.min(delta, 3)
          card.style.opacity = '1'
          card.style.zIndex = String(8 - Math.round(depth))
          card.style.transform = `translateY(${(depth * 28).toFixed(1)}px) scale(${(1 - depth * 0.012).toFixed(3)})`
          return
        }
        const gone = Math.max(delta, -1.15)
        card.style.opacity = Math.max(0, 1 + gone * 0.92).toFixed(3)
        card.style.zIndex = '24'
        card.style.transform = `translate(${(gone * -14).toFixed(1)}%, ${(gone * 188).toFixed(1)}%) rotate(${(gone * 14).toFixed(2)}deg)`
      })
      const rounded = Math.min(cards.length - 1, Math.max(0, Math.round(cursor)))
      setActiveCard(current => current === rounded ? current : rounded)
    }
    const onPhoto = () => {
      imageReady = true
      update()
    }
    update()
    photo?.addEventListener('load', onPhoto)
    document.addEventListener('scroll', update, { passive: true, capture: true })
    window.addEventListener('resize', update)
    motion.addEventListener('change', update)
    return () => {
      if (sideTimer) window.clearTimeout(sideTimer)
      photo?.removeEventListener('load', onPhoto)
      document.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      motion.removeEventListener('change', update)
    }
  }, [horseId])

  useEffect(() => {
    const stage = deckRef.current?.querySelector<HTMLElement>('.breed-deck__stage')
    const cursor = stage?.querySelector<HTMLElement>('.breed-deck__cursor')
    if (!stage || !cursor) return
    const fine = window.matchMedia('(pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduce.matches) return

    let frame = 0
    let primed = false
    let x = 0
    let y = 0
    let px = 0
    let py = 0
    const place = () => {
      const dx = x - px
      const dy = y - py
      px += dx * 0.45
      py += dy * 0.45
      const speed = Math.hypot(dx, dy)
      cursor.style.setProperty('--x', `${px}px`)
      cursor.style.setProperty('--y', `${py}px`)
      cursor.style.setProperty('--move', Math.min(speed / 28, 1).toFixed(3))
      if (speed > 0.6) cursor.style.setProperty('--angle', `${Math.atan2(dy, dx)}rad`)
      frame = Math.hypot(x - px, y - py) > 0.3 ? requestAnimationFrame(place) : 0
    }
    const fieldOf = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return ''
      if (target.closest('input, textarea, select')) return ''
      if (target.closest('a, button, [role="tab"], summary, label')) return 'press'
      return 'view'
    }
    const onMove = (event: PointerEvent) => {
      const field = fieldOf(event.target)
      if (!field) {
        delete stage.dataset.cursor
        return
      }
      if (!primed) {
        primed = true
        px = event.clientX
        py = event.clientY
      }
      stage.dataset.cursor = field
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(place)
    }
    const clear = () => {
      delete stage.dataset.cursor
      delete stage.dataset.cursorDown
    }
    const onDown = () => { if (stage.dataset.cursor) stage.dataset.cursorDown = 'true' }
    const onUp = () => { delete stage.dataset.cursorDown }
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', clear)
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    return () => {
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', clear)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
    }
  }, [horseId])

  useEffect(() => {
    const node = deckRef.current
    const scroller = document.scrollingElement
    if (!node || !scroller) return
    const requested = new URLSearchParams(window.location.search).get('tab')
    const index = requested ? tabCard[requested] : undefined
    const { dwell, travel } = deckScroll(node)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (index !== undefined && reduce) {
      document.getElementById(`horse-card-${index}`)?.scrollIntoView({ block: 'start' })
      return
    }
    const top = node.getBoundingClientRect().top + scroller.scrollTop
    const destination = index === undefined ? top : top + dwell + (index / (cardTitles.length - 1)) * travel
    if (index !== undefined || scroller.scrollTop > top + 8) scroller.scrollTop = destination
  }, [horseId])

  if (!horse) {
    return <BreedingFrame title="未找到马匹" description="这个编号没有对应的演示档案。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: '/breeding/horses' }, { label: '未找到' }]}>
      <div className="breed-empty"><p>没有编号为 {horseId} 的档案。</p><Link className="breed-button" to="/breeding/horses">返回列表</Link></div>
    </BreedingFrame>
  }

  const base = bases.find(item => item.base_id === horse.base_id)
  const sire = horses.find(item => item.horse_id === horse.sire_horse_id)
  const dam = horses.find(item => item.horse_id === horse.dam_horse_id)
  const mine = {
    tests: tests.filter(item => item.horse_id === horse.horse_id),
    growth: growth.filter(item => item.horse_id === horse.horse_id),
    health: health.filter(item => item.horse_id === horse.horse_id),
    breedings: breedings.filter(item => item.sire_id === horse.horse_id || item.dam_id === horse.horse_id),
    offspring: horses.filter(item => item.sire_horse_id === horse.horse_id || item.dam_horse_id === horse.horse_id),
    races: competitions.filter(item => item.horse_id === horse.horse_id),
    trades: trades.filter(item => item.horse_id === horse.horse_id),
  }
  const events = [
    ...mine.growth.map(item => ({ date: item.record_date, summary: `${metricLabel[item.metric_code].label} ${item.value} ${item.unit}`, source: item.recorder })),
    ...mine.health.map(item => ({ date: item.record_date, summary: item.item, source: item.recorder })),
    ...mine.tests.map(item => ({ date: item.sample_date, summary: `检测 ${item.report_id}`, source: item.institution })),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const latestGrowth = [...mine.growth].sort((a, b) => a.record_date.localeCompare(b.record_date)).at(-1)

  const onSave = (form: FormData) => {
    const input: HorseDraft = {
      name: String(form.get('name') ?? ''),
      coat_color: String(form.get('coat_color') ?? ''),
      birth_date: String(form.get('birth_date') ?? ''),
      base_id: String(form.get('base_id') ?? ''),
      sire_horse_id: String(form.get('sire_horse_id') ?? ''),
      dam_horse_id: String(form.get('dam_horse_id') ?? ''),
      confirmParents: form.get('confirmParents') === 'on',
    }
    const result = saveHorse(horse.horse_id, input)
    if (!result.ok) { setErrors(result.errors); return }
    setErrors([])
    setNotice(result.notice)
    setEditing(false)
  }

  const points = filterGrowth(mine.growth, metric, range)
  const demo = demoDossier(horse.horse_id)
  const birthText = horse.birth_date ?? `演示 ${demo.birth}`
  const coatText = horse.coat_color ?? `演示 ${demo.coat}`
  const latestOf = (code: MetricCode) => {
    const real = mine.growth.filter(item => item.metric_code === code).sort((a, b) => a.record_date.localeCompare(b.record_date)).at(-1)
    if (real) return { value: real.value, unit: real.unit, date: real.record_date, simulated: false }
    const fallback = demo.measures.filter(item => item.metric === code).at(-1)
    return { value: fallback?.value ?? 0, unit: fallback?.unit ?? metricLabel[code].unit, date: fallback?.date ?? '', simulated: true }
  }
  const heightNow = latestOf('height')
  const shownPoints = points.length >= 2
    ? points
    : demo.measures.filter(item => item.metric === metric).map(item => ({ date: item.date, value: item.value, recorder: '演示模拟', method: '演示测杖' }))
  const ledger = [
    ...mine.growth.slice(0, 4).map(item => ({ date: item.record_date, item: metricLabel[item.metric_code].label, result: `${item.value} ${item.unit}`, source: '档案' })),
    ...demo.measures.filter(item => item.metric === 'height').map(item => ({ date: item.date, item: '体高', result: `${item.value} ${item.unit}`, source: '演示模拟' })),
  ].slice(0, 4)
  const others = [
    ...horses.filter(item => item.horse_id !== horse.horse_id && item.base_id === horse.base_id),
    ...horses.filter(item => item.horse_id !== horse.horse_id && item.base_id !== horse.base_id),
  ].slice(0, 8)

  const showCard = (index: number) => {
    const node = deckRef.current
    const scroller = document.scrollingElement
    const next = new URLSearchParams(params)
    next.set('tab', cardTabKeys[index] ?? 'subject')
    setParams(next, { replace: true, preventScrollReset: true })
    if (!node || !scroller) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveCard(index)
      document.getElementById(`horse-card-${index}`)?.scrollIntoView({ block: 'start', behavior: 'auto' })
      return
    }
    const { dwell, travel } = deckScroll(node)
    const top = node.getBoundingClientRect().top + scroller.scrollTop
    const destination = top + dwell + (index / (cardTitles.length - 1)) * travel
    glideTo(destination)
  }

  return <BreedingFrame title={horse.name} description={`${horse.horse_id} 的演示档案。`} sectionNav={false} crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: `/breeding/horses${list}` }, { label: `${horse.name} ${horse.horse_id}` }]}>
    <div className="breed-deck" ref={deckRef} style={{ height: `${(cardTitles.length + 1) * 100}vh` }}>
      <div className="breed-deck__stage">
        <svg className="breed-deck__lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M-40 110c160 42 250-68 410-16s230 86 390 24 240-58 420-8" />
          <path d="M-40 210c150 28 270-52 430 12s240 64 380 10 230-40 400 14" />
          <path d="M-40 330c180 22 250-78 440-4s210 80 360 16 250-36 420 18" />
          <path d="M-40 460c140 48 290-36 450 20s200 54 360-10 250 28 410 16" />
          <path d="M-40 580c170 18 260-58 440 10s230 62 380 2 220-28 400 18" />
        </svg>
        <div className="breed-deck__pile">
          <article className="breed-deck__card breed-deck__card--photo" id="horse-card-0">
            <img src={horse.photo} alt={`${horse.name}的示意图，不是实拍`} />
            <h1 className="breed-deck__name">{horse.name}</h1>
            <aside className="breed-deck__side breed-deck__side--left" aria-hidden={activeCard !== 0}>
              <p>档案</p>
              <ul>
                <li><span>性别</span>{sexLabel[horse.sex]}</li>
                <li><span>出生</span>{birthText}</li>
                <li><span>毛色</span>{coatText}</li>
                <li><span>体高</span>{heightNow.value} {heightNow.unit}{heightNow.simulated ? ' · 演示模拟' : ''}</li>
              </ul>
            </aside>
            <aside className="breed-deck__side breed-deck__side--right" aria-hidden={activeCard !== 0}>
              <p>在册</p>
              <ul>
                <li><span>编号</span>{horse.horse_id}</li>
                <li><span>所在</span><button type="button" className="breed-button--text" onClick={() => setBaseOpen(true)}>{base?.name ?? '基地待补充'}</button></li>
                <li><span>状态</span><button type="button" className="breed-button--text" onClick={() => setStatusOpen(true)}>{statusLabel[horse.status]} · {dossierLabel[dossierOf(horse)]}</button></li>
                <li><span>父马</span>{sire ? <Link to={`/breeding/horses/${sire.horse_id}`}>{sire.name}</Link> : '资料待补充'} · {verificationLabel[horse.sire_verification]}</li>
                <li><span>母马</span>{dam ? <Link to={`/breeding/horses/${dam.horse_id}`}>{dam.name}</Link> : '资料待补充'} · {verificationLabel[horse.dam_verification]}</li>
              </ul>
              <button type="button" className="breed-button--text" onClick={() => navigator.clipboard.writeText(horse.horse_id).then(() => setCopied('已复制编号'), () => setCopied('复制失败'))}>复制编号</button>
              {copied ? <p role="status">{copied}</p> : null}
              {notice ? <p role="status">{notice}</p> : null}
            </aside>
            <p className="breed-deck__caption">示意图，不是 {horse.horse_id} 的实拍</p>
          </article>
          <article className="breed-deck__card breed-deck__card--sheet" id="horse-card-1">
            <p className="breed-kicker">体尺</p>
            <h2>近期体尺</h2>
            <p>{latestGrowth ? `档案更新于 ${horse.updated_at}。最近${metricLabel[latestGrowth.metric_code].label} ${latestGrowth.value} ${latestGrowth.unit}。` : '档案里暂无体尺，下表用演示模拟补齐。'}{points.length < 2 ? '曲线在不足两条时用该编号的演示模拟。' : ''}</p>
            <div className="breed-toolbar">
              {(['height', 'weight', 'girth', 'length'] as MetricCode[]).map(item => <button key={item} type="button" className="breed-chip" aria-pressed={metric === item} onClick={() => setMetric(item)}>{metricLabel[item].label}</button>)}
              {([['6m', '近 6 个月'], ['1y', '近 1 年'], ['all', '全部']] as const).map(([id, label]) => <button key={id} type="button" className="breed-chip" aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>)}
            </div>
            {shownPoints.length < 2
              ? <p>{shownPoints[0] ? `${shownPoints[0].date} 只有一次${metricLabel[metric].label} ${shownPoints[0].value} ${metricLabel[metric].unit}，不连成趋势线。` : `暂无${metricLabel[metric].label}记录。`}</p>
              : <Suspense fallback={<p>正在准备曲线。</p>}><GrowthChart points={shownPoints} unit={metricLabel[metric].unit} label={metricLabel[metric].label} stroke="var(--forest)" height={168} /></Suspense>}
            <table className="breed-table">
              <caption>不足四条时用演示模拟补齐。这些数字不是评分、身价或育种价值。</caption>
              <thead><tr><th>序号</th><th>日期</th><th>项目</th><th>数值</th><th>来源</th></tr></thead>
              <tbody>{ledger.map((row, index) => <tr key={`${row.date}-${row.source}-${index}`}><td>{String(index + 1).padStart(2, '0')}</td><td>{row.date}</td><td>{row.item}</td><td>{row.result}</td><td>{row.source}</td></tr>)}</tbody>
            </table>
          </article>
          <article className="breed-deck__card" id="horse-card-2">
            <RadialPedigree
              horses={withAncestors(horses, pedigreeCenter || horse.horse_id, pedigreeDepth)}
              bases={bases}
              horseId={pedigreeCenter || horse.horse_id}
              originId={horse.horse_id}
              depth={pedigreeDepth}
              onHorseChange={setPedigreeCenter}
              onDepthChange={setPedigreeDepth}
              pedigreeHref={`/breeding/pedigree?horseId=${pedigreeCenter || horse.horse_id}&generations=${pedigreeDepth}`}
              active={activeCard === 2}
            />
          </article>
          <article className="breed-deck__card" id="horse-card-3">
            <p className="breed-kicker">检测</p>
            <h2>基因与健康</h2>
            <ul className="breed-stack">{mine.tests.length ? mine.tests.map(test => <li key={test.test_id}><Link to={`/breeding/health-genetics?horseId=${horse.horse_id}&test=${test.test_id}`}>{test.sample_date} · {test.institution} · {test.report_id} · {reviewLabel[test.review_status]}</Link></li>) : <li>演示检测室 · 报告 DEMO-{horse.horse_id} · 原始结果待核验。不是基因优势。</li>}</ul>
            <ul className="breed-stack">{mine.health.length ? mine.health.map(item => <li key={item.record_id}>{item.record_date} · {item.record_type} · {item.result} · {reviewLabel[item.review_status]}</li>) : <li>2026-05-06 · 演示观察 · 步态记录 · 不是诊疗结论</li>}</ul>
            {events.length ? <ol className="breed-timeline">{events.slice(0, 4).map(event => <li key={`${event.date}-${event.summary}`}><time>{event.date}</time><span>{event.summary}</span><small>{event.source}</small></li>)}</ol> : null}
            {audits.filter(item => item.horse_id === horse.horse_id).map(item => <p key={item.id}>{item.at} {item.summary}</p>)}
          </article>
          <article className="breed-deck__card" id="horse-card-4">
            <p className="breed-kicker">繁育</p>
            <h2>繁育与赛事</h2>
            <ul className="breed-stack">
              {mine.breedings.length ? mine.breedings.map(item => <li key={item.breeding_id}><Link to={`/breeding/management?record=${item.breeding_id}`}>{item.breeding_id} · {item.date} · {breedingStatusLabel[item.status]}</Link></li>) : <li>演示配种意向 · 2026-04-18 · 未形成后代</li>}
              {mine.offspring.map(child => <li key={child.horse_id}>后代 <Link to={`/breeding/horses/${child.horse_id}`}>{child.name} {child.horse_id}</Link> · 父 {verificationLabel[child.sire_verification]} / 母 {verificationLabel[child.dam_verification]}</li>)}
              {foalings.filter(item => item.offspring_horse_id === horse.horse_id).map(item => <li key={item.foaling_id}>产驹记录 {item.foaling_id}：{item.notes}</li>)}
            </ul>
            <ul className="breed-stack">{mine.races.length ? mine.races.map(item => <li key={item.record_id}>{item.date} · {item.event_name} · {item.class_name} · {item.result_summary} · {item.rank} · {item.status === 'pending' ? '待发布' : '演示摘录'}</li>) : <li>2026-08-02 · 演示那达慕速度赛 · 完赛摘录 · 名次未核验</li>}</ul>
          </article>
          <article className="breed-deck__card" id="horse-card-5">
            <p className="breed-kicker">流转</p>
            <h2>交易与其他档案</h2>
            <ul className="breed-stack">{mine.trades.length ? mine.trades.map(item => <li key={item.transaction_id}>{item.date} · {item.trade_type} · {item.region} · {item.authorization_status === 'granted' ? item.price_summary : '交易信息受权限保护'}</li>) : <li>暂无授权展示的交易摘要。</li>}</ul>
            <ul className="breed-deck__others">
              {others.slice(0, 4).map(item => <li key={item.horse_id}><Link to={`/breeding/horses/${item.horse_id}`}><img src={item.photo} alt="" /><span>{item.name}</span><small>{item.horse_id} · 示意图</small></Link></li>)}
            </ul>
          </article>
        </div>
        <div className="breed-deck__cursor" aria-hidden="true"><span></span></div>
        <div className="breed-deck__nav" role="tablist" aria-label="档案卡片">
          <Link className="breed-button breed-button--ghost" to={`/breeding/horses${list}`}>返回列表</Link>
          <button type="button" className="breed-button" onClick={() => setEditing(true)}>编辑档案</button>
          {cardTitles.map((title, index) => <button key={title} type="button" role="tab" aria-selected={activeCard === index} aria-controls={`horse-card-${index}`} onClick={() => showCard(index)}>{String(index + 1).padStart(2, '0')} {title}</button>)}
        </div>
      </div>
    </div>
    <Drawer open={editing} title={`编辑 ${horse.name}`} onClose={() => setEditing(false)}>
      <form className="breed-form" onSubmit={event => { event.preventDefault(); onSave(new FormData(event.currentTarget)) }}>
        <label>名称<input name="name" defaultValue={horse.name} required /></label>
        <label>毛色<input name="coat_color" defaultValue={horse.coat_color ?? ''} placeholder="未知可留空" /></label>
        <label>出生日期<input name="birth_date" type="date" defaultValue={horse.birth_date ?? ''} /></label>
        <label>基地<select name="base_id" defaultValue={horse.base_id}>{bases.map(item => <option key={item.base_id} value={item.base_id}>{item.name}</option>)}</select></label>
        <label>父马编号<input name="sire_horse_id" defaultValue={horse.sire_horse_id ?? ''} /></label>
        <label>母马编号<input name="dam_horse_id" defaultValue={horse.dam_horse_id ?? ''} /></label>
        <label className="breed-check"><input name="confirmParents" type="checkbox" />父母编号若有变更，只记为待核验，不自动视为已确认。</label>
        {errors.map(error => <p key={error.field} className="breed-error" role="alert">{error.message}</p>)}
        <button className="breed-button" type="submit">保存到当前会话</button>
      </form>
    </Drawer>
    <Drawer open={baseOpen} title={base?.name ?? '基地'} onClose={() => setBaseOpen(false)}>
      <p>{base?.region} · {base?.location}</p>
      <p>{base?.description}</p>
    </Drawer>
    <Drawer open={statusOpen} title="档案状态" onClose={() => setStatusOpen(false)}>
      <p>完整度：{dossierLabel[dossierOf(horse)]}。在养状态：{statusLabel[horse.status]}。</p>
      <p>父母关系未核验、被退回或尚无出生日期时，不会显示为完整档案。</p>
    </Drawer>
  </BreedingFrame>
}

function filterGrowth(records: { record_date: string, metric_code: MetricCode, value: number, recorder: string, method: string }[], metric: MetricCode, range: '6m' | '1y' | 'all') {
  const mine = records.filter(record => record.metric_code === metric).sort((a, b) => a.record_date.localeCompare(b.record_date))
  const latest = mine.at(-1)?.record_date
  const chosen = !latest || range === 'all' ? mine : mine.filter(record => {
    const start = new Date(`${latest}T00:00:00`)
    start.setMonth(start.getMonth() - (range === '6m' ? 6 : 12))
    return record.record_date >= start.toISOString().slice(0, 10)
  })
  return chosen.map(record => ({ date: record.record_date, value: record.value, recorder: record.recorder, method: record.method }))
}
