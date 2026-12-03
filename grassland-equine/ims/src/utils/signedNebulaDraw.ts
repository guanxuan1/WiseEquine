import type { HistoryNebulaNode, SignedContract } from '@/types'
import type { BipartiteNode } from '@/utils/bipartiteNeuralLayout'
import { drawNeuronParticle } from '@/utils/neuronParticleDraw'
import {
  getSignedNebulaMetrics,
  getSignedNodePosition,
  getHistoryNebulaNodePosition,
  getHistoryNebulaLayoutMetrics,
  hashSeed,
  type SignedNebulaMode,
} from '@/utils/signedNebulaLayout'
import { HISTORY_INDUSTRY_COLORS } from '@/utils/historyIndustryAnalysis'

/** 历史订单节点配色 — 与首页 OPC 绿系结构对应，改为蓝色系 */
const HISTORY_OPC_COLORS = [
  '#60a5fa',
  '#38bdf8',
  '#3b82f6',
  '#2563eb',
  '#93c5fd',
  '#0ea5e9',
  '#818cf8',
  '#6366f1',
]

function buildHistoryNeuronNode(
  order: HistoryNebulaNode,
  x: number,
  y: number,
  index: number,
  selected: boolean,
  hovered: boolean,
  colorOverride?: string,
): BipartiteNode {
  const h = hashSeed(order.id)
  const radius = (hovered ? 12 : selected ? 13 : 8 + (h * 4)) + (index % 3) * 0.6

  return {
    id: order.id,
    baseX: x,
    baseY: y,
    x,
    y,
    radius,
    degree: 4,
    side: 'supply',
    color: colorOverride ?? HISTORY_OPC_COLORS[index % HISTORY_OPC_COLORS.length],
    pulse: h * Math.PI * 2,
    swayAmp: 5 + h * 8,
    swayFreq: 0.7 + h * 0.8,
    breathRate: 0.8 + h * 1.4,
    label: order.orderTitle,
    skills: [],
    highlighted: selected || hovered,
  }
}

export interface HistoryNebulaDrawOptions {
  industryAnalysisMode?: boolean
  focusIndustry?: string | null
  industryByOrderId?: Map<string, string>
  industryColorByName?: Map<string, string>
}

function drawRegionGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  dim: number,
  spread: number,
) {
  const r = Math.max(spread, 120)
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  grad.addColorStop(0, color + '32')
  grad.addColorStop(0.25, color + '1a')
  grad.addColorStop(0.5, color + '0c')
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.globalAlpha = dim
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

function drawNebulaRegionGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  dim: number,
  spread = 200,
) {
  const r = Math.max(spread, 220)
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  grad.addColorStop(0, color + '32')
  grad.addColorStop(0.25, color + '1a')
  grad.addColorStop(0.5, color + '0c')
  grad.addColorStop(0.75, color + '04')
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.globalAlpha = dim
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

/** 履约视图顶部：单个签订订单蓝色星云高亮 */
export function drawSignedNebulaHighlight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  orderTitle: string,
  time: number,
) {
  const cx = width * 0.5
  const cy = height * 0.52
  const spread = Math.min(width * 0.14, 180)

  drawRegionGlow(ctx, cx, cy, '#2563eb', 1, spread)
  drawRegionGlow(ctx, cx, cy, '#60a5fa', 0.75, spread * 0.72)
  drawRegionGlow(ctx, cx, cy, '#93c5fd', 0.5, spread * 0.45)

  const pulse = 11 + Math.sin(time * 0.003) * 2
  const orbGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, pulse * 2.5)
  orbGrad.addColorStop(0, 'rgba(255,255,255,0.98)')
  orbGrad.addColorStop(0.35, '#93c5fd')
  orbGrad.addColorStop(1, 'transparent')
  ctx.fillStyle = orbGrad
  ctx.shadowBlur = 28
  ctx.shadowColor = '#3b82f6'
  ctx.beginPath()
  ctx.arc(cx, cy, pulse, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.font = '300 13px system-ui,sans-serif'
  ctx.fillStyle = 'rgba(191,219,254,0.85)'
  ctx.textAlign = 'center'
  ctx.fillText(orderTitle, cx, cy + pulse + 18)
}

/** 底部/全屏签订星云簇 — 仅蓝色节点表示已完成历史订单 */
export function drawSignedNebulaCluster(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  contracts: SignedContract[],
  activeId: string | null,
  time: number,
  mode: SignedNebulaMode = 'bottom',
  soloHighlight = false,
  hoverId: string | null = null,
) {
  const { cx, cy, spread, cloudRx, cloudRy } = getSignedNebulaMetrics(width, height, mode)

  const glowDim =
    mode === 'center' ? 1 : mode === 'top' ? 1 : 0.9
  const midDim =
    mode === 'center' ? 0.85 : mode === 'top' ? 0.75 : 0.65
  const softDim =
    mode === 'center' ? 0.55 : mode === 'top' ? 0.5 : 0.4

  drawNebulaRegionGlow(ctx, cx, cy, '#2563eb', glowDim, spread)
  drawNebulaRegionGlow(ctx, cx, cy, '#60a5fa', midDim, spread * 0.72)
  drawNebulaRegionGlow(ctx, cx, cy, '#93c5fd', softDim, spread * 0.45)

  const list =
    soloHighlight && activeId ? contracts.filter((c) => c.id === activeId) : contracts

  for (let i = 0; i < list.length; i++) {
    const c = list[i]
    const idx = contracts.indexOf(c)
    const p = getSignedNodePosition(
      idx >= 0 ? idx : i,
      soloHighlight ? 1 : contracts.length,
      cx,
      cy,
      cloudRx * (soloHighlight ? 0.35 : 1),
      cloudRy * (soloHighlight ? 0.35 : 1),
      c.id,
      time,
    )
    const active = c.id === activeId
    const hovered = c.id === hoverId
    const r = soloHighlight ? 10 : active ? 7 : hovered ? 6 : 4.5 + (i % 2) * 0.8
    const orbGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.8)
    orbGrad.addColorStop(0, 'rgba(255,255,255,0.96)')
    orbGrad.addColorStop(0.38, active || hovered ? '#bfdbfe' : '#60a5fa')
    orbGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = orbGrad
    ctx.shadowBlur = active || soloHighlight || hovered ? 22 : 12
    ctx.shadowColor = '#3b82f6'
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }

  if (!soloHighlight && contracts.length > 0) {
    const ambientCount = mode === 'center' ? 8 : 4
    for (let i = 0; i < ambientCount; i++) {
      const p = getSignedNodePosition(
        contracts.length + i,
        contracts.length + ambientCount,
        cx,
        cy,
        cloudRx * 1.05,
        cloudRy * 1.05,
        `ambient-blue-${i}`,
        time,
      )
      const r = 2.8 + (i % 2) * 0.6
      const orbGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2)
      orbGrad.addColorStop(0, 'rgba(191,219,254,0.85)')
      orbGrad.addColorStop(0.5, 'rgba(96,165,250,0.45)')
      orbGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = orbGrad
      ctx.globalAlpha = 0.55 + Math.sin(time * 0.002 + i) * 0.15
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }

  const labelContract =
    soloHighlight && activeId
      ? contracts.find((x) => x.id === activeId)
      : hoverId
        ? contracts.find((x) => x.id === hoverId)
        : null

  if (labelContract) {
    ctx.font = '300 12px system-ui,sans-serif'
    ctx.fillStyle = 'rgba(191,219,254,0.75)'
    ctx.textAlign = 'center'
    const labelY = mode === 'center' ? cy + spread * 0.42 : cy + spread * 0.35
    ctx.fillText(labelContract.orderTitle, cx, labelY)
  }
}

function drawHistoryStarField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  const starCount = Math.floor((width * height) / 4200)
  for (let i = 0; i < starCount; i++) {
    const hx = hashSeed(`hist-star-x-${i}`)
    const hy = hashSeed(`hist-star-y-${i}`)
    const hb = hashSeed(`hist-star-b-${i}`)
    const x = hx * width
    const y = hy * height
    const twinkle = 0.25 + hb * 0.55 + Math.sin(time * 0.0012 + i * 1.13) * 0.12
    const r = 0.35 + (i % 7) * 0.12
    const blueish = i % 4 === 0
    ctx.fillStyle = blueish ? `rgba(147,197,253,${twinkle * 0.7})` : `rgba(255,255,255,${twinkle * 0.85})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawHistoryViewportAmbient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  const cx = width * 0.5
  const cy = height * 0.55
  const radius = Math.max(width, height) * 0.78
  const driftX = Math.sin(time * 0.00022) * width * 0.012
  const driftY = Math.cos(time * 0.00018) * height * 0.01

  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#020617', 0.95, radius)
  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#0f172a', 0.55, radius * 0.72)
  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#1e1b4b', 0.32, radius * 0.52)
  drawNebulaRegionGlow(ctx, width * 0.12 + driftX, height * 0.18, '#1e3a8a', 0.14, width * 0.22)
  drawNebulaRegionGlow(ctx, width * 0.88 + driftX, height * 0.14, '#312e81', 0.12, width * 0.2)
}

function drawHistoryNebulaGas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spread: number,
  time: number,
) {
  const driftX = Math.sin(time * 0.00035) * spread * 0.06
  const driftY = Math.cos(time * 0.00028) * spread * 0.05

  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#1e1b4b', 0.55, spread * 1.35)
  drawNebulaRegionGlow(ctx, cx - spread * 0.28 + driftX, cy - spread * 0.18 + driftY, '#312e81', 0.42, spread * 1.05)
  drawNebulaRegionGlow(ctx, cx + spread * 0.22 + driftX, cy + spread * 0.12 + driftY, '#1e3a8a', 0.5, spread * 0.95)
  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#2563eb', 0.95, spread * 0.88)
  drawNebulaRegionGlow(ctx, cx + spread * 0.12 + driftX, cy - spread * 0.24 + driftY, '#60a5fa', 0.72, spread * 0.62)
  drawNebulaRegionGlow(ctx, cx - spread * 0.15 + driftX, cy + spread * 0.2 + driftY, '#06b6d4', 0.38, spread * 0.55)
  drawNebulaRegionGlow(ctx, cx + driftX, cy + driftY, '#93c5fd', 0.48, spread * 0.38)

  const wispCount = 6
  for (let i = 0; i < wispCount; i++) {
    const angle = (i / wispCount) * Math.PI * 2 + time * 0.00015
    const wx = cx + Math.cos(angle) * spread * 0.55 + driftX
    const wy = cy + Math.sin(angle) * spread * 0.38 + driftY
    drawNebulaRegionGlow(ctx, wx, wy, i % 2 === 0 ? '#818cf8' : '#38bdf8', 0.22, spread * 0.32)
  }
}

function drawHistoryParticleLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cloudRx: number,
  cloudRy: number,
  count: number,
  prefix: string,
  time: number,
  sizeMin: number,
  sizeMax: number,
  alphaMin: number,
  alphaMax: number,
  scale = 1,
) {
  for (let i = 0; i < count; i++) {
    const p = getSignedNodePosition(
      i,
      count,
      cx,
      cy,
      cloudRx * scale,
      cloudRy * scale,
      `${prefix}-${i}`,
      time,
    )
    const hb = hashSeed(`${prefix}-b-${i}`)
    const r = sizeMin + (hb * (sizeMax - sizeMin))
    const pulse = alphaMin + (alphaMax - alphaMin) * (0.5 + 0.5 * Math.sin(time * 0.0016 + i * 0.83))
    const orbGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4)
    orbGrad.addColorStop(0, `rgba(219,234,254,${pulse * 0.9})`)
    orbGrad.addColorStop(0.45, `rgba(96,165,250,${pulse * 0.45})`)
    orbGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = orbGrad
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** 历史订单全屏视图 — 太空星云风格，密集粒子 + 可点击已完结节点 */
export function drawSignedHistoryNebula(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  orders: HistoryNebulaNode[],
  selectedId: string | null,
  hoverId: string | null,
  time: number,
  options: HistoryNebulaDrawOptions = {},
) {
  const { industryAnalysisMode = false, focusIndustry = null, industryByOrderId, industryColorByName } = options
  const layoutProfile = industryAnalysisMode ? 'industryAnalysis' : 'default'
  const { cx, cy, spread, cloudRx, cloudRy } = getHistoryNebulaLayoutMetrics(width, height, layoutProfile)
  const total = orders.length
  const focusActive = !!selectedId || (industryAnalysisMode && !!focusIndustry)
  const bgDim = focusActive ? 0.32 : industryAnalysisMode ? 0.72 : 1

  ctx.save()
  ctx.globalAlpha = bgDim
  drawHistoryViewportAmbient(ctx, width, height, time)
  drawHistoryStarField(ctx, width, height, time)
  drawHistoryNebulaGas(ctx, cx, cy, spread * (layoutProfile === 'default' ? 1.12 : 1), time)

  if (layoutProfile === 'industryAnalysis') {
    const armGlows = [
      [0, 0],
      [-cloudRx * 0.52, -cloudRy * 0.28],
      [cloudRx * 0.55, -cloudRy * 0.18],
      [cloudRx * 0.12, cloudRy * 0.48],
      [-cloudRx * 0.38, cloudRy * 0.42],
    ]
    for (const [ox, oy] of armGlows) {
      drawNebulaRegionGlow(ctx, cx + ox, cy + oy, '#3b82f6', 0.32, spread * 0.42)
    }
  } else {
    drawNebulaRegionGlow(ctx, cx, cy, '#3b82f6', 0.34, spread * 0.52)
    drawNebulaRegionGlow(ctx, cx, cy, '#2563eb', 0.22, spread * 0.36)
  }

  drawHistoryParticleLayer(ctx, cx, cy, cloudRx, cloudRy, 280, 'hist-dust-fine', time, 0.5, 1.2, 0.12, 0.4, layoutProfile === 'default' ? 1.42 : 1.35)
  drawHistoryParticleLayer(ctx, cx, cy, cloudRx, cloudRy, 120, 'hist-dust-mid', time, 1, 2.2, 0.18, 0.5, layoutProfile === 'default' ? 1.28 : 1.22)
  drawHistoryParticleLayer(ctx, cx, cy, cloudRx, cloudRy, 55, 'hist-dust-large', time, 2, 3.6, 0.24, 0.58, layoutProfile === 'default' ? 1.14 : 1.08)
  ctx.restore()

  let labelAnchor: { x: number; y: number } | null = null

  for (let i = 0; i < total; i++) {
    const order = orders[i]
    const p = getHistoryNebulaNodePosition(i, total, width, height, order.id, time, layoutProfile)
    const selected = order.id === selectedId
    const hovered = order.id === hoverId
    const industry = industryByOrderId?.get(order.id)
    const industryColor =
      (industry && industryColorByName?.get(industry)) ||
      (industry ? HISTORY_INDUSTRY_COLORS[industry] : undefined)
    const node = buildHistoryNeuronNode(order, p.x, p.y, i, selected, hovered, industryColor)

    let alphaScale = 1
    if (selectedId && !selected && !hovered) alphaScale = 0.14
    else if (industryAnalysisMode && focusIndustry && industry !== focusIndustry && !selected && !hovered) {
      alphaScale = 0.12
    } else if (industryAnalysisMode && !focusIndustry && industry) {
      alphaScale = 0.92
    }

    const isHighlighted =
      selected || hovered || (industryAnalysisMode && industry === focusIndustry)

    drawNeuronParticle(ctx, node, time, alphaScale, true, true, isHighlighted && !selected && !hovered, 0, selected || hovered)
    if (selected || hovered) labelAnchor = p
  }

  const labelOrder = hoverId
    ? orders.find((x) => x.id === hoverId)
    : selectedId
      ? orders.find((x) => x.id === selectedId)
      : null

  if (labelOrder && labelAnchor) {
    ctx.font = '300 13px system-ui,sans-serif'
    ctx.fillStyle = 'rgba(191,219,254,0.82)'
    ctx.textAlign = 'center'
    ctx.fillText(labelOrder.orderTitle, labelAnchor.x, labelAnchor.y + 28)
    ctx.font = '300 11px system-ui,sans-serif'
    ctx.fillStyle = 'rgba(147,197,253,0.45)'
    ctx.fillText(`${labelOrder.demandParty} → ${labelOrder.supplyParty}`, labelAnchor.x, labelAnchor.y + 44)
  }
}
