import { Component, lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as RadioGroup from '@radix-ui/react-radio-group'
import {
  MARKET_SPANS,
  chartDomain,
  currentPrice,
  dayDelta,
  describeChange,
  findMarketHorse,
  formatBirth,
  formatYuan,
  marketHorses,
  marketReading,
  quotesOnDates,
  roleQuoteAverage,
  roleSiteAverage,
  marketSexLabel,
  parseSpan,
  recentMonth,
  sliceWindow,
  summarize,
  type MarketHorse,
  type MarketSpan,
  type QuotePoint,
} from '../../content/market'
import { PriceSpark } from './PriceSpark'
import { useMarketRise } from './MarketRise'
import './market-board.css'

const PriceChart = lazy(() => import('./PriceChart'))

const spanLabel: Record<MarketSpan, string> = { 7: '7 日', 30: '30 日', 90: '90 日', 365: '1 年' }

export function MarketDetail({ horse }: { horse: MarketHorse }) {
  const [params, setParams] = useSearchParams()
  const span = parseSpan(params.get('span'))
  const windowPoints = sliceWindow(horse.quotes, span)
  const windowSummary = summarize(windowPoints)
  const windowChange = describeChange(windowSummary)
  const price = currentPrice(horse)
  const month = summarize(recentMonth(horse))
  const monthChange = describeChange(month)
  const year = summarize(horse.quotes)
  const reading = marketReading(horse)
  const windowStart = windowSummary.start ?? horse.quotes[0]?.date ?? ''
  const windowEnd = windowSummary.end ?? horse.quotes.at(-1)?.date ?? ''
  const seriesStart = horse.quotes[0]?.date ?? ''
  const seriesEnd = horse.quotes.at(-1)?.date ?? ''
  const [quoteFrom, setQuoteFrom] = useState(windowStart)
  const [quoteTo, setQuoteTo] = useState(windowEnd)

  useEffect(() => {
    setQuoteFrom(windowStart)
    setQuoteTo(windowEnd)
  }, [horse.id, span, windowStart, windowEnd])

  const rangeStart = quoteFrom <= quoteTo ? quoteFrom : quoteTo
  const rangeEnd = quoteFrom <= quoteTo ? quoteTo : quoteFrom
  const quoteRows = horse.quotes.filter(point => point.date >= rangeStart && point.date <= rangeEnd)

  function chooseSpan(value: string) {
    const next = new URLSearchParams(params)
    if (value === '30') next.delete('span')
    else next.set('span', value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const back = new URLSearchParams(params)
  back.delete('span')
  const backTo = back.toString() ? `/market?${back}` : '/market'
  const heroRef = useMarketRise<HTMLElement>()
  const readingRef = useMarketRise<HTMLElement>()
  const chartRef = useMarketRise<HTMLElement>()
  const racesRef = useMarketRise<HTMLElement>()
  const quotesRef = useMarketRise<HTMLElement>()
  const reviewsRef = useMarketRise<HTMLElement>()
  const [chartReady, setChartReady] = useState(false)
  const [compareId, setCompareId] = useState('')
  const [replay, setReplay] = useState(0)
  const windowDates = windowPoints.map(point => point.date)
  const pricedOnWindow = (quotes: QuotePoint[]) => {
    const prices = new Map(quotes.map(point => [point.date, point.price]))
    return windowDates.some(date => prices.get(date) != null)
  }
  const sameKind = marketHorses.filter(item => item.role === horse.role && item.id !== horse.id && pricedOnWindow(item.quotes))
  const compareHorse = compareId ? findMarketHorse(compareId) : undefined
  const compareIsPeer = compareHorse != null && compareHorse.role === horse.role && compareHorse.id !== horse.id && pricedOnWindow(compareHorse.quotes)
  const compareName = compareIsPeer ? compareHorse.name : `${horse.role}平均`
  const comparePoints = compareIsPeer ? quotesOnDates(compareHorse.quotes, windowDates) : roleQuoteAverage(horse.role, windowDates)

  useEffect(() => { setCompareId('') }, [horse.id])

  useEffect(() => {
    const node = chartRef.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const arm = () => {
      if (!reduce && !node.classList.contains('is-in')) return false
      setChartReady(true)
      return true
    }
    if (arm()) return
    const observer = new MutationObserver(() => { if (arm()) observer.disconnect() })
    observer.observe(node, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [chartRef])

  useEffect(() => { void import('./PriceChart') }, [])

  return <main className="market" id="market-detail" tabIndex={-1}>
    <header ref={heroRef} className="market-billboard market-rise">
      <img className="market-billboard__photo" src={horse.photo} alt={horse.sceneAlt} />
      <div className="market-billboard__veil" />
      <div className="market-billboard__inner">
        <p className="market-back"><Link to={backTo}>返回产业市场一览</Link></p>
        <div className="market-billboard__stage">
          <div className="market-billboard__copy">
            <p className="market-kicker">{horse.id}</p>
            <h1>{horse.name}</h1>
            <h2 className="market-hero-facts__title">马匹资料</h2>
            <HorseFacts horse={horse} className="market-facts market-facts--hero" kin />
            <dl className="market-stats">
              <div>
                <dt>当前报价</dt>
                <dd>
                  {price == null ? '报价暂停' : formatYuan(price)}
                  {price != null ? <span className="market-delta" data-tone={monthChange.tone}><span className="market-delta__base">较上月</span>{monthChange.percent}</span> : null}
                </dd>
              </div>
              <div>
                <dt>近月最高</dt>
                <dd>{month.high == null ? '—' : formatYuan(month.high)}</dd>
              </div>
              <div>
                <dt>{horse.leaveLabel === '已归档' ? '归档前最高' : horse.leaveLabel === '已转出' ? '转出前最高' : '一年内最高'}</dt>
                <dd>{year.high == null ? '—' : formatYuan(year.high)}</dd>
              </div>
            </dl>
            <p className="market-exits">
              <Link to={`/breeding/horses/${horse.id}`}>在数字育种中查看档案</Link>
              <Link to="/stories/pasture#market">阅读牧养专题的市场章节</Link>
            </p>
          </div>
          <HorseHex key={horse.id} reading={reading} horseId={horse.id} role={horse.role} name={horse.name} />
        </div>
      </div>
    </header>
    <div className="market-wrap">
      <section ref={readingRef} className="market-reading market-rise" aria-labelledby="market-reading-title">
        <h2 id="market-reading-title">马匹分析</h2>
        <ul>{reading.advantages.map(item => <li key={item}>{item}</li>)}</ul>
      </section>

      <section ref={racesRef} className="market-races market-rise" aria-labelledby="market-races-title">
        <h2 id="market-races-title">相关比赛</h2>
        {reading.races.length ? <div className="market-race-scroll"><table className="market-race-table" aria-labelledby="market-races-title">
          <thead>
            <tr><th scope="col">日期</th><th scope="col">赛事</th><th scope="col">距离</th><th scope="col">结果</th></tr>
          </thead>
          <tbody>
            {reading.races.map(race => <tr key={`${race.date}-${race.meet}`}>
              <td><time dateTime={race.date}>{race.date}</time></td>
              <td>{race.meet}</td>
              <td>{race.distance}</td>
              <td>{race.place}</td>
            </tr>)}
          </tbody>
        </table></div> : <p>没有出场。</p>}
      </section>

      <section ref={chartRef} className="market-chart market-rise" aria-labelledby="market-chart-title">
        <div className="market-chart__bar">
          <div>
            <h2 id="market-chart-title">{horse.leaveLabel === '已归档' ? '归档前的价格走势' : horse.leaveLabel === '已转出' ? '转出前的价格走势' : '价格走势'}</h2>
            <p id="market-span-note">
              {windowSummary.start && windowSummary.end ? `${windowSummary.start} 至 ${windowSummary.end}` : '这一区间没有报价'}
              {' · '}有效报价 {windowSummary.priced} 日 · 缺测 {windowSummary.missing} 日
              {' · '}单位：人民币元
            </p>
          </div>
          <RadioGroup.Root className="market-span" value={String(span)} onValueChange={chooseSpan} orientation="horizontal"
            aria-label="走势区间" aria-describedby="market-span-note">
            {MARKET_SPANS.map(item => <RadioGroup.Item key={item} value={String(item)}>{spanLabel[item]}</RadioGroup.Item>)}
          </RadioGroup.Root>
        </div>
        <dl className="market-range">
          <div><dt>区间起点</dt><dd>{windowSummary.first == null ? '—' : formatYuan(windowSummary.first)}</dd></div>
          <div><dt>区间最新</dt><dd>{windowSummary.last == null ? '—' : formatYuan(windowSummary.last)}</dd></div>
          <div><dt>区间最高</dt><dd>{windowSummary.high == null ? '—' : formatYuan(windowSummary.high)}</dd></div>
          <div><dt>区间最低</dt><dd>{windowSummary.low == null ? '—' : formatYuan(windowSummary.low)}</dd></div>
          <div><dt>区间涨跌</dt><dd className="market-delta" data-tone={windowChange.tone}>{windowChange.percent}</dd></div>
        </dl>
        {windowSummary.priced === 0 || chartDomain(windowPoints) == null
          ? <p className="market-chart__empty">这一区间没有可绘制的报价。</p>
          : chartReady ? <PriceChartBoundary points={windowPoints}>
            <Suspense fallback={<p className="market-chart__empty">正在绘制走势。下方明细可以先读。</p>}>
              <div key={`${span}-${replay}`} className={replay === 0 ? 'market-chart__canvas' : 'market-chart__canvas is-drawing'}>
                <PriceChart animate={replay === 0} points={windowPoints} compare={comparePoints} span={span} name={horse.name} compareName={compareName} />
              </div>
              <ul className="market-chart__key">
                <li><i />{horse.name}</li>
                <li>
                  <i data-tone="peers" />
                  <select className="market-hex__pick" aria-label={`选择同${horse.role}马匹的价格走势`} value={compareIsPeer ? compareHorse.id : ''} onChange={event => { setCompareId(event.target.value); setReplay(value => value + 1) }}>
                    <option value="">{horse.role}平均</option>
                    {sameKind.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </li>
              </ul>
            </Suspense>
          </PriceChartBoundary> : <div className="market-chart__canvas" />}
      </section>

      <section ref={quotesRef} className="market-quotes market-rise" aria-labelledby="market-table-title">
          <h2 id="market-table-title">报价明细</h2>
          <div className="market-quote-range">
            <label className="market-field">开始
              <input type="date" value={quoteFrom} min={seriesStart} max={seriesEnd} onChange={event => setQuoteFrom(event.target.value)} />
            </label>
            <label className="market-field">结束
              <input type="date" value={quoteTo} min={seriesStart} max={seriesEnd} onChange={event => setQuoteTo(event.target.value)} />
            </label>
          </div>
          {quoteRows.length ? <div className="market-scroll">
            <table className="market-table">
              <thead>
                <tr><th scope="col">日期</th><th scope="col">报价</th><th scope="col">较上日</th></tr>
              </thead>
              <tbody>
                {[...quoteRows].reverse().map(point => {
                  const sourceIndex = horse.quotes.findIndex(item => item.date === point.date)
                  return <QuoteRow key={point.date} point={point} delta={dayDelta(horse.quotes, sourceIndex)} />
                })}
              </tbody>
            </table>
          </div> : <p className="market-quote-empty">这一日期区间没有报价。</p>}
      </section>

      <section ref={reviewsRef} className="market-reviews market-rise" aria-labelledby="market-reviews-title">
        <h2 id="market-reviews-title">专家评论</h2>
        <ol>
          {reading.reviews.map(review => <li key={review.name}>
            <div className="market-reviews__head">
              <h3>{review.name}（{review.title}）</h3>
              <StarScore score={review.score} label={`${review.name}的评分`} />
            </div>
            <p>{review.comment}</p>
          </li>)}
        </ol>
      </section>
    </div>
  </main>
}

const STAR_PATH = 'M12 2.2 14.9 8l6.4.9-4.6 4.5 1.1 6.4L12 16.8 6.2 19.8l1.1-6.4L2.7 8.9 9.1 8 12 2.2z'

function StarScore({ score, label }: { score: number, label: string }) {
  const steps = Math.round(score * 2) / 2
  return <span className="market-stars" role="img" aria-label={`${label} ${steps.toFixed(1)} 星，满分 5 星`}>
    {Array.from({ length: 5 }, (_, index) => {
      const fill = steps >= index + 1 ? 'full' : steps >= index + 0.5 ? 'half' : 'empty'
      return <span key={index} className="market-star" data-fill={fill}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} /></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} /></svg>
      </span>
    })}
    <span className="market-stars__value">{steps.toFixed(1)}</span>
  </span>
}

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function HorseHex({ reading, horseId, role, name }: { reading: ReturnType<typeof marketReading>, horseId: string, role: string, name: string }) {
  const center = 250
  const radius = 148
  const sameKind = marketHorses.filter(horse => horse.role === role && horse.id !== horseId)
  const [peerId, setPeerId] = useState('')
  const [peerRun, setPeerRun] = useState(0)
  const previousPeer = useRef<string | null>(null)
  const peer = peerId ? findMarketHorse(peerId) : undefined
  const peerSites = peer ? marketReading(peer).sites : roleSiteAverage(role)
  const host = useMarketRise<HTMLElement>()
  useEffect(() => {
    if (previousPeer.current === null || previousPeer.current === peerId) {
      previousPeer.current = peerId
      return
    }
    previousPeer.current = peerId
    if (prefersStill()) return
    setPeerRun(value => value + 1)
  }, [peerId])
  const scoreKey = reading.sites.map(site => site.score).join(',')
  const [shown, setShown] = useState(() => reading.sites.map(site => prefersStill() ? site.score : 0))
  useEffect(() => {
    const node = host.current
    if (!node) return
    const scores = scoreKey.split(',').map(Number)
    let frame = 0
    const play = () => {
      if (prefersStill()) {
        setShown(scores)
        return
      }
      const started = performance.now()
      const duration = 1200
      const step = (now: number) => {
        const progress = Math.min(1, (now - started) / duration)
        const eased = 1 - (1 - progress) ** 3
        setShown(scores.map(score => progress === 1 ? score : Math.round(score * eased)))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }
    if (node.classList.contains('is-in')) play()
    else {
      const observer = new MutationObserver(() => {
        if (!node.classList.contains('is-in')) return
        observer.disconnect()
        play()
      })
      observer.observe(node, { attributes: true, attributeFilter: ['class'] })
      return () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
      }
    }
    return () => cancelAnimationFrame(frame)
  }, [host, scoreKey])
  const point = (index: number, scale: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / reading.sites.length
    return [center + Math.cos(angle) * radius * scale, center + Math.sin(angle) * radius * scale]
  }
  const ring = (scale: number) => reading.sites.map((_, index) => point(index, scale).join(',')).join(' ')
  const reach = (score: number) => (score - 46) / 50
  const shape = reading.sites.map((site, index) => point(index, reach(site.score)).join(',')).join(' ')
  const peerShape = peerSites.map((site, index) => point(index, reach(site.score)).join(',')).join(' ')
  const label = reading.sites.map(site => `${site.name}${site.score}`).join('，')
  const peerName = peer?.name ?? `${role}平均`
  const peerLabel = `${peerName} ${peerSites.map(site => `${site.name}${site.score}`).join('，')}`
  return <figure ref={host} className="market-hex">
    <svg viewBox="0 0 500 500" role="img" aria-label={`九维图：${name} ${label}。对比 ${peerLabel}`}>
      <g>
        <circle className="market-hex__halo" cx={center} cy={center} r={radius + 6} />
        {[1, 0.75, 0.5, 0.25].map(scale => <polygon key={scale} points={ring(scale)} />)}
        {reading.sites.map((site, index) => {
          const [x, y] = point(index, 1)
          const [tickX, tickY] = point(index, 1.06)
          const [labelX, labelY] = point(index, 1.16)
          return <g key={site.name}>
            <line x1={center} y1={center} x2={x} y2={y} />
            <line className="market-hex__tick" x1={x} y1={y} x2={tickX} y2={tickY} />
            <text className="market-hex__label" x={labelX} y={labelY} textAnchor="middle" style={{ '--i': index } as CSSProperties}>
              <tspan x={labelX} dy="-0.35em">{site.name}</tspan>
              <tspan className="market-hex__score" x={labelX} dy="1.25em">{shown[index] ?? 0}</tspan>
            </text>
          </g>
        })}
      </g>
      <g className="market-hex__data">
        <g key={peerRun} className={peerRun ? 'market-hex__peer-layer is-opening' : 'market-hex__peer-layer'}>
          <polygon className="market-hex__peer" points={peerShape} />
          {peerSites.map((site, index) => {
            const dot = point(index, reach(site.score))
            return <circle key={`peer-${peerName}-${site.name}`} className="market-hex__peer-dot" cx={dot[0]} cy={dot[1]} r="3.4" />
          })}
        </g>
        <polygon className="market-hex__shape" points={shape} />
        <polygon className="market-hex__trace" points={shape} pathLength={1} />
        {reading.sites.map((site, index) => {
          const dot = point(index, reach(site.score))
          return <circle key={site.name} className="market-hex__dot" cx={dot[0]} cy={dot[1]} r="4.2" />
        })}
      </g>
    </svg>
    <ul className="market-hex__key">
      <li><i data-tone="self" />{name}</li>
      <li>
        <i data-tone="peers" />
        <select className="market-hex__pick" aria-label={`选择同${role}马匹对比`} value={peer?.id ?? ''} onChange={event => setPeerId(event.target.value)}>
          <option value="">{role}平均</option>
          {sameKind.map(horse => <option key={horse.id} value={horse.id}>{horse.name}</option>)}
        </select>
      </li>
    </ul>
  </figure>
}

function quoteMoveTone(delta: string) {
  if (delta.startsWith('+')) return 'up'
  if (delta.startsWith('-') || delta.startsWith('−')) return 'down'
  return 'flat'
}

function HorseFacts({ horse, className, kin = false }: {
  horse: MarketHorse
  className?: string
  kin?: boolean
}) {
  const parentName = (which: 'sire' | 'dam', name: string, id: string | null) => kin
    ? <KinTip relation={which === 'sire' ? '父马' : '母马'} name={name} parent={findMarketHorse(id ?? '')} />
    : name
  return <dl className={className ?? 'market-facts'}>
    <div><dt>编号</dt><dd>{horse.id}</dd></div>
    <div><dt>性别</dt><dd>{marketSexLabel[horse.sex]}</dd></div>
    <div><dt>毛色</dt><dd>{horse.coat}</dd></div>
    <div><dt>出生</dt><dd className="market-fact-date">{formatBirth(horse.birth)}</dd></div>
    <div><dt>所在</dt><dd>{horse.base}</dd></div>
    <div><dt>用途</dt><dd>{horse.role}</dd></div>
    <div><dt>父马</dt><dd>{parentName('sire', horse.sire, horse.sireId)}</dd></div>
    <div><dt>母马</dt><dd>{parentName('dam', horse.dam, horse.damId)}</dd></div>
    <div><dt>体高</dt><dd>{horse.height ?? '待补充'}</dd></div>
    <div><dt>报价状态</dt><dd>{horse.leaveLabel ? `${horse.leaveLabel}，报价暂停` : '报价中'}</dd></div>
  </dl>
}

function KinTip({ relation, name, parent }: { relation: string, name: string, parent: MarketHorse | undefined }) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const host = useRef<HTMLSpanElement>(null)
  const open = hover || focus
  useEffect(() => {
    const pop = host.current?.querySelector<HTMLElement>('.market-kin-pop')
    if (!pop || !open) return
    const place = () => {
      pop.style.transform = ''
      const box = pop.getBoundingClientRect()
      const margin = 12
      let shift = 0
      if (box.right > window.innerWidth - margin) shift = window.innerWidth - margin - box.right
      if (box.left + shift < margin) shift = margin - box.left
      pop.style.transform = shift ? `translateX(${shift}px)` : ''
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open])
  if (!parent) return <>{name}</>
  const panelId = `market-kin-${parent.id}`
  return <span ref={host} className="market-kin" data-open={open || undefined}
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    <button type="button" className="market-kin__name" aria-expanded={open} aria-controls={panelId}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
      {name}
    </button>
    <span className="market-kin-pop" id={panelId} role="region" aria-label={`${relation} ${parent.name}`} hidden={!open}>
      <img src={parent.photo} alt="" width="480" height="640" />
      <span className="market-kin-pop__body">
        <strong>{relation} {parent.name}</strong>
        <HorseFacts horse={parent} className="market-facts market-facts--kin" />
      </span>
    </span>
  </span>
}

function QuoteRow({ point, delta }: { point: QuotePoint, delta: string }) {
  return <tr>
    <td>{point.date}</td>
    <td>{point.price == null ? '缺测' : formatYuan(point.price)}</td>
    <td data-tone={quoteMoveTone(delta)}>{delta}</td>
  </tr>
}

class PriceChartBoundary extends Component<{ points: QuotePoint[], children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }

  render() {
    if (!this.state.failed) return this.props.children
    return <div className="market-chart__fallback">
      <p>走势图未能绘出，折线使用同一组报价。下方明细仍可阅读。</p>
      <PriceSpark points={this.props.points} width={360} height={180} />
    </div>
  }
}

export function MarketMissing() {
  return <main className="market" id="market-detail" tabIndex={-1}>
    <div className="market-wrap market-missing">
      <h1>没有这匹马的报价</h1>
      <p>这个编号不在当前的名单里。</p>
      <Link to="/market">返回产业市场一览</Link>
    </div>
  </main>
}
