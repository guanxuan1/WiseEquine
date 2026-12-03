import { sparkline, type QuotePoint } from '../../content/market'
import { useMarketRise } from './MarketRise'

export function RevealSpark({ points }: { points: QuotePoint[] }) {
  const ref = useMarketRise<HTMLSpanElement>()
  return <span ref={ref} className="market-spark-host"><PriceSpark points={points} /></span>
}

export function PriceSpark({
  points,
  width = 160,
  height = 42,
}: {
  points: QuotePoint[]
  width?: number
  height?: number
}) {
  const runs = sparkline(points, width, height)
  if (!runs.length) return null
  return <svg className="market-spark" viewBox={`0 0 ${width} ${height}`} width="100%" height={height} aria-hidden="true" preserveAspectRatio="none">
    {runs.map((run, index) => run.length < 2
      ? <circle key={index} cx={run[0]?.x} cy={run[0]?.y} r="2.2" fill="var(--citron)" />
      : <polyline key={index} points={run.map(point => `${point.x},${point.y}`).join(' ')} fill="none" stroke="var(--citron)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
  </svg>
}
