import { useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useMarketRise } from './MarketRise'
import { Link } from 'react-router-dom'
import {
  currentPrice,
  describeChange,
  formatYuan,
  marketHorses,
  marketPulse,
  marketRoles,
  recentMonth,
  recentQuarter,
  summarize,
  type MarketHorse,
} from '../../content/market'

const focusKey = 'market:focus'

export function rememberMarketHorse(id: string) {
  try { sessionStorage.setItem(focusKey, id) } catch { /* 隐私模式仍可进入详情。 */ }
}

export function takeMarketFocus() {
  try {
    const id = sessionStorage.getItem(focusKey)
    if (id) sessionStorage.removeItem(focusKey)
    return id
  } catch {
    return null
  }
}

function vars(entries: Record<string, string | number>) {
  return entries as CSSProperties
}

const roleInk: Record<string, string> = {
  种用: '#f73337',
  赛用: '#ff812e',
  繁殖: '#ffd042',
  骑乘: '#7ee8dc',
  育成: '#5a94e0',
  幼驹: '#3ec4e6',
  待定: '#ee5b78',
}

type MarkName = 'circle' | 'square' | 'triangle' | 'diamond' | 'pentagon' | 'star' | 'plus'

const roleMark: Record<string, MarkName> = {
  种用: 'circle',
  赛用: 'square',
  繁殖: 'triangle',
  骑乘: 'diamond',
  育成: 'pentagon',
  幼驹: 'star',
  待定: 'plus',
}

function inkOf(role: string) {
  return roleInk[role] ?? '#c5caba'
}

function coreOf(role: string) {
  const hex = inkOf(role).replace('#', '')
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16)
  const mix = (value: number, toward: number) => Math.round(value + (toward - value) * 0.16).toString(16).padStart(2, '0')
  return `#${mix(channel(0), 246)}${mix(channel(2), 245)}${mix(channel(4), 233)}`
}

function markOf(role: string): MarkName {
  return roleMark[role] ?? 'circle'
}

export function MarketQuoteStats() {
  const pulse = marketPulse()
  const whole = Math.max(pulse.marks.length, 1)

  return <dl className="market-pulse__counts">
      <div data-tone="up"><dt>上涨</dt><dd>{pulse.up}</dd><span style={vars({ '--share': pulse.up / whole })} /></div>
      <div data-tone="down"><dt>下跌</dt><dd>{pulse.down}</dd><span style={vars({ '--share': pulse.down / whole })} /></div>
      <div data-tone="flat"><dt>持平</dt><dd>{pulse.flat}</dd><span style={vars({ '--share': pulse.flat / whole })} /></div>
      <div data-tone="none"><dt>暂停</dt><dd>{pulse.paused}</dd><span style={vars({ '--share': pulse.paused / whole })} /></div>
    </dl>
}

export function MarketPulse() {
  const chartRef = useMarketRise<HTMLDivElement>()
  const tapeRef = useMarketRise<HTMLDivElement>()
  const roles = marketRoles().filter(role => marketHorses.some(horse => horse.role === role && currentPrice(horse) != null))

  return <section className="market-pulse" id="market-pulse" aria-labelledby="market-role-title">
    <div ref={chartRef} className="market-scatter market-rise">
      <div className="market-scatter__head">
        <h2 id="market-role-title">各用途报价</h2>
        <ul className="market-scatter__legend">
          {roles.map(role => <li key={role}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><Mark shape={markOf(role)} x={8} y={8} size={5.5} fill={inkOf(role)} /></svg>
            {role}
          </li>)}
        </ul>
      </div>
      <RoleScatter roles={roles} />
    </div>
    <MarketTape tapeRef={tapeRef} />
  </section>
}

function shortDate(iso: string) {
  const [, month, day] = iso.split('-')
  return `${Number(month)}/${Number(day)}`
}

function polygon(sides: number, x: number, y: number, radius: number, turn: number) {
  return Array.from({ length: sides }, (_, index) => {
    const angle = turn + (index * 2 * Math.PI) / sides
    return `${x + Math.cos(angle) * radius},${y + Math.sin(angle) * radius}`
  }).join(' ')
}

function star(x: number, y: number, radius: number) {
  return Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5
    const reach = index % 2 === 0 ? radius : radius * 0.45
    return `${x + Math.cos(angle) * reach},${y + Math.sin(angle) * reach}`
  }).join(' ')
}

function Mark({ shape, x, y, size, fill }: { shape: MarkName, x: number, y: number, size: number, fill: string }) {
  if (shape === 'circle') return <circle className="market-scatter__mark" cx={x} cy={y} r={size * 0.72} fill={fill} />
  if (shape === 'square') return <rect className="market-scatter__mark" x={x - size} y={y - size} width={size * 2} height={size * 2} fill={fill} />
  if (shape === 'plus') {
    const arm = size * 0.38
    return <path className="market-scatter__mark" fill={fill} d={`M${x - arm} ${y - size}H${x + arm}V${y - arm}H${x + size}V${y + arm}H${x + arm}V${y + size}H${x - arm}V${y + arm}H${x - size}V${y - arm}H${x - arm}Z`} />
  }
  const points = shape === 'star'
    ? star(x, y, size)
    : polygon(shape === 'triangle' ? 3 : shape === 'diamond' ? 4 : 5, x, y, size, shape === 'diamond' ? Math.PI / 4 : -Math.PI / 2)
  return <polygon className="market-scatter__mark" points={points} fill={fill} />
}

function RoleScatter({ roles }: { roles: string[] }) {
  const groups = roles.map(role => ({
    role,
    series: marketHorses.filter(horse => horse.role === role).map(horse => recentQuarter(horse)).filter(points => points.length > 0),
  })).filter(group => group.series.length > 0)
  const length = groups[0]?.series[0]?.length ?? 0
  const dates = groups[0]?.series[0]?.map(point => point.date) ?? []
  const indexSet = new Set<number>()
  for (let index = 0; index < length; index += 14) indexSet.add(index)
  if (length > 0) indexSet.add(length - 1)
  for (const tick of [0, 30, 60, length - 1]) {
    if (tick < 0 || tick >= length) continue
    const near = [...indexSet].find(index => index !== tick && Math.abs(index - tick) <= 6)
    if (near != null) indexSet.delete(near)
    indexSet.add(tick)
  }
  const indexes = [...indexSet].sort((left, right) => left - right)
  const samples = groups.flatMap(group => indexes.flatMap(index => {
    const prices = group.series.flatMap(series => {
      const price = series[index]?.price
      return price == null ? [] : [price]
    })
    const date = dates[index]
    if (!prices.length || !date) return []
    return [{ role: group.role, date, index, avg: prices.reduce((sum, price) => sum + price, 0) / prices.length }]
  }))
  if (!samples.length) return <p>这一季度没有可绘制的报价。</p>
  const maxWan = Math.max(...samples.map(point => point.avg / 10000))
  const top = Math.max(5, Math.ceil(maxWan / 5) * 5)
  const yTicks = Array.from({ length: top / 5 + 1 }, (_, index) => index * 5)
  const xTicks = [0, 30, 60, length - 1].filter((index, position, all) => index >= 0 && index < length && all.indexOf(index) === position)
  const width = 920
  const height = 360
  const left = 58
  const right = 32
  const plotTop = 36
  const plotBottom = 36
  const plotW = width - left - right
  const plotH = height - plotTop - plotBottom
  const last = Math.max(length - 1, 1)
  const xOf = (index: number) => left + (index / last) * plotW
  const yOf = (yuan: number) => plotTop + (1 - yuan / 10000 / top) * plotH
  const plotRef = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<{ x: number, y: number, flip: boolean, role: string, price: string, date: string } | null>(null)
  function showTip(event: { currentTarget: SVGGElement }, point: { role: string, date: string, avg: number }) {
    const host = plotRef.current
    if (!host) return
    const box = host.getBoundingClientRect()
    const mark = event.currentTarget.getBoundingClientRect()
    const x = mark.left + mark.width / 2 - box.left
    const y = mark.top - box.top
    setTip({ x, y, flip: x > box.width * 0.78, role: point.role, price: formatYuan(Math.round(point.avg)), date: shortDate(point.date) })
  }
  return <div className="market-scatter__plot" ref={plotRef}>
    <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="近一季度各用途平均报价，单位万元">
      <defs>
        <filter id="market-ray-wide" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id="market-ray-soft" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>
      {yTicks.map(tick => <line key={tick} className="market-scatter__grid" x1={left} y1={yOf(tick * 10000)} x2={width - right} y2={yOf(tick * 10000)} />)}
      {xTicks.map(index => <line key={index} className="market-scatter__grid" x1={xOf(index)} y1={plotTop} x2={xOf(index)} y2={plotTop + plotH} />)}
      <line className="market-scatter__axis" x1={left} y1={plotTop} x2={left} y2={plotTop + plotH} />
      <line className="market-scatter__axis" x1={left} y1={plotTop + plotH} x2={width - right} y2={plotTop + plotH} />
      {yTicks.map(tick => <text key={tick} className="market-scatter__label" x={left - 8} y={yOf(tick * 10000)} textAnchor="end" dominantBaseline="middle">{tick}</text>)}
      <text className="market-scatter__unit" x={left - 8} y={16} textAnchor="end">万元</text>
      {xTicks.map(index => <text key={index} className="market-scatter__label" x={xOf(index)} y={plotTop + plotH + 22} textAnchor="middle">{shortDate(dates[index] ?? '')}</text>)}
      <g className="market-scatter__rays">
        {groups.map(group => {
          const line = samples.filter(point => point.role === group.role).sort((leftPoint, rightPoint) => leftPoint.index - rightPoint.index)
          if (line.length < 2) return null
          const points = line.map(point => `${xOf(point.index)},${yOf(point.avg)}`).join(' ')
          const stroke = inkOf(group.role)
          return <g key={group.role}>
            <polyline className="market-scatter__diffuse" points={points} stroke={stroke} filter="url(#market-ray-wide)" />
            <polyline className="market-scatter__halo" points={points} stroke={stroke} filter="url(#market-ray-soft)" />
            <polyline className="market-scatter__core" points={points} stroke={coreOf(group.role)} />
          </g>
        })}
      </g>
      {samples.map(point => <g key={`${point.role}-${point.date}`} className="market-scatter__dot" style={vars({ '--t': point.index / last })} tabIndex={0}
        aria-label={`${point.role} ${shortDate(point.date)} ${formatYuan(Math.round(point.avg))}`}
        onPointerEnter={event => showTip(event, point)} onPointerLeave={() => setTip(null)}
        onFocus={event => showTip(event, point)} onBlur={() => setTip(null)}>
        <circle cx={xOf(point.index)} cy={yOf(point.avg)} r="12" fill="transparent" />
        <Mark shape={markOf(point.role)} x={xOf(point.index)} y={yOf(point.avg)} size={6.4} fill={inkOf(point.role)} />
      </g>)}
    </svg>
    {tip ? <p className="market-scatter__tip" style={{ left: tip.x, top: tip.y }} data-flip={tip.flip || undefined}>
      <strong>{tip.role}</strong>
      <span>{tip.date}</span>
      <b>{tip.price}</b>
    </p> : null}
  </div>
}

function MarketTape({ tapeRef }: { tapeRef: RefObject<HTMLDivElement | null> }) {
  const order = new Map(marketPulse().marks.map((mark, index) => [mark.id, index]))
  const horses = [...marketHorses].sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0))
  const mid = Math.ceil(horses.length / 2)
  const rows = [horses.slice(0, mid), horses.slice(mid)].filter(row => row.length > 0)
  return <div ref={tapeRef} className="market-tape market-rise" style={vars({ '--d': '.08s' })}>
    {rows.map((row, index) => <div key={row[0]?.id} className={index === 0 ? 'market-tape__row' : 'market-tape__row market-tape__row--back'}>
      <div className="market-tape__track">
        <TapeSet horses={row} />
        <TapeSet horses={row} hidden />
      </div>
    </div>)}
  </div>
}

function TapeSet({ horses, hidden = false }: { horses: MarketHorse[], hidden?: boolean }) {
  return <ul className="market-tape__set" aria-hidden={hidden || undefined}>
    {horses.map(horse => {
      const price = currentPrice(horse)
      const change = describeChange(summarize(recentMonth(horse)))
      return <li key={horse.id}>
        <Link to={`/market/${horse.id}?span=90`} tabIndex={hidden ? -1 : undefined} onClick={() => rememberMarketHorse(horse.id)}>
          <img src={horse.photo} alt="" width="480" height="640" />
          <span>
            <strong>{horse.name}</strong>
            <b>{price == null ? '报价暂停' : formatYuan(price)}</b>
            <small>
              {horse.leaveLabel ? horse.leaveLabel : <>
                <span className="market-delta__base">较上月</span>
                <span data-tone={change.tone}>{change.percent}</span>
              </>}
            </small>
          </span>
        </Link>
      </li>
    })}
  </ul>
}
