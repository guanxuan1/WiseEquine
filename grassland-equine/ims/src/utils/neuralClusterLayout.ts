import type { Order, Entrepreneur, OrderTag } from '@/types'
import type { NodeMetrics } from '@/utils/graphRelations'
import { degreeToRadius } from '@/utils/graphRelations'
import type { BipartiteNode, GraphPoint } from '@/utils/bipartiteNeuralLayout'

export interface NeuralBranchLine {
  points: GraphPoint[]
  width: number
  opacity: number
  layer: 'base' | 'mid' | 'accent'
  color: string
  side: 'demand' | 'supply'
}

export interface NeuralClusterGraph {
  nodes: BipartiteNode[]
  branchLines: NeuralBranchLine[]
  nodeMap: Map<string, BipartiteNode>
  leftOrigin: GraphPoint
  rightOrigin: GraphPoint
  fusionCenter: GraphPoint
  orderTags: Map<string, OrderTag[]>
  entSkills: Map<string, string[]>
}

const DEMAND_PALETTE = ['#ff2d55', '#ff4757', '#ff6b81', '#e84393', '#fd79a8', '#ff6348', '#ffa502']
const SUPPLY_PALETTE = ['#00ff88', '#2ecc71', '#55efc4', '#7bed9f', '#1dd1a1', '#27ae60', '#00b894']

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function bezierChain(
  from: GraphPoint,
  to: GraphPoint,
  bend: number,
  segments = 8,
): GraphPoint[] {
  const mx = (from.x + to.x) / 2 + bend
  const my = (from.y + to.y) / 2 + bend * 0.3
  const pts: GraphPoint[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const u = 1 - t
    pts.push({
      x: u * u * from.x + 2 * u * t * mx + t * t * to.x,
      y: u * u * from.y + 2 * u * t * my + t * t * to.y,
    })
  }
  return pts
}

function growFractalBranch(
  origin: GraphPoint,
  angle: number,
  length: number,
  depth: number,
  maxDepth: number,
  side: 'demand' | 'supply',
  rand: () => number,
  lines: NeuralBranchLine[],
  colors: string[],
) {
  if (length < 4 || depth > maxDepth) return

  const end: GraphPoint = {
    x: origin.x + Math.cos(angle) * length,
    y: origin.y + Math.sin(angle) * length,
  }
  const bend = (rand() - 0.5) * length * 0.35
  const layer = depth === 0 ? 'mid' : depth <= 1 ? 'base' : 'base'
  const color = colors[Math.floor(rand() * colors.length)]

  lines.push({
    points: bezierChain(origin, end, bend),
    width: depth === 0 ? 0.22 : depth === 1 ? 0.14 : 0.08,
    opacity: depth === 0 ? 0.14 : depth === 1 ? 0.09 : 0.045,
    layer,
    color,
    side,
  })

  const branches = depth === 0 ? 3 + Math.floor(rand() * 3) : 2 + Math.floor(rand() * 2)
  for (let b = 0; b < branches; b++) {
    const subAngle = angle + (rand() - 0.5) * (1.2 - depth * 0.15)
    const subLen = length * (0.42 + rand() * 0.28)
    growFractalBranch(end, subAngle, subLen, depth + 1, maxDepth, side, rand, lines, colors)
  }
}

function buildClusterHub(
  origin: GraphPoint,
  side: 'demand' | 'supply',
  width: number,
  height: number,
  rand: () => number,
): NeuralBranchLine[] {
  const lines: NeuralBranchLine[] = []
  const colors = side === 'demand' ? DEMAND_PALETTE : SUPPLY_PALETTE
  const towardCenter = side === 'demand' ? 0 : Math.PI
  const spread = Math.PI * 0.92
  const trunkCount = 14 + Math.floor(rand() * 8)
  const maxReach = Math.min(width, height) * 0.38

  for (let i = 0; i < trunkCount; i++) {
    const angle =
      towardCenter +
      (i / Math.max(trunkCount - 1, 1) - 0.5) * spread +
      (rand() - 0.5) * 0.15
    const len = maxReach * (0.55 + rand() * 0.45)
    growFractalBranch(origin, angle, len, 0, 4, side, rand, lines, colors)
  }

  for (let i = 0; i < 40; i++) {
    const angle = towardCenter + (rand() - 0.5) * spread
    const len = maxReach * (0.2 + rand() * 0.75)
    const end = {
      x: origin.x + Math.cos(angle) * len,
      y: origin.y + Math.sin(angle) * len,
    }
    lines.push({
      points: bezierChain(origin, end, (rand() - 0.5) * 20),
      width: 0.06 + rand() * 0.06,
      opacity: 0.025 + rand() * 0.04,
      layer: 'base',
      color: colors[Math.floor(rand() * colors.length)],
      side,
    })
  }

  return lines
}

function placeRadialNodes(
  count: number,
  origin: GraphPoint,
  towardCenter: number,
  spread: number,
  minR: number,
  maxR: number,
  radii: number[],
  rand: () => number,
): GraphPoint[] {
  const positions: GraphPoint[] = []
  for (let i = 0; i < count; i++) {
    const angle =
      towardCenter +
      (i / Math.max(count, 1) - 0.5) * spread * 0.95 +
      (rand() - 0.5) * (spread / Math.max(count, 6))
    const dist = minR + rand() * (maxR - minR) + (radii[i] ?? 6) * 0.85
    positions.push({
      x: origin.x + Math.cos(angle) * dist,
      y: origin.y + Math.sin(angle) * dist,
    })
  }
  return positions
}

export function buildNeuralClusterGraph(
  width: number,
  height: number,
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  metrics: NodeMetrics,
  regionMode: 'local' | 'national',
  hiddenOrderIds: Set<string> = new Set(),
): NeuralClusterGraph {
  const rand = seededRandom(7777)
  const visibleOrders = orders.filter((o) => !hiddenOrderIds.has(o.id))
  const leftOrigin = { x: width * 0.18, y: height * 0.5 }
  const rightOrigin = { x: width * 0.82, y: height * 0.5 }
  const reach = Math.min(width, height) * 0.36

  const branchLines: NeuralBranchLine[] = [
    ...buildClusterHub(leftOrigin, 'demand', width, height, rand),
    ...buildClusterHub(rightOrigin, 'supply', width, height, rand),
  ]

  const orderRadii = visibleOrders.map(
    (o) => metrics.orderRadii.get(o.id) ?? degreeToRadius(metrics.orderDegrees.get(o.id) ?? 0),
  )
  const entRadii = entrepreneurs.map(
    (e) => metrics.entrepreneurRadii.get(e.id) ?? degreeToRadius(metrics.entrepreneurDegrees.get(e.id) ?? 0),
  )

  const orderPositions = placeRadialNodes(
    visibleOrders.length,
    leftOrigin,
    0,
    Math.PI * 0.88,
    reach * 0.35,
    reach * 0.95,
    orderRadii,
    rand,
  )
  const entPositions = placeRadialNodes(
    entrepreneurs.length,
    rightOrigin,
    Math.PI,
    Math.PI * 0.88,
    reach * 0.35,
    reach * 0.95,
    entRadii,
    rand,
  )

  const nodes: BipartiteNode[] = []
  const nodeMap = new Map<string, BipartiteNode>()
  const orderTags = new Map<string, OrderTag[]>()
  const entSkills = new Map<string, string[]>()

  visibleOrders.forEach((order, i) => {
    const pos = orderPositions[i] ?? leftOrigin
    const degree = metrics.orderDegrees.get(order.id) ?? 0
    const radius = orderRadii[i] ?? degreeToRadius(degree)
    const color = DEMAND_PALETTE[i % DEMAND_PALETTE.length]
    orderTags.set(order.id, order.tags)

    const node: BipartiteNode = {
      id: order.id,
      baseX: pos.x,
      baseY: pos.y,
      x: pos.x,
      y: pos.y,
      radius,
      degree,
      side: 'demand',
      color,
      urgent: order.urgent,
      isNew: order.isNew,
      pulse: rand() * Math.PI * 2,
      swayAmp: 3 + rand() * 5 + radius * 0.2,
      swayFreq: 0.6 + rand() * 0.9,
      breathRate: 0.9 + rand() * 1.2,
      label: order.title,
      skills: order.skills,
    }
    nodes.push(node)
    nodeMap.set(order.id, node)

    for (let b = 0; b < 4 + Math.floor(rand() * 3); b++) {
      const angle = Math.atan2(pos.y - leftOrigin.y, pos.x - leftOrigin.x) + (rand() - 0.5) * 0.8
      const len = 12 + rand() * 35
      const end = { x: pos.x + Math.cos(angle) * len, y: pos.y + Math.sin(angle) * len }
      branchLines.push({
        points: bezierChain(pos, end, (rand() - 0.5) * 8),
        width: 0.1 + rand() * 0.08,
        opacity: 0.07 + rand() * 0.06,
        layer: 'accent',
        color,
        side: 'demand',
      })
    }
    branchLines.push({
      points: bezierChain(leftOrigin, pos, (rand() - 0.5) * 15),
      width: 0.12,
      opacity: 0.06,
      layer: 'mid',
      color,
      side: 'demand',
    })
  })

  entrepreneurs.forEach((ent, i) => {
    const pos = entPositions[i] ?? rightOrigin
    const dimmed = regionMode === 'local' && !ent.isLocal
    const degree = metrics.entrepreneurDegrees.get(ent.id) ?? 0
    const radius = entRadii[i] ?? degreeToRadius(degree)
    const color = dimmed ? '#1e5c42' : SUPPLY_PALETTE[i % SUPPLY_PALETTE.length]
    entSkills.set(ent.id, ent.skills)

    const node: BipartiteNode = {
      id: ent.id,
      baseX: pos.x,
      baseY: pos.y,
      x: pos.x,
      y: pos.y,
      radius,
      degree,
      side: 'supply',
      color,
      dimmed,
      pulse: rand() * Math.PI * 2,
      swayAmp: 3 + rand() * 5 + radius * 0.2,
      swayFreq: 0.6 + rand() * 0.9,
      breathRate: 0.9 + rand() * 1.2,
      label: ent.name,
      skills: ent.skills,
    }
    nodes.push(node)
    nodeMap.set(ent.id, node)

    if (!dimmed) {
      for (let b = 0; b < 4 + Math.floor(rand() * 3); b++) {
        const angle = Math.atan2(pos.y - rightOrigin.y, pos.x - rightOrigin.x) + (rand() - 0.5) * 0.8
        const len = 12 + rand() * 35
        const end = { x: pos.x + Math.cos(angle) * len, y: pos.y + Math.sin(angle) * len }
        branchLines.push({
          points: bezierChain(pos, end, (rand() - 0.5) * 8),
          width: 0.1 + rand() * 0.08,
          opacity: 0.07 + rand() * 0.06,
          layer: 'accent',
          color,
          side: 'supply',
        })
      }
      branchLines.push({
        points: bezierChain(rightOrigin, pos, (rand() - 0.5) * 15),
        width: 0.12,
        opacity: 0.06,
        layer: 'mid',
        color,
        side: 'supply',
      })
    }
  })

  return {
    nodes,
    branchLines,
    nodeMap,
    leftOrigin,
    rightOrigin,
    fusionCenter: { x: width * 0.5, y: height * 0.5 },
    orderTags,
    entSkills,
  }
}

export function getNodesForTag(
  tag: OrderTag,
  orders: Order[],
  entrepreneurs: Entrepreneur[],
): { orderIds: Set<string>; entIds: Set<string> } {
  const orderIds = new Set(
    orders.filter((o) => o.tags.includes(tag)).map((o) => o.id),
  )
  const entIds = new Set<string>()
  const skillMap: Partial<Record<OrderTag, string[]>> = {
    短视频: ['短视频', '剪辑'],
    设计: ['设计', '品牌'],
    活动策划: ['活动策划'],
    文案服务: ['文案服务'],
    技术开发: ['技术开发'],
    政务类: ['短视频', '文案服务', '活动策划'],
    企业商业: ['设计', '品牌', '技术开发'],
  }
  const skills = skillMap[tag] ?? [tag]
  for (const e of entrepreneurs) {
    if (e.skills.some((s) => skills.includes(s) || s.includes(tag))) {
      entIds.add(e.id)
    }
  }
  return { orderIds, entIds }
}
