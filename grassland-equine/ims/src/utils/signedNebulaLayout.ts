import type { HistoryNebulaNode } from '@/types'

export type SignedNebulaMode = 'bottom' | 'top' | 'center'

export type HistoryNebulaLayoutProfile = 'default' | 'industryAnalysis'

/** 历史订单星云相对默认尺寸的扩散倍数 */
export const HISTORY_NEBULA_RANGE_SCALE = 2

/** 行业分析模式：星云左移压缩，右侧留空给聚合光晕 */
export const INDUSTRY_NEBULA_ZONE_RATIO = 0.54
export const INDUSTRY_HALO_GAP_RATIO = 0.12
export const INDUSTRY_NEBULA_CENTER_X_RATIO = 0.22
export const INDUSTRY_NEBULA_SPREAD_SCALE = 0.62
export const INDUSTRY_HALO_GAP_MIN_PX = 80

export function getIndustryAnalysisHaloColumnX(width: number): number {
  const gapStart = width * INDUSTRY_NEBULA_ZONE_RATIO
  const gapEnd = gapStart + Math.max(width * INDUSTRY_HALO_GAP_RATIO, INDUSTRY_HALO_GAP_MIN_PX)
  const haloZoneWidth = Math.max(width - gapEnd, 220)
  return gapEnd + haloZoneWidth * 0.42
}

/** 签订星云中心 */
export function getSignedNebulaCenter(
  width: number,
  height: number,
  mode: SignedNebulaMode = 'bottom',
) {
  if (mode === 'center') {
    return { cx: width * 0.5, cy: height * 0.52 }
  }
  if (mode === 'top') {
    return { cx: width * 0.5, cy: height * 0.14 }
  }
  return { cx: width * 0.5, cy: height * 0.88 }
}

export function getSignedNebulaMetrics(
  width: number,
  height: number,
  mode: SignedNebulaMode = 'bottom',
) {
  const { cx, cy } = getSignedNebulaCenter(width, height, mode)
  const spread =
    mode === 'center'
      ? Math.min(width, height) * 0.46 * HISTORY_NEBULA_RANGE_SCALE
      : mode === 'top'
        ? Math.min(width * 0.11, 150)
        : Math.min(width * 0.15, 200)
  const cloudRx = spread * (mode === 'center' ? 0.62 : 0.52)
  const cloudRy = spread * (mode === 'center' ? 0.48 : 0.26)
  return { cx, cy, spread, cloudRx, cloudRy }
}

function hashSeed(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return (h & 0xffff) / 0xffff
}

export { hashSeed }

/** 节点在星云椭圆内自然散布，不排成一串 */
export function getSignedNodePosition(
  index: number,
  total: number,
  cx: number,
  cy: number,
  cloudRx: number,
  cloudRy: number,
  seed: string,
  time: number,
): { x: number; y: number } {
  const golden = 2.399963229728653
  const h = hashSeed(seed)
  const angle = index * golden + h * Math.PI * 2
  const radiusScale = total <= 1 ? 0 : Math.sqrt((index + 0.55) / total) * 0.82
  const rx = cloudRx * radiusScale * (0.65 + h * 0.35)
  const ry = cloudRy * radiusScale * (0.65 + (1 - h) * 0.35)
  const wobbleX = Math.sin(time * 0.0018 + index * 1.7) * 2.5
  const wobbleY = Math.cos(time * 0.0014 + index * 2.1) * 1.8
  return {
    x: cx + Math.cos(angle) * rx + wobbleX,
    y: cy + Math.sin(angle) * ry + wobbleY,
  }
}

export function hitSignedNode(
  mx: number,
  my: number,
  contracts: { id: string }[],
  width: number,
  height: number,
  hitRadius = 14,
  mode: SignedNebulaMode = 'bottom',
): string | null {
  const { cx, cy, cloudRx, cloudRy } = getSignedNebulaMetrics(width, height, mode)
  for (let i = 0; i < contracts.length; i++) {
    const p = getSignedNodePosition(i, contracts.length, cx, cy, cloudRx, cloudRy, contracts[i].id, 0)
    if ((mx - p.x) ** 2 + (my - p.y) ** 2 <= hitRadius ** 2) return contracts[i].id
  }
  return null
}

const HISTORY_ARMS = [
  { ox: 0, oy: 0, srx: 1, sry: 1 },
  { ox: -0.52, oy: -0.28, srx: 0.78, sry: 0.72 },
  { ox: 0.55, oy: -0.18, srx: 0.8, sry: 0.68 },
  { ox: 0.12, oy: 0.48, srx: 0.74, sry: 0.62 },
  { ox: -0.38, oy: 0.42, srx: 0.68, sry: 0.58 },
] as const

/** 历史订单多臂星云布局 — 每条旋臂独立散布节点 */
export function getHistoryNebulaLayoutMetrics(
  width: number,
  height: number,
  profile: HistoryNebulaLayoutProfile = 'default',
) {
  if (profile === 'default') {
    const cx = width * 0.5
    const cy = height * 0.52
    const cloudRx = width * 0.4
    const cloudRy = height * 0.36
    const spread = Math.max(cloudRx, cloudRy) * 1.12
    return { cx, cy, spread, cloudRx, cloudRy }
  }

  const base = getSignedNebulaMetrics(width, height, 'center')
  const spread = base.spread * INDUSTRY_NEBULA_SPREAD_SCALE
  return {
    cx: width * INDUSTRY_NEBULA_CENTER_X_RATIO,
    cy: base.cy,
    spread,
    cloudRx: spread * 0.62,
    cloudRy: spread * 0.48,
  }
}

/** 历史订单默认视图 — 居中椭圆为主，少量节点可溢出边界 */
function getHistoryEllipseNodePosition(
  index: number,
  total: number,
  cx: number,
  cy: number,
  cloudRx: number,
  cloudRy: number,
  nodeId: string,
  time: number,
): { x: number; y: number } {
  const golden = 2.399963229728653
  const h = hashSeed(nodeId)
  const h2 = hashSeed(`${nodeId}-spread`)
  const angle = index * golden + h * Math.PI * 2

  const coreScale = total <= 1 ? 0 : Math.sqrt((index + 0.55) / total) * 0.9
  const isOutlier = h2 > 0.8
  const outlierBoost = isOutlier ? 1.08 + h * 0.32 : 1
  const radialX = 0.55 + h2 * 0.5
  const radialY = 0.55 + (1 - h2) * 0.5

  const rx = cloudRx * coreScale * radialX * outlierBoost
  const ry = cloudRy * coreScale * radialY * outlierBoost
  const wobbleX = Math.sin(time * 0.0018 + index * 1.7) * 2.5
  const wobbleY = Math.cos(time * 0.0014 + index * 2.1) * 1.8

  return {
    x: cx + Math.cos(angle) * rx + wobbleX,
    y: cy + Math.sin(angle) * ry + wobbleY,
  }
}

/** 历史订单多臂星云布局 — 每条旋臂独立散布节点 */
export function getHistoryNebulaNodePosition(
  index: number,
  total: number,
  width: number,
  height: number,
  nodeId: string,
  time: number,
  profile: HistoryNebulaLayoutProfile = 'default',
): { x: number; y: number } {
  const { cx, cy, cloudRx, cloudRy } = getHistoryNebulaLayoutMetrics(width, height, profile)

  if (profile === 'default') {
    return getHistoryEllipseNodePosition(index, total, cx, cy, cloudRx, cloudRy, nodeId, time)
  }

  const arm = index % HISTORY_ARMS.length
  const armDef = HISTORY_ARMS[arm]
  const countInArm = Math.ceil(total / HISTORY_ARMS.length)
  const indexInArm = Math.floor(index / HISTORY_ARMS.length)
  return getSignedNodePosition(
    indexInArm,
    countInArm,
    cx + cloudRx * armDef.ox,
    cy + cloudRy * armDef.oy,
    cloudRx * armDef.srx,
    cloudRy * armDef.sry,
    nodeId,
    time,
  )
}

export function getHistoryNodeIndexById(nodes: HistoryNebulaNode[], id: string): number {
  return nodes.findIndex((n) => n.id === id)
}

export function getHistoryNodePositionById(
  nodes: HistoryNebulaNode[],
  id: string,
  width: number,
  height: number,
  time = 0,
): { x: number; y: number } | null {
  const index = getHistoryNodeIndexById(nodes, id)
  if (index < 0) return null
  return getHistoryNebulaNodePosition(index, nodes.length, width, height, id, time)
}

export function hitHistoryNebulaNode(
  mx: number,
  my: number,
  nodes: HistoryNebulaNode[],
  width: number,
  height: number,
  hitRadius = 10,
): string | null {
  let best: string | null = null
  let bestDist = hitRadius ** 2
  for (let i = 0; i < nodes.length; i++) {
    const p = getHistoryNebulaNodePosition(i, nodes.length, width, height, nodes[i].id, 0)
    const dist = (mx - p.x) ** 2 + (my - p.y) ** 2
    if (dist <= bestDist) {
      bestDist = dist
      best = nodes[i].id
    }
  }
  return best
}
