import { useEffect, useRef } from 'react'
import { beatTimes, gaitSignal, limbLabel, limbOrder, touchdownOf } from './gait.data'
import type { Gait } from './gait.data'

const W = 760
const H = 240
const PAD_L = 56
const PAD_R = 18
const PAD_T = 22
const PAD_B = 34

/** 蹄序图：每一拍占一行，同拍落地的蹄并排画在同一格。 */
function drawFootfall(canvas: HTMLCanvasElement, gait: Gait) {
  const ink = canvas.getContext('2d')
  if (!ink) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
  canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  const scale = Math.min(canvas.width / W, canvas.height / H)
  ink.setTransform(1, 0, 0, 1, 0, 0)
  ink.clearRect(0, 0, canvas.width, canvas.height)
  ink.scale(scale, scale)

  const plotW = W - PAD_L - PAD_R
  const plotH = H - PAD_T - PAD_B
  const rows = limbOrder.length
  const rowH = plotH / rows

  ink.font = '11px system-ui, sans-serif'
  ink.textBaseline = 'middle'

  // 行标签与基线
  limbOrder.forEach((limb, index) => {
    const y = PAD_T + rowH * (index + 0.5)
    ink.fillStyle = 'rgba(87, 99, 67, .82)'
    ink.textAlign = 'right'
    ink.fillText(limbLabel[limb], PAD_L - 10, y)
    ink.strokeStyle = 'rgba(87, 99, 67, .16)'
    ink.lineWidth = 1
    ink.beginPath()
    ink.moveTo(PAD_L, Math.round(y) + 0.5)
    ink.lineTo(PAD_L + plotW, Math.round(y) + 0.5)
    ink.stroke()
  })

  // 支撑条
  gait.supports.forEach(support => {
    const index = limbOrder.indexOf(support.limb)
    if (index < 0) return
    const y = PAD_T + rowH * (index + 0.5)
    const barH = Math.min(16, rowH * 0.42)
    support.spans.forEach(([start, end]) => {
      const x = PAD_L + start * plotW
      const width = (end - start) * plotW
      ink.fillStyle = 'rgba(160, 176, 92, .55)'
      roundRect(ink, x, y - barH / 2, width, barH, 4)
      ink.fill()
      // 跨零点的一段单独画到右端
      if (end < start) {
        const tail = end * plotW
        ink.fillStyle = 'rgba(160, 176, 92, .55)'
        roundRect(ink, PAD_L + tail, y - barH / 2, plotW - tail, barH, 4)
        ink.fill()
      }
    })
  })

  // 落蹄标记。同一拍的多只蹄画在各自行上，共用同一时刻。
  gait.footfall.flat().forEach(limb => {
    const index = limbOrder.indexOf(limb)
    if (index < 0) return
    const x = PAD_L + touchdownOf(gait, limb) * plotW
    const y = PAD_T + rowH * (index + 0.5)
    ink.beginPath()
    ink.arc(x, y, 4.5, 0, Math.PI * 2)
    ink.fillStyle = '#24291d'
    ink.fill()
  })

  // 拍号分隔
  const gaps = gait.beats
  for (let beat = 1; beat < gaps; beat++) {
    const x = PAD_L + (beat / gaps) * plotW
    ink.strokeStyle = 'rgba(87, 99, 67, .28)'
    ink.setLineDash([4, 4])
    ink.beginPath()
    ink.moveTo(Math.round(x) + 0.5, PAD_T)
    ink.lineTo(Math.round(x) + 0.5, PAD_T + plotH)
    ink.stroke()
    ink.setLineDash([])
  }

  // 时间轴
  ink.strokeStyle = 'rgba(87, 99, 67, .3)'
  ink.beginPath()
  ink.moveTo(PAD_L, PAD_T + plotH + 0.5)
  ink.lineTo(PAD_L + plotW, PAD_T + plotH + 0.5)
  ink.stroke()
  ink.fillStyle = 'rgba(87, 99, 67, .82)'
  ink.textAlign = 'left'
  ink.fillText('一个步周期', PAD_L, PAD_T + plotH + 18)
  ink.textAlign = 'right'
  ink.fillText(`${gait.beats} 拍`, PAD_L + plotW, PAD_T + plotH + 18)
}

function roundRect(ink: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ink.beginPath()
  ink.moveTo(x + radius, y)
  ink.arcTo(x + w, y, x + w, y + h, radius)
  ink.arcTo(x + w, y + h, x, y + h, radius)
  ink.arcTo(x, y + h, x, y, radius)
  ink.arcTo(x, y, x + w, y, radius)
  ink.closePath()
}

/** 惯性信号波形。 */
function drawSignal(canvas: HTMLCanvasElement, gait: Gait) {
  const ink = canvas.getContext('2d')
  if (!ink) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
  canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  const scale = Math.min(canvas.width / W, canvas.height / H)
  ink.setTransform(1, 0, 0, 1, 0, 0)
  ink.clearRect(0, 0, canvas.width, canvas.height)
  ink.scale(scale, scale)

  const points = gaitSignal(gait)
  const plotW = W - PAD_L - PAD_R
  const plotH = H - PAD_T - PAD_B
  const max = 72
  const min = -22
  const toY = (value: number) => PAD_T + plotH - ((value - min) / (max - min)) * plotH
  const toX = (position: number) => PAD_L + position * plotW

  // 零线
  ink.strokeStyle = 'rgba(87, 99, 67, .28)'
  ink.setLineDash([3, 5])
  ink.beginPath()
  ink.moveTo(PAD_L, Math.round(toY(0)) + 0.5)
  ink.lineTo(PAD_L + plotW, Math.round(toY(0)) + 0.5)
  ink.stroke()
  ink.setLineDash([])

  // 落蹄竖线：每一拍一条
  beatTimes(gait).forEach(at => {
    const x = PAD_L + at * plotW
    ink.strokeStyle = 'rgba(87, 99, 67, .22)'
    ink.beginPath()
    ink.moveTo(Math.round(x) + 0.5, PAD_T)
    ink.lineTo(Math.round(x) + 0.5, PAD_T + plotH)
    ink.stroke()
  })

  // 波形
  ink.beginPath()
  points.forEach((point, index) => {
    const x = toX(point.position)
    const y = toY(point.signal)
    if (index === 0) ink.moveTo(x, y)
    else ink.lineTo(x, y)
  })
  ink.lineWidth = 2
  ink.strokeStyle = '#576343'
  ink.lineJoin = 'round'
  ink.lineCap = 'round'
  ink.stroke()

  ink.font = '11px system-ui, sans-serif'
  ink.fillStyle = 'rgba(87, 99, 67, .82)'
  ink.textAlign = 'right'
  ink.textBaseline = 'middle'
  ink.fillText('支撑', PAD_L - 10, toY(max * 0.72))
  ink.fillText('摆动', PAD_L - 10, toY(min * 0.5))
}

export function GaitCharts({ gait }: { gait: Gait }) {
  const footfallRef = useRef<HTMLCanvasElement>(null)
  const signalRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const footfall = footfallRef.current
    const signal = signalRef.current
    if (!footfall || !signal) return
    // 弹框用 showModal 打开，子组件的首次绘制往往发生在对话框还没显示时，
    // 这时画布宽度是 0。等它有了宽度再画。
    const draw = () => {
      if (footfall.clientWidth === 0) return
      drawFootfall(footfall, gait)
      drawSignal(signal, gait)
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(footfall)
    return () => observer.disconnect()
  }, [gait])

  return <div className="gait-charts">
    <figure className="gait-chart">
      <canvas ref={footfallRef} role="img"
        aria-label={`${gait.label}的蹄序图：${gait.footfall.map(beat => beat.map(limb => limbLabel[limb]).join('与')).join('，然后')}`} />
      <figcaption>蹄序与支撑期</figcaption>
    </figure>
    <figure className="gait-chart">
      <canvas ref={signalRef} role="img"
        aria-label={`${gait.label}的示意惯性信号波形`} />
      <figcaption>示意惯性信号</figcaption>
    </figure>
  </div>
}
