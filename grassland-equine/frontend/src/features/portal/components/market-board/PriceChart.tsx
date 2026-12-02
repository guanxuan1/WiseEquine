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

export default function PriceChart({ points, span }: { points: QuotePoint[], span: MarketSpan }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [drawing, setDrawing] = useState(!reduce)
  useEffect(() => {
    if (reduce) return
    const timer = window.setTimeout(() => setDrawing(false), 1500)
    return () => window.clearTimeout(timer)
  }, [reduce])
  const domain = chartDomain(points)
  const ticks = chartTicks(points, span)
  return <ResponsiveContainer width="100%" height={360} initialDimension={{ width: 760, height: 360 }}>
    <AreaChart data={points} margin={{ top: 16, right: 12, bottom: 4, left: 4 }}>
      <CartesianGrid stroke="rgb(197 202 186 / .22)" vertical={false} />
      <XAxis dataKey="date" ticks={ticks} tickFormatter={value => span === 365 ? `${Number(String(value).slice(5, 7))}月` : shortDate(String(value))}
        tick={{ fill: 'var(--smoke)', fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={16} />
      <YAxis width={58} domain={domain ?? ['auto', 'auto']} tickFormatter={value => formatAxisYuan(Number(value))}
        tick={{ fill: 'var(--smoke)', fontSize: 12 }} axisLine={false} tickLine={false} />
      <Tooltip content={({ active, payload }) => {
        const point = payload?.[0]?.payload as QuotePoint | undefined
        if (!active || !point) return null
        return <div className="market-tip">
          <strong>{point.date}</strong>
          <span>{point.price == null ? '当日缺测' : formatYuan(point.price)}</span>
        </div>
      }} />
      <Area type="monotone" dataKey="price" name="报价" stroke="var(--citron)" strokeWidth={2.4}
        fill="var(--citron)" fillOpacity={0.18} connectNulls={false} dot={false}
        activeDot={{ r: 4, fill: 'var(--citron)', stroke: 'var(--night)' }}
        isAnimationActive={drawing} animationDuration={1400} animationEasing="ease-out" />
    </AreaChart>
  </ResponsiveContainer>
}
