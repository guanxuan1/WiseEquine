import type { FulfillmentStep } from '@/types'
import { buildWavyPath, pointOnWavyPath, type PathPoint } from '@/utils/wavyPath'

export interface TimelineLayout {
  path: PathPoint[]
  padX: number
  pathW: number
  pathH: number
  baseY: number
}

export function buildTimelineLayout(width: number, height: number): TimelineLayout {
  const padX = width * 0.06
  const pathW = width - padX * 2
  const pathH = height * 0.34
  const baseY = height * 0.5
  const path = buildWavyPath(pathW, pathH, 2.2, 0.26, 0.5).map((p) => ({
    x: p.x + padX,
    y: p.y + baseY - pathH * 0.5,
  }))
  return { path, padX, pathW, pathH, baseY }
}

/** 静态背景：深色渐变 */
export function drawTimelineBackdrop(
  ctx: CanvasRenderingContext2D,
  layout: TimelineLayout,
  width: number,
  height: number,
) {
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, '#030305')
  bg.addColorStop(0.45, '#0a0a0f')
  bg.addColorStop(1, '#050508')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = 'rgba(255,255,255,0.025)'
  ctx.lineWidth = 1
  ctx.setLineDash([4, 14])
  ctx.beginPath()
  ctx.moveTo(layout.padX, layout.baseY)
  ctx.lineTo(width - layout.padX, layout.baseY)
  ctx.stroke()
  ctx.setLineDash([])
}

interface RiverLayer {
  width: number
  color: string
}

/** 未完成段：细暗灯带 */
const PENDING_STRIP_LAYERS: RiverLayer[] = [
  { width: 14, color: 'rgba(14, 20, 34, 0.35)' },
  { width: 8, color: 'rgba(32, 42, 62, 0.45)' },
  { width: 3, color: 'rgba(72, 84, 104, 0.5)' },
]

/** 已完成段：窄蓝灯带（非整段光晕） */
const ACTIVE_STRIP_LAYERS: RiverLayer[] = [
  { width: 18, color: 'rgba(8, 36, 72, 0.22)' },
  { width: 12, color: 'rgba(18, 62, 118, 0.32)' },
  { width: 7, color: 'rgba(42, 118, 188, 0.48)' },
  { width: 4, color: 'rgba(96, 178, 232, 0.62)' },
  { width: 2, color: 'rgba(186, 230, 253, 0.88)' },
]

const PROGRESS_FEATHER = 0.08

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t)
  const g = Math.round(a[1] + (b[1] - a[1]) * t)
  const bl = Math.round(a[2] + (b[2] - a[2]) * t)
  return `rgb(${r}, ${g}, ${bl})`
}

/** 左→右蓝色渐变：青 → 天蓝 → 靛 */
export function riverGradientColor(t: number, alpha = 1): string {
  const clamp = Math.max(0, Math.min(1, t))
  let rgb: string
  if (clamp < 0.5) {
    rgb = mixRgb([34, 211, 238], [59, 130, 246], clamp / 0.5)
  } else {
    rgb = mixRgb([59, 130, 246], [99, 102, 241], (clamp - 0.5) / 0.5)
  }
  if (alpha >= 1) return rgb
  const m = rgb.match(/rgb\((\d+), (\d+), (\d+)\)/)
  if (!m) return rgb
  return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${alpha})`
}

export function getStepRiverColor(
  stepIndex: number,
  totalSteps: number,
  status: FulfillmentStep['status'],
): string {
  if (status === 'active') return '#38bdf8'
  if (status === 'pending') return '#64748b'
  const t = totalSteps <= 1 ? 0.5 : stepIndex / (totalSteps - 1)
  return riverGradientColor(t)
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)))
  return t * t * (3 - 2 * t)
}

function withAlpha(rgba: string, mult: number): string {
  const m = rgba.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/)
  if (!m) return rgba
  const a = Math.min(1, parseFloat(m[4]) * mult)
  return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${a})`
}

function activeSegmentAlpha(midT: number, progressT: number): number {
  if (midT > progressT) return 0
  if (midT > progressT - PROGRESS_FEATHER) {
    return 1 - smoothstep(progressT - PROGRESS_FEATHER, progressT, midT)
  }
  return 1
}

function pendingSegmentAlpha(midT: number, progressT: number): number {
  if (midT < progressT - PROGRESS_FEATHER * 0.5) return 0.4
  if (midT < progressT + PROGRESS_FEATHER) {
    return 0.4 - smoothstep(progressT - PROGRESS_FEATHER * 0.5, progressT + PROGRESS_FEATHER, midT) * 0.15
  }
  return 0.55
}

function drawSegmentedStrip(
  ctx: CanvasRenderingContext2D,
  path: PathPoint[],
  t0: number,
  t1: number,
  layers: RiverLayer[],
  mode: 'active' | 'pending',
  progressT: number,
) {
  if (t1 <= t0) return
  const segments = 48
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  for (let li = 0; li < layers.length; li++) {
    const layer = layers[li]
    for (let s = 0; s < segments; s++) {
      const a0 = t0 + ((t1 - t0) * s) / segments
      const a1 = t0 + ((t1 - t0) * (s + 1)) / segments
      const midT = (a0 + a1) / 2

      const boundaryAlpha =
        mode === 'active' ? activeSegmentAlpha(midT, progressT) : pendingSegmentAlpha(midT, progressT)
      if (boundaryAlpha <= 0.01) continue

      ctx.beginPath()
      strokePathRange(ctx, path, a0, a1)
      ctx.strokeStyle = withAlpha(layer.color, boundaryAlpha)
      ctx.lineWidth = layer.width
      ctx.stroke()
    }
  }
}

/** 灯带上唯一流动光点 */
function drawTravelingDot(
  ctx: CanvasRenderingContext2D,
  path: PathPoint[],
  t0: number,
  t1: number,
  time: number,
) {
  if (t1 <= t0) return
  const dotT = t0 + (((time * 0.00018) % 1) * (t1 - t0))
  const pt = pointOnWavyPath(path, dotT)
  const pulse = 0.88 + Math.sin(time * 0.0035) * 0.12

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'

  ctx.beginPath()
  ctx.arc(pt.x, pt.y, 10 * pulse, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(pt.x, pt.y, 4.5 * pulse, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(224, 242, 254, 0.95)'
  ctx.shadowBlur = 14
  ctx.shadowColor = '#38bdf8'
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.restore()
}

function strokePathRange(
  ctx: CanvasRenderingContext2D,
  path: PathPoint[],
  t0: number,
  t1: number,
) {
  if (path.length < 2 || t1 <= t0) return
  const n = path.length - 1
  const p0 = pointOnWavyPath(path, t0)
  ctx.moveTo(p0.x, p0.y)
  const i0 = Math.ceil(t0 * n)
  const i1 = Math.floor(t1 * n)
  for (let i = i0; i <= i1; i++) ctx.lineTo(path[i].x, path[i].y)
  const p1 = pointOnWavyPath(path, t1)
  ctx.lineTo(p1.x, p1.y)
}

function drawStripCenterLine(
  ctx: CanvasRenderingContext2D,
  path: PathPoint[],
  t0: number,
  t1: number,
  progressT: number,
) {
  if (t1 <= t0) return
  const segments = 32
  ctx.lineCap = 'round'

  for (let s = 0; s < segments; s++) {
    const a0 = t0 + ((t1 - t0) * s) / segments
    const a1 = t0 + ((t1 - t0) * (s + 1)) / segments
    const midT = (a0 + a1) / 2
    const alpha = activeSegmentAlpha(midT, progressT)
    if (alpha <= 0.02) continue

    ctx.beginPath()
    strokePathRange(ctx, path, a0, a1)
    ctx.strokeStyle = `rgba(224, 242, 254, ${0.28 * alpha})`
    ctx.lineWidth = 0.8
    ctx.stroke()
  }
}

/** 进度线分界：已完成段 t∈[0, progressT]，未完成段 t∈[progressT, 1] */
export function getTimelineProgressT(steps: FulfillmentStep[]): number {
  if (steps.length <= 1) return 1
  const activeIdx = steps.findIndex((s) => s.status === 'active')
  const splitIdx =
    activeIdx >= 0
      ? activeIdx
      : steps.reduce((last, s, i) => (s.status === 'completed' ? i : last), -1)
  if (splitIdx < 0) return 0
  return splitIdx / (steps.length - 1)
}

export function drawTimelineSpine(
  ctx: CanvasRenderingContext2D,
  layout: TimelineLayout,
  time: number,
  steps: FulfillmentStep[],
) {
  const { path } = layout
  const progressT = getTimelineProgressT(steps)

  drawSegmentedStrip(ctx, path, 0, 1, PENDING_STRIP_LAYERS, 'pending', progressT)

  if (progressT > 0) {
    drawSegmentedStrip(ctx, path, 0, progressT, ACTIVE_STRIP_LAYERS, 'active', progressT)
    drawStripCenterLine(ctx, path, 0, progressT, progressT)
    drawTravelingDot(ctx, path, 0, progressT, time)
  }
}

export function getStepPoint(layout: TimelineLayout, index: number, total: number) {
  const t = total <= 1 ? 0.5 : index / (total - 1)
  return pointOnWavyPath(layout.path, t)
}

export function drawEndpointOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  _time: number,
  align: 'left' | 'right',
) {
  const r = 16
  ctx.beginPath()
  ctx.arc(x, y, r + 6, 0, Math.PI * 2)
  ctx.fillStyle = `${color}22`
  ctx.fill()

  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.shadowBlur = 16
  ctx.shadowColor = color
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  ctx.font = '600 14px system-ui,sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.78)'
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(label, align === 'left' ? x + r + 10 : x - r - 10, y)
}

export function drawStepNode(
  ctx: CanvasRenderingContext2D,
  pt: { x: number; y: number },
  step: FulfillmentStep,
  index: number,
  total: number,
  highlight: boolean,
  time: number,
  layout: TimelineLayout,
  selected = false,
) {
  const isActive = step.status === 'active'
  const isDone = step.status === 'completed'
  const isPending = step.status === 'pending'
  const above = index % 2 === 0
  const pulse = isActive ? 0.92 + Math.sin(time * 0.0038) * 0.08 : 1
  const r = isActive ? 18 * pulse : isDone ? 11 : 12

  const t = total <= 1 ? 0.5 : index / (total - 1)
  const nodeColor = isPending
    ? 'transparent'
    : isActive
      ? '#38bdf8'
      : riverGradientColor(t, 0.55)

  if (selected) {
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r + 7, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }

  if (isPending) {
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r - 5, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()
  } else if (isActive) {
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r + 14, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r + 6, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(147, 215, 252, 0.22)'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.fillStyle = nodeColor
    ctx.shadowBlur = 32
    ctx.shadowColor = '#38bdf8'
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'
    ctx.lineWidth = 2.5
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.fill()

    ctx.font = '700 11px system-ui,sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(index + 1).padStart(2, '0'), pt.x, pt.y)
  } else {
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r + 2, 0, Math.PI * 2)
    ctx.fillStyle = `${nodeColor}18`
    ctx.fill()

    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.fillStyle = nodeColor
    ctx.shadowBlur = highlight ? 8 : 3
    ctx.shadowColor = riverGradientColor(t)
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.font = '600 10px system-ui,sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(index + 1).padStart(2, '0'), pt.x, pt.y)
  }

  const labelY = above ? pt.y - STEP_LABEL_OFFSET : pt.y + STEP_LABEL_OFFSET
  ctx.strokeStyle = selected
    ? 'rgba(255,255,255,0.45)'
    : highlight || isActive
      ? 'rgba(255,255,255,0.28)'
      : 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(pt.x, pt.y + (above ? -r - 3 : r + 3))
  ctx.lineTo(pt.x, labelY + (above ? STEP_CONNECTOR_GAP : -STEP_CONNECTOR_GAP))
  ctx.stroke()

  void layout
}

const STEP_CARD_W = 148
const STEP_CARD_H = 62
/** 节点到标签区的垂直距离（灯带较窄，适当缩短） */
export const STEP_LABEL_OFFSET = 118
export const STEP_CONNECTOR_GAP = 44
/** 展开详情额外向上/下占用的高度估计（供布局计算） */
export const STEP_EXPAND_EXTRA_H = 230

export { STEP_CARD_W, STEP_CARD_H }

export interface StepAnchor {
  nodeX: number
  nodeY: number
  cardCenterX: number
  cardTop: number
  cardLeft: number
  cardWidth: number
  cardHeight: number
  above: boolean
}

export function getStepAnchor(layout: TimelineLayout, index: number, total: number): StepAnchor {
  const pt = getStepPoint(layout, index, total)
  const above = index % 2 === 0
  const labelY = above ? pt.y - STEP_LABEL_OFFSET : pt.y + STEP_LABEL_OFFSET
  const cardTop = above ? labelY - STEP_CARD_H : labelY
  return {
    nodeX: pt.x,
    nodeY: pt.y,
    cardCenterX: pt.x,
    cardTop,
    cardLeft: pt.x - STEP_CARD_W / 2,
    cardWidth: STEP_CARD_W,
    cardHeight: STEP_CARD_H,
    above,
  }
}

export function getStepCardBounds(
  layout: TimelineLayout,
  index: number,
  total: number,
): { left: number; top: number; width: number; height: number } {
  const pt = getStepPoint(layout, index, total)
  const above = index % 2 === 0
  const labelY = above ? pt.y - STEP_LABEL_OFFSET : pt.y + STEP_LABEL_OFFSET
  const top = above ? labelY - STEP_CARD_H : labelY
  return { left: pt.x - STEP_CARD_W / 2, top, width: STEP_CARD_W, height: STEP_CARD_H }
}

export function hitTimelineStep(
  mx: number,
  my: number,
  layout: TimelineLayout,
  stepCount: number,
  nodeRadius = 22,
): number | null {
  for (let i = stepCount - 1; i >= 0; i--) {
    const card = getStepCardBounds(layout, i, stepCount)
    if (
      mx >= card.left &&
      mx <= card.left + card.width &&
      my >= card.top &&
      my <= card.top + card.height
    ) {
      return i
    }
  }
  for (let i = 0; i < stepCount; i++) {
    const pt = getStepPoint(layout, i, stepCount)
    if ((mx - pt.x) ** 2 + (my - pt.y) ** 2 <= nodeRadius ** 2) return i
  }
  return null
}
