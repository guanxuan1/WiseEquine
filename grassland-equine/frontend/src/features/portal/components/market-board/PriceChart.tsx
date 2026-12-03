import { useEffect, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  chartDomain,
  chartTicks,
  formatAxisYuan,
  formatYuan,
  shortDate,
  type MarketSpan,
  type QuotePoint,
} from '../../content/market'

interface PriceRow {
  date: string
  price: number | null
  compare: number | null
}

export default function PriceChart({ points, compare, span, name, compareName, animate }: {
  points: QuotePoint[]
  compare: QuotePoint[]
  span: MarketSpan
  name: string
  compareName: string
  animate: boolean
}) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [drawing, setDrawing] = useState(animate && !reduce)
  useEffect(() => {
    if (!drawing) return
    const timer = window.setTimeout(() => setDrawing(false), 1500)
    return () => window.clearTimeout(timer)
  }, [drawing])
  const compared = new Map(compare.map(point => [point.date, point.price]))
  const rows: PriceRow[] = points.map(point => ({ date: point.date, price: point.price, compare: compared.get(point.date) ?? null }))
  const domain = chartDomain([...points, ...compare])
  const ticks = chartTicks(points, span)
  return <ResponsiveContainer width="100%" height={360} initialDimension={{ width: 760, height: 360 }}>
    <AreaChart data={rows} margin={{ top: 16, right: 12, bottom: 4, left: 4 }}>
      <CartesianGrid stroke="rgb(197 202 186 / .22)" vertical={false} />
      <XAxis dataKey="date" ticks={ticks} tickFormatter={value => span === 365 ? `${Number(String(value).slice(5, 7))}月` : shortDate(String(value))}
        tick={{ fill: 'var(--smoke)', fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={16} />
      <YAxis width={58} domain={domain ?? ['auto', 'auto']} tickFormatter={value => formatAxisYuan(Number(value))}
        tick={{ fill: 'var(--smoke)', fontSize: 12 }} axisLine={false} tickLine={false} />
      <Tooltip content={({ active, payload }) => {
        const point = payload?.[0]?.payload as PriceRow | undefined
        if (!active || !point) return null
        return <div className="market-tip">
          <strong>{point.date}</strong>
          <span>{name} {point.price == null ? '当日缺测' : formatYuan(point.price)}</span>
          <span>{compareName} {point.compare == null ? '当日缺测' : formatYuan(point.compare)}</span>
        </div>
      }} />
      <Area type="monotone" dataKey="price" name={name} stroke="var(--citron)" strokeWidth={2.4}
        fill="var(--citron)" fillOpacity={0.18} connectNulls={false} dot={false}
        activeDot={{ r: 4, fill: 'var(--citron)', stroke: 'var(--night)' }}
        isAnimationActive={drawing} animationDuration={1400} animationEasing="ease-out" />
      <Area type="monotone" dataKey="compare" name={compareName} stroke="#6eb8ea" strokeWidth={2.2}
        fill="#6eb8ea" fillOpacity={0.42} connectNulls={false} dot={false}
        activeDot={{ r: 4, fill: '#6eb8ea', stroke: 'var(--night)' }}
        isAnimationActive={drawing} animationDuration={1400} animationEasing="ease-out" />
    </AreaChart>
  </ResponsiveContainer>
}
