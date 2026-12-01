import { Line, LineChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { contact, gaitSamples, liftOff } from './data-studio.data'

export default function GaitWaveform() {
  return <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 110 }}>
    <LineChart data={gaitSamples} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
      <XAxis type="number" dataKey="position" domain={[0, 480]} hide />
      <YAxis type="number" domain={[-36, 74]} hide />
      <ReferenceLine y={0} stroke="var(--studio-grid)" strokeDasharray="3 5" />
      <ReferenceLine x={contact} stroke="var(--studio-grid)" strokeDasharray="3 5" />
      <ReferenceLine x={liftOff} stroke="var(--studio-grid)" strokeDasharray="3 5" />
      <Line type="monotone" dataKey="signal" stroke="var(--studio-accent)" strokeWidth={2.5}
        dot={false} activeDot={false} isAnimationActive={false} strokeLinecap="round" />
    </LineChart>
  </ResponsiveContainer>
}
