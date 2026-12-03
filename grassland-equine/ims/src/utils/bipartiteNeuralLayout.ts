import type { Order, Entrepreneur } from '@/types'
import type { NodeMetrics } from '@/utils/graphRelations'
import { degreeToRadius } from '@/utils/graphRelations'
import {
  HALL_DEMAND_ANCHOR_X,
  HALL_FLOATING_CARD_GAP_PX,
  HALL_FLOATING_CARD_PX,
  HALL_MIDLINE_CORRIDOR_MIN_PX,
  HALL_MIDLINE_CORRIDOR_RATIO,
  HALL_SUPPLY_ANCHOR_X,
} from '@/utils/hallLayout'

export interface GraphPoint {
  x: number
  y: number
}

export interface BipartiteNode {
  id: string
  baseX: number
  baseY: number
  x: number
  y: number
  radius: number
  degree: number
  side: 'demand' | 'supply'
  color: string
  urgent?: boolean
  isNew?: boolean
  dimmed?: boolean
  highlighted?: boolean
  pulse: number
  swayAmp: number
  swayFreq: number
  breathRate: number
  label: string
  skills: string[]
}

export interface NebulaAmbient {
  baseX: number
  baseY: number
  x: number
  y: number
  radius: number
  opacity: number
  color: string
  side: 'demand' | 'supply'
  pulse: number
  driftAmp: number
}

export interface NebulaFilament {
  fromIdx: number
  toIdx: number
  color: string
  opacity: number
  side: 'demand' | 'supply'
}

export interface DendriteBranch {
  nodeId: string
  points: GraphPoint[]
  color: string
  side: 'demand' | 'supply'
}

export interface BipartiteGraph {
  nodes: BipartiteNode[]
  dendrites: DendriteBranch[]
  ambientNodes: NebulaAmbient[]
  ambientFilaments: NebulaFilament[]
  nodeMap: Map<string, BipartiteNode>
  fusionCenter: GraphPoint
}

const DEMAND_COLORS = ['#ff6b3d', '#ff8b5c', '#ff9d70', '#ff7a45', '#ffb088', '#ffa15c', '#ff5c4d']
const SUPPLY_COLORS = ['#00ff88', '#55efc4', '#00cec9', '#2ecc71', '#7bed9f', '#1dd1a1', '#48dbfb', '#0abde3']
const DEMAND_AMBIENT = ['#ff7a45', '#ff8b5c', '#ff9d70', '#ffa15c', '#ff6b3d']
const SUPPLY_AMBIENT = ['#4ade80', '#55efc4', '#2dd4bf', '#48dbfb', '#0abde3', '#7bed9f']

export interface GraphLayoutInsets {
  /** 左侧留白比例 0–1（详情面板占用） */
  left?: number
  right?: number
  top?: number
  bottom?: number
}

export interface AdaptiveClusterLayout {
  demandMinX: number
  demandMaxX: number
  supplyMinX: number
  supplyMaxX: number
  top: number
  bottom: number
  demandCenter: GraphPoint
  supplyCenter: GraphPoint
  midX: number
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

/** 按当前画布计算左右星云分区，锚点与标题栏 28%/72% 对齐 */
export function getAdaptiveClusterLayout(
  width: number,
  height: number,
  insets: GraphLayoutInsets = {},
  padding = 28,
): AdaptiveClusterLayout {
  const left = (insets.left ?? 0) * width + padding
  const right = width - (insets.right ?? 0) * width - padding
  const top = (insets.top ?? 0) * height + padding
  const bottom = height - (insets.bottom ?? 0) * height - padding
  const midX = width * 0.5
  const cardHalf = Math.min(HALL_FLOATING_CARD_PX, Math.max(240, width - 32)) / 2
  const clearCorridor = (cardHalf + HALL_FLOATING_CARD_GAP_PX) * 2
  const corridor = Math.min(
    Math.max(width * 0.42, 160),
    Math.max(clearCorridor, width * HALL_MIDLINE_CORRIDOR_RATIO, HALL_MIDLINE_CORRIDOR_MIN_PX),
  )

  const demandMaxX = Math.max(left + 48, midX - corridor / 2)
  const supplyMinX = Math.min(right - 48, midX + corridor / 2)
  const demandMinX = Math.min(left, demandMaxX - 48)
  const supplyMaxX = Math.max(right, supplyMinX + 48)

  const demandZoneW = Math.max(48, demandMaxX - demandMinX)
  const supplyZoneW = Math.max(48, supplyMaxX - supplyMinX)
  const cy = (top + bottom) / 2

  return {
    demandMinX,
    demandMaxX,
    supplyMinX,
    supplyMaxX,
    top,
    bottom,
    demandCenter: {
      x: clamp(width * HALL_DEMAND_ANCHOR_X, demandMinX + demandZoneW * 0.3, demandMaxX - demandZoneW * 0.16),
      y: cy,
    },
    supplyCenter: {
      x: clamp(width * HALL_SUPPLY_ANCHOR_X, supplyMinX + supplyZoneW * 0.16, supplyMaxX - supplyZoneW * 0.3),
      y: cy,
    },
    midX,
  }
}

/** 基因星图浮卡比星团空隙稍宽，仍停在两侧圆点中间。 */
export function getGenomeCardFrame(width: number, height: number) {
  const layout = getAdaptiveClusterLayout(width, height)
  const bleed = 110
  const left = layout.demandMaxX + HALL_FLOATING_CARD_GAP_PX - bleed
  const right = layout.supplyMinX - HALL_FLOATING_CARD_GAP_PX + bleed
  return { left: Math.max(16, left), width: Math.max(320, right - left) }
}

export function getGraphGlowCenters(
  width: number,
  height: number,
  insets: GraphLayoutInsets = {},
): { demand: GraphPoint; supply: GraphPoint } {
  const layout = getAdaptiveClusterLayout(width, height, insets)
  return { demand: layout.demandCenter, supply: layout.supplyCenter }
}

function sideBounds(layout: AdaptiveClusterLayout, side: 'demand' | 'supply') {
  return side === 'demand'
    ? { xMin: layout.demandMinX, xMax: layout.demandMaxX, center: layout.demandCenter }
    : { xMin: layout.supplyMinX, xMax: layout.supplyMaxX, center: layout.supplyCenter }
}

function clampToSide(
  x: number,
  y: number,
  r: number,
  layout: AdaptiveClusterLayout,
  side: 'demand' | 'supply',
): GraphPoint {
  const { xMin, xMax, center } = sideBounds(layout, side)
  const zoneW = Math.max(48, xMax - xMin)
  const zoneH = Math.max(48, layout.bottom - layout.top)
  const rx = zoneW * 0.46
  const ry = zoneH * 0.44
  let px = x
  let py = y
  const dx = (px - center.x) / rx
  const dy = (py - center.y) / ry
  const d2 = dx * dx + dy * dy
  if (d2 > 1) {
    const s = 1 / Math.sqrt(d2)
    px = center.x + (px - center.x) * s
    py = center.y + (py - center.y) * s
  }
  return {
    x: clamp(px, xMin + r, xMax - r),
    y: clamp(py, layout.top + r, layout.bottom - r),
  }
}

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function gauss(rand: () => number) {
  const u = rand() || 1e-6
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const PINNED_ORDER_LAYOUT: Record<string, { xRatio: number; yRatio: number }> = {
  /** 魏县广场梨乡雕塑 — 红色需求星云内偏右，不越过中线 */
  'ord-009': { xRatio: 0.3, yRatio: 0.5 },
}

function applyPinnedOrderPositions(
  orders: Order[],
  positions: GraphPoint[],
  radii: number[],
  width: number,
  height: number,
  layout: AdaptiveClusterLayout,
) {
  orders.forEach((order, i) => {
    const pin = PINNED_ORDER_LAYOUT[order.id]
    if (!pin || !positions[i]) return
    const r = radii[i] ?? 6
    positions[i] = clampToSide(width * pin.xRatio, height * pin.yRatio, r, layout, 'demand')
  })
}

function centerClusterVertical(
  positions: GraphPoint[],
  radii: number[],
  layout: AdaptiveClusterLayout,
  side: 'demand' | 'supply',
) {
  if (positions.length === 0) return
  let minY = Infinity
  let maxY = -Infinity
  for (let i = 0; i < positions.length; i++) {
    const r = radii[i] ?? 6
    minY = Math.min(minY, positions[i].y - r)
    maxY = Math.max(maxY, positions[i].y + r)
  }
  const shift = layout.demandCenter.y - (minY + maxY) / 2
  for (let i = 0; i < positions.length; i++) {
    const r = radii[i] ?? 6
    const next = clampToSide(positions[i].x, positions[i].y + shift, r, layout, side)
    positions[i].x = next.x
    positions[i].y = next.y
  }
}

function scatterNebulaPositions(
  count: number,
  layout: AdaptiveClusterLayout,
  radii: number[],
  rand: () => number,
  side: 'demand' | 'supply',
  spreadScale = 1,
): GraphPoint[] {
  if (count === 0) return []
  const { xMin, xMax, center } = sideBounds(layout, side)
  const zoneW = Math.max(48, xMax - xMin)
  const zoneH = Math.max(48, layout.bottom - layout.top)
  const dense = count > 50
  const gapFactor = dense ? 0.18 : count > 25 ? 0.28 : 0.4
  const spreadX = zoneW * 0.26 * spreadScale
  const spreadY = zoneH * 0.3 * spreadScale
  const positions: GraphPoint[] = []

  if (dense) {
    for (let i = 0; i < count; i++) {
      const r = radii[i] ?? 6
      positions.push(
        clampToSide(
          center.x + gauss(rand) * spreadX + (rand() - 0.5) * zoneW * 0.1,
          center.y + gauss(rand) * spreadY + (rand() - 0.5) * zoneH * 0.08,
          r,
          layout,
          side,
        ),
      )
    }
    resolve2DOverlaps(positions, radii, 2, layout, side)
    return positions
  }

  for (let i = 0; i < count; i++) {
    const r = radii[i] ?? 6
    let placed = false

    for (let attempt = 0; attempt < 80; attempt++) {
      const jitter = attempt > 35 ? 1.55 : attempt > 18 ? 1.22 : 1
      const raw = clampToSide(
        center.x + gauss(rand) * spreadX * jitter + (rand() - 0.5) * zoneW * 0.1,
        center.y + gauss(rand) * spreadY * jitter + (rand() - 0.5) * zoneH * 0.08,
        r,
        layout,
        side,
      )

      let ok = true
      for (let k = 0; k < positions.length; k++) {
        const p = positions[k]
        const otherR = radii[k] ?? 6
        const need = (r + otherR) * gapFactor + (dense ? 2 : 6)
        const dx = raw.x - p.x
        const dy = raw.y - p.y
        if (dx * dx + dy * dy < need * need) {
          ok = false
          break
        }
      }
      if (ok) {
        positions.push(raw)
        placed = true
        break
      }
    }

    if (!placed) {
      positions.push(
        clampToSide(
          center.x + (rand() - 0.5) * zoneW * 0.7,
          center.y + (rand() - 0.5) * zoneH * 0.7,
          r,
          layout,
          side,
        ),
      )
    }
  }

  resolve2DOverlaps(positions, radii, dense ? 2 : 5, layout, side)
  return positions
}

function resolve2DOverlaps(
  positions: GraphPoint[],
  radii: number[],
  minGap: number,
  layout: AdaptiveClusterLayout,
  side: 'demand' | 'supply',
) {
  const heavy = positions.length > 60
  const cell = 36
  for (let iter = 0; iter < (heavy ? 4 : 16); iter++) {
    const bins = heavy ? new Map<string, number[]>() : null
    if (bins) {
      for (let i = 0; i < positions.length; i++) {
        const key = `${Math.floor(positions[i].x / cell)},${Math.floor(positions[i].y / cell)}`
        const bucket = bins.get(key)
        if (bucket) bucket.push(i)
        else bins.set(key, [i])
      }
    }
    const pushApart = (i: number, j: number) => {
      if (j <= i) return
      const dx = positions[j].x - positions[i].x
      const dy = positions[j].y - positions[i].y
      const dist = Math.hypot(dx, dy) || 0.001
      const need = (radii[i] ?? 8) + (radii[j] ?? 8) + minGap
      if (dist >= need) return
      const push = (need - dist) * 0.52
      const nx = dx / dist
      const ny = dy / dist
      positions[i].x -= nx * push
      positions[i].y -= ny * push
      positions[j].x += nx * push
      positions[j].y += ny * push
    }
    for (let i = 0; i < positions.length; i++) {
      if (!bins) {
        for (let j = i + 1; j < positions.length; j++) pushApart(i, j)
        continue
      }
      const cx = Math.floor(positions[i].x / cell)
      const cy = Math.floor(positions[i].y / cell)
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const bucket = bins.get(`${cx + ox},${cy + oy}`)
          if (!bucket) continue
          for (const j of bucket) pushApart(i, j)
        }
      }
    }
    for (let i = 0; i < positions.length; i++) {
      const next = clampToSide(positions[i].x, positions[i].y, radii[i] ?? 6, layout, side)
      positions[i].x = next.x
      positions[i].y = next.y
    }
  }
}

function ambientCount(width: number, height: number, businessPerSide: number) {
  const area = width * height
  const base = Math.floor(area / 3800)
  if (businessPerSide >= 100) return Math.min(80, Math.max(48, base))
  if (businessPerSide >= 50) return Math.min(68, Math.max(38, base))
  return Math.min(115, Math.max(60, base))
}

/** 按距星云中心距离保留最内层节点，去掉最外围一圈 */
function cullOuterRingIndices(
  positions: GraphPoint[],
  center: GraphPoint,
  keepRatio: number,
): number[] {
  if (positions.length === 0) return []
  const ratio = Math.min(1, Math.max(0.2, keepRatio))
  const keep = Math.max(1, Math.round(positions.length * ratio))
  if (keep >= positions.length) return positions.map((_, i) => i)

  const ranked = positions
    .map((p, i) => {
      const dx = p.x - center.x
      const dy = p.y - center.y
      return { i, d2: dx * dx + dy * dy }
    })
    .sort((a, b) => a.d2 - b.d2)

  return ranked.slice(0, keep).map((r) => r.i).sort((a, b) => a - b)
}

function pickByIndices<T>(items: T[], indices: number[]): T[] {
  return indices.map((i) => items[i]!).filter(Boolean)
}

export interface GraphDensityOptions {
  /** 保留最内层比例，如 0.8 = 去掉最外围约 20% */
  keepInnerRatio?: number
  /** 氛围粒子数量缩放 */
  ambientScale?: number
  /** 种子散布缩放（越小越紧凑） */
  spreadScale?: number
}

function generateAmbientField(
  side: 'demand' | 'supply',
  layout: AdaptiveClusterLayout,
  colors: string[],
  rand: () => number,
  count: number,
  spreadScale = 1,
): NebulaAmbient[] {
  const { xMin, xMax, center } = sideBounds(layout, side)
  const zoneW = Math.max(48, xMax - xMin)
  const zoneH = Math.max(48, layout.bottom - layout.top)
  const nodes: NebulaAmbient[] = []

  for (let i = 0; i < count; i++) {
    const pos = clampToSide(
      center.x + gauss(rand) * zoneW * 0.22 * spreadScale + (rand() - 0.5) * zoneW * 0.08,
      center.y + gauss(rand) * zoneH * 0.26 * spreadScale + (rand() - 0.5) * zoneH * 0.08,
      2,
      layout,
      side,
    )

    nodes.push({
      baseX: pos.x,
      baseY: pos.y,
      x: 0,
      y: 0,
      radius: 1.2 + rand() * 3.2,
      opacity: 0.07 + rand() * 0.18,
      color: colors[Math.floor(rand() * colors.length)],
      side,
      pulse: rand() * Math.PI * 2,
      driftAmp: 1.5 + rand() * 4,
    })
  }

  return nodes
}

export function buildBipartiteGraph(
  width: number,
  height: number,
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  metrics: NodeMetrics,
  regionMode: 'local' | 'national',
  hiddenOrderIds: Set<string> = new Set(),
  resolveOrderColor?: (order: Order, index: number) => string,
  layoutInsets: GraphLayoutInsets = {},
  colorConfig?: {
    demandAmbient?: string[]
    supplyAmbient?: string[]
    resolveSupplyColor?: (index: number) => string
  },
  density?: GraphDensityOptions,
): BipartiteGraph {
  const rand = seededRandom(2026)
  let visibleOrders = orders.filter((o) => !hiddenOrderIds.has(o.id))
  let visibleEntrepreneurs = [...entrepreneurs]
  const layout = getAdaptiveClusterLayout(width, height, layoutInsets)
  const spreadScale = density?.spreadScale ?? 1
  const glowCenters = { demand: layout.demandCenter, supply: layout.supplyCenter }
  const viewScale = Math.min(1.05, Math.max(0.58, Math.min(width, height) / 920))

  let orderRadii = visibleOrders.map((o) => {
    const raw = metrics.orderRadii.get(o.id) ?? degreeToRadius(metrics.orderDegrees.get(o.id) ?? 0)
    return Math.max(2, raw * viewScale)
  })
  let entRadii = visibleEntrepreneurs.map((e) => {
    const raw = metrics.entrepreneurRadii.get(e.id) ?? degreeToRadius(metrics.entrepreneurDegrees.get(e.id) ?? 0)
    return Math.max(2, raw * viewScale)
  })

  let orderPositions = scatterNebulaPositions(
    visibleOrders.length,
    layout,
    orderRadii,
    rand,
    'demand',
    spreadScale,
  )
  let entPositions = scatterNebulaPositions(
    visibleEntrepreneurs.length,
    layout,
    entRadii,
    rand,
    'supply',
    spreadScale,
  )
  centerClusterVertical(orderPositions, orderRadii, layout, 'demand')
  centerClusterVertical(entPositions, entRadii, layout, 'supply')
  applyPinnedOrderPositions(visibleOrders, orderPositions, orderRadii, width, height, layout)

  const keepInner = density?.keepInnerRatio
  if (keepInner != null && keepInner < 1) {
    const orderKeep = cullOuterRingIndices(orderPositions, glowCenters.demand, keepInner)
    const entKeep = cullOuterRingIndices(entPositions, glowCenters.supply, keepInner)
    visibleOrders = pickByIndices(visibleOrders, orderKeep)
    visibleEntrepreneurs = pickByIndices(visibleEntrepreneurs, entKeep)
    orderPositions = pickByIndices(orderPositions, orderKeep)
    entPositions = pickByIndices(entPositions, entKeep)
    orderRadii = pickByIndices(orderRadii, orderKeep)
    entRadii = pickByIndices(entRadii, entKeep)
  }

  const nodes: BipartiteNode[] = []
  const nodeMap = new Map<string, BipartiteNode>()

  visibleOrders.forEach((order, i) => {
    const pos = orderPositions[i] ?? { x: width * 0.25, y: height / 2 }
    const degree = metrics.orderDegrees.get(order.id) ?? 0
    const radius = orderRadii[i] ?? degreeToRadius(degree)
    const node: BipartiteNode = {
      id: order.id,
      baseX: pos.x,
      baseY: pos.y,
      x: pos.x,
      y: pos.y,
      radius,
      degree,
      side: 'demand',
      color: resolveOrderColor?.(order, i) ?? DEMAND_COLORS[i % DEMAND_COLORS.length],
      urgent: order.urgent,
      isNew: order.isNew,
      pulse: rand() * Math.PI * 2,
      swayAmp: 5 + rand() * 8 + radius * 0.25,
      swayFreq: 0.7 + rand() * 0.8,
      breathRate: 0.8 + rand() * 1.4,
      label: order.title,
      skills: order.skills,
    }
    nodes.push(node)
    nodeMap.set(order.id, node)
  })

  visibleEntrepreneurs.forEach((ent, i) => {
    const pos = entPositions[i] ?? { x: width * 0.75, y: height / 2 }
    const degree = metrics.entrepreneurDegrees.get(ent.id) ?? 0
    const radius = entRadii[i] ?? degreeToRadius(degree)
    const node: BipartiteNode = {
      id: ent.id,
      baseX: pos.x,
      baseY: pos.y,
      x: pos.x,
      y: pos.y,
      radius,
      degree,
      side: 'supply',
      color: colorConfig?.resolveSupplyColor?.(i) ?? SUPPLY_COLORS[i % SUPPLY_COLORS.length],
      dimmed: regionMode === 'local' && !ent.isLocal,
      pulse: rand() * Math.PI * 2,
      swayAmp: 5 + rand() * 8 + radius * 0.25,
      swayFreq: 0.7 + rand() * 0.8,
      breathRate: 0.8 + rand() * 1.4,
      label: ent.name,
      skills: ent.skills,
    }
    nodes.push(node)
    nodeMap.set(ent.id, node)
  })

  const demandAmbient = colorConfig?.demandAmbient ?? DEMAND_AMBIENT
  const supplyAmbient = colorConfig?.supplyAmbient ?? SUPPLY_AMBIENT
  const ambientScale = density?.ambientScale ?? 1
  const perSide = Math.max(
    12,
    Math.round(
      ambientCount(width, height, Math.max(visibleOrders.length, visibleEntrepreneurs.length)) *
        ambientScale,
    ),
  )
  const leftAmbient = generateAmbientField(
    'demand',
    layout,
    demandAmbient,
    rand,
    perSide,
    spreadScale,
  )
  const rightAmbient = generateAmbientField(
    'supply',
    layout,
    supplyAmbient,
    rand,
    perSide,
    spreadScale,
  )
  let ambientNodes = [...leftAmbient, ...rightAmbient]

  if (keepInner != null && keepInner < 1) {
    const leftKeep = cullOuterRingIndices(
      leftAmbient.map((a) => ({ x: a.baseX, y: a.baseY })),
      glowCenters.demand,
      keepInner,
    )
    const rightKeep = cullOuterRingIndices(
      rightAmbient.map((a) => ({ x: a.baseX, y: a.baseY })),
      glowCenters.supply,
      keepInner,
    )
    ambientNodes = [...pickByIndices(leftAmbient, leftKeep), ...pickByIndices(rightAmbient, rightKeep)]
  }

  return {
    nodes,
    dendrites: [],
    ambientNodes,
    ambientFilaments: [],
    nodeMap,
    fusionCenter: {
      x: (glowCenters.demand.x + glowCenters.supply.x) / 2,
      y: glowCenters.demand.y,
    },
  }
}

export function applyNodeSway(nodes: BipartiteNode[], time: number, staticMode: boolean) {
  const t = time * 0.001
  for (const n of nodes) {
    if (staticMode) {
      n.x = n.baseX
      n.y = n.baseY
      continue
    }
    const freq = n.swayFreq
    const amp = n.swayAmp
    const driftX =
      Math.sin(t * 0.45 * freq + n.pulse) * amp +
      Math.sin(t * 0.23 * freq + n.pulse * 1.7) * amp * 0.45
    const driftY =
      Math.cos(t * 0.38 * freq + n.pulse * 1.2) * amp * 0.85 +
      Math.cos(t * 0.19 * freq + n.pulse * 0.6) * amp * 0.4
    n.x = n.baseX + driftX
    n.y = n.baseY + driftY
  }
}

export function getNodeBreathScale(node: BipartiteNode, time: number): number {
  const t = time * 0.001 * node.breathRate
  const primary = Math.sin(t * 2.4 + node.pulse)
  const secondary = Math.sin(t * 3.7 + node.pulse * 2.1) * 0.25
  const volumeBoost = Math.min(0.08, (node.radius - 8) * 0.004)
  return 1 + (primary + secondary) * (0.05 + volumeBoost)
}

export function getNodeGlowAlpha(node: BipartiteNode, time: number): number {
  const t = time * 0.001 * node.breathRate
  return 0.82 + Math.sin(t * 2.1 + node.pulse * 0.8) * 0.1
}

export function applyAmbientDrift(ambient: NebulaAmbient[], time: number, staticMode: boolean) {
  const t = time * 0.001
  for (const a of ambient) {
    if (staticMode) {
      a.x = a.baseX
      a.y = a.baseY
      continue
    }
    a.x =
      a.baseX +
      Math.sin(t * 0.55 + a.pulse) * a.driftAmp +
      Math.sin(t * 0.28 + a.pulse * 1.5) * a.driftAmp * 0.5
    a.y =
      a.baseY +
      Math.cos(t * 0.48 + a.pulse * 0.9) * a.driftAmp * 0.75 +
      Math.cos(t * 0.22 + a.pulse * 2) * a.driftAmp * 0.35
  }
}

export function getOrganicSynapsePoints(
  from: GraphPoint,
  to: GraphPoint,
  wobble = 0.035,
  segments = 24,
): GraphPoint[] {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const pts: GraphPoint[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const envelope = Math.sin(t * Math.PI)
    const wave =
      Math.sin(t * Math.PI * 4 + from.x * 0.008 + to.y * 0.006) * len * wobble * envelope +
      Math.cos(t * Math.PI * 2.5 + from.y * 0.01) * len * wobble * 0.4 * envelope
    pts.push({
      x: from.x + dx * t + nx * wave,
      y: from.y + dy * t + ny * wave,
    })
  }
  return pts
}

export function getLinkCurvePoints(
  from: GraphPoint,
  to: GraphPoint,
  segments = 16,
): GraphPoint[] {
  const cy = (from.y + to.y) / 2 - Math.abs(to.x - from.x) * 0.08
  const cx = (from.x + to.x) / 2
  const pts: GraphPoint[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const u = 1 - t
    pts.push({
      x: u * u * from.x + 2 * u * t * cx + t * t * to.x,
      y: u * u * from.y + 2 * u * t * cy + t * t * to.y,
    })
  }
  return pts
}

export function pointOnCurve(points: GraphPoint[], t: number): GraphPoint {
  const idx = Math.min(Math.floor(t * (points.length - 1)), points.length - 2)
  const local = t * (points.length - 1) - idx
  const a = points[idx]
  const b = points[idx + 1]
  return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local }
}

export function lerpPoint(a: GraphPoint, b: GraphPoint, t: number): GraphPoint {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}
