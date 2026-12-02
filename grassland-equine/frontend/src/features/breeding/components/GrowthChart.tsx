import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface GrowthPoint {
  date: string
  value: number
  recorder: string
  method: string
}

export default function GrowthChart({ points, unit, label, stroke = 'var(--forest)', height = 280 }: { points: GrowthPoint[], unit: string, label: string, stroke?: string, height?: number }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="breed-chart" style={{ height }}>
    <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 640, height }}>
      <LineChart data={points} margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
        <XAxis dataKey="date" tick={{ fill: 'var(--olive)', fontSize: 12 }} />
        <YAxis width={56} tick={{ fill: 'var(--olive)', fontSize: 12 }} unit={unit} domain={['dataMin - 4', 'dataMax + 4']} />
        <Tooltip content={({ active, payload }) => {
          const point = payload?.[0]?.payload as GrowthPoint | undefined
          if (!active || !point) return null
          return <div className="breed-tip">
            <strong>{point.date}</strong>
            <span>{label} {point.value} {unit}</span>
            <span>{point.method} · {point.recorder}</span>
          </div>
        }} />
        <Line type="monotone" dataKey="value" name={label} stroke={stroke} strokeWidth={2.4}
          dot={{ r: 3 }} isAnimationActive={!reduce} />
      </LineChart>
    </ResponsiveContainer>
  </div>
}
