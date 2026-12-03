import type { Order, Entrepreneur, OrderTag } from '@/types'
import type { ExhibitionCatalog, LegendCategoryFilter, TwinTypeFilter } from '@/types/exhibition'
import { filterOrdersByLegendCategory, filterOrdersByTwinType } from '@/utils/demandTwinResolver'

export interface RelationLink {
  orderId: string
  entrepreneurId: string
  strength: number
  sharedSkills: string[]
  intent: number
  lineWidth: number
}

export interface NodeMetrics {
  orderDegrees: Map<string, number>
  entrepreneurDegrees: Map<string, number>
  orderMaxIntent: Map<string, number>
  orderRadii: Map<string, number>
  entrepreneurRadii: Map<string, number>
}

export interface GraphFocus {
  hasFocus: boolean
  activeOrderIds: Set<string>
  activeEntrepreneurIds: Set<string>
  relations: RelationLink[]
  visibleRelations: RelationLink[]
}

const BASE_RADIUS = 4
const DEGREE_SCALE = 1.6
const MIN_RADIUS = 2
const MAX_RADIUS = 44

export const NODE_RADIUS_MIN = MIN_RADIUS
export const NODE_RADIUS_MAX = MAX_RADIUS

function clampNodeRadius(r: number): number {
  return Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, r))
}

function radiusFromWeight(weight: number): number {
  const t = Math.pow(Math.min(1, Math.max(0, weight)), 1.9)
  return clampNodeRadius(MIN_RADIUS + t * (MAX_RADIUS - MIN_RADIUS))
}

/** 订单粒子：体量随订单规模/预算/连接度递增 */
export function orderVisualRadius(order: Order, degree: number): number {
  const budgetNorm = Math.min(1, Math.pow(order.budget / 160000, 0.32))
  const sizeNorm = Math.min(1, Math.pow((order.size ?? 1) / 1.6, 1.35))
  const degNorm = Math.min(1, Math.sqrt(Math.max(degree, 0.05)) / 2.4)
  const urgentBoost = order.urgent ? 0.06 : 0
  const weight = 0.38 * sizeNorm + 0.34 * budgetNorm + 0.18 * degNorm + urgentBoost
  return radiusFromWeight(weight)
}

/** 创业者粒子：体量随接单量递增，信用/等级为辅 */
export function entrepreneurVisualRadius(ent: Entrepreneur, degree: number): number {
  const volumeNorm = Math.min(1, Math.pow(ent.orderCount / 42, 0.58))
  const creditNorm = Math.min(1, Math.max(0, Math.pow((ent.creditScore - 48) / 50, 1.05)))
  const sizeNorm = Math.min(1, Math.pow((ent.size ?? 1) / 1.65, 1.2))
  const degNorm = Math.min(1, Math.sqrt(Math.max(degree, 0.05)) / 2.6)
  const tierBoost =
    ent.tier === '金牌工匠' ? 0.12 : ent.tier === '成熟从业者' ? 0.06 : 0
  const weight = 0.48 * volumeNorm + 0.22 * creditNorm + 0.12 * sizeNorm + 0.08 * degNorm + tierBoost
  return radiusFromWeight(weight)
}

export function computeIntentStrength(order: Order, ent: Entrepreneur): number {
  const sharedSkills = order.skills.filter((s) => ent.skills.includes(s))
  if (sharedSkills.length === 0) return 0
  return (
    sharedSkills.length * 0.5 +
    ent.rating * 0.15 +
    (order.localOnly && ent.isLocal ? 0.25 : 0) +
    (ent.creditScore >= 80 ? 0.1 : 0)
  )
}

/** 选中的供需对即使没有技能重合，大厅也画出连线 */
export function makePairRelation(order: Order, ent: Entrepreneur): RelationLink {
  const sharedSkills = order.skills.filter((s) => ent.skills.includes(s))
  const intent = sharedSkills.length > 0 ? Math.max(0.88, computeIntentStrength(order, ent)) : 0.78
  return {
    orderId: order.id,
    entrepreneurId: ent.id,
    strength: Math.max(1, sharedSkills.length),
    sharedSkills,
    intent,
    lineWidth: intentToLineWidth(intent),
  }
}

export function intentToLineWidth(intent: number): number {
  return 0.18 + intent * 0.1
}

export function intentToOpacity(intent: number): number {
  return 0.05 + intent * 0.035
}

export function degreeToRadius(degree: number, entityScale = 1): number {
  const r = BASE_RADIUS + Math.sqrt(Math.max(degree, 0.1)) * DEGREE_SCALE + entityScale * 6
  return Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, r))
}

export function orderEntityScale(order: Order): number {
  const budgetNorm = Math.pow(order.budget / 8000, 0.38)
  return Math.min(3.2, 0.35 + order.size * 0.85 + budgetNorm * 0.55)
}

export function entrepreneurEntityScale(ent: Entrepreneur): number {
  const expNorm = Math.pow(ent.orderCount / 12, 0.42)
  const tierBoost = ent.tier === '金牌工匠' ? 0.55 : ent.tier === '成熟从业者' ? 0.25 : 0
  return Math.min(3.4, 0.4 + ent.size * 0.75 + expNorm * 0.45 + tierBoost)
}

export function computeRelations(
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  regionMode: 'local' | 'national',
): RelationLink[] {
  const links: RelationLink[] = []
  for (const order of orders) {
    for (const ent of entrepreneurs) {
      if (regionMode === 'local' && !ent.isLocal) continue
      const sharedSkills = order.skills.filter((s) => ent.skills.includes(s))
      if (sharedSkills.length === 0) continue
      const intent = computeIntentStrength(order, ent)
      links.push({
        orderId: order.id,
        entrepreneurId: ent.id,
        strength: sharedSkills.length,
        sharedSkills,
        intent,
        lineWidth: intentToLineWidth(intent),
      })
    }
  }
  return links
}

export function computeNodeDegrees(relations: RelationLink[]): {
  orderDegrees: Map<string, number>
  entrepreneurDegrees: Map<string, number>
} {
  const orderDegrees = new Map<string, number>()
  const entrepreneurDegrees = new Map<string, number>()
  for (const link of relations) {
    orderDegrees.set(link.orderId, (orderDegrees.get(link.orderId) ?? 0) + 1)
    entrepreneurDegrees.set(
      link.entrepreneurId,
      (entrepreneurDegrees.get(link.entrepreneurId) ?? 0) + 1,
    )
  }
  return { orderDegrees, entrepreneurDegrees }
}

export function computeNodeMetrics(
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  relations: RelationLink[],
): NodeMetrics {
  const { orderDegrees, entrepreneurDegrees } = computeNodeDegrees(relations)
  const orderMaxIntent = new Map<string, number>()
  const orderRadii = new Map<string, number>()
  const entrepreneurRadii = new Map<string, number>()

  for (const link of relations) {
    const prev = orderMaxIntent.get(link.orderId) ?? 0
    if (link.intent > prev) orderMaxIntent.set(link.orderId, link.intent)
  }

  for (const order of orders) {
    const deg = orderDegrees.get(order.id) ?? 0
    orderRadii.set(order.id, orderVisualRadius(order, deg))
  }

  for (const ent of entrepreneurs) {
    const deg = entrepreneurDegrees.get(ent.id) ?? 0
    entrepreneurRadii.set(ent.id, ent.visualRadius ?? entrepreneurVisualRadius(ent, deg))
  }

  return { orderDegrees, entrepreneurDegrees, orderMaxIntent, orderRadii, entrepreneurRadii }
}

export function getStrongestRelation(relations: RelationLink[]): RelationLink | null {
  if (relations.length === 0) return null
  return relations.reduce((best, cur) => (cur.intent > best.intent ? cur : best))
}

/** 无筛选时限制绘制连线数量，保证高密度场景帧率 */
export function selectCanvasRelations(
  relations: RelationLink[],
  hasFocus: boolean,
  visibleRelations: RelationLink[],
  maxIdle = 140,
): RelationLink[] {
  if (hasFocus) return visibleRelations
  if (relations.length <= maxIdle) return relations

  const byOrder = new Map<string, RelationLink[]>()
  for (const link of relations) {
    const list = byOrder.get(link.orderId) ?? []
    list.push(link)
    byOrder.set(link.orderId, list)
  }

  const picked = new Set<string>()
  const result: RelationLink[] = []

  for (const list of byOrder.values()) {
    list.sort((a, b) => b.intent - a.intent)
    for (const link of list.slice(0, 5)) {
      const key = `${link.orderId}-${link.entrepreneurId}`
      if (!picked.has(key)) {
        picked.add(key)
        result.push(link)
      }
    }
  }

  if (result.length < maxIdle) {
    const rest = [...relations]
      .filter((l) => !picked.has(`${l.orderId}-${l.entrepreneurId}`))
      .sort((a, b) => b.intent - a.intent)
    for (const link of rest) {
      if (result.length >= maxIdle) break
      result.push(link)
    }
  }

  return result.slice(0, maxIdle)
}

/** 培训系统选中学员时，按匹配度保留部分连线以降低视觉密度 */
export function thinRelationsByIntent(
  relations: RelationLink[],
  keepRatio = 0.5,
): RelationLink[] {
  if (relations.length <= 1) return relations
  const sorted = [...relations].sort((a, b) => b.intent - a.intent)
  const keep = Math.max(1, Math.ceil(sorted.length * keepRatio))
  return sorted.slice(0, keep)
}

/** 当前选中点实际会画出的连线里，是否包含这一对 */
export function hasHallPairLine(
  relations: RelationLink[],
  orderId: string,
  entrepreneurId: string,
  opts?: { thinRatio?: number; from?: 'order' | 'entrepreneur' },
): boolean {
  const from = opts?.from ?? 'order'
  let links = relations.filter((l) =>
    from === 'order' ? l.orderId === orderId : l.entrepreneurId === entrepreneurId,
  )
  links = links.filter((l) => l.sharedSkills.length > 0)
  links.sort((a, b) => b.intent - a.intent)
  if (opts?.thinRatio != null) links = thinRelationsByIntent(links, opts.thinRatio)
  return links.some((l) => l.orderId === orderId && l.entrepreneurId === entrepreneurId)
}

export function computeGraphFocus(
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  opts: {
    selectedOrderId: string | null
    selectedEntrepreneurId?: string | null
    activeTags: OrderTag[]
    highlightedOrderIds: string[]
    searchQuery: string
    regionMode: 'local' | 'national'
    hiddenOrderIds?: Set<string>
    spectrumHoverTag?: OrderTag | null
    twinTypeFilter?: TwinTypeFilter
    legendCategoryFilter?: LegendCategoryFilter
    exhibitionCatalog?: ExhibitionCatalog | null
  },
): GraphFocus {
  const visibleOrders = opts.hiddenOrderIds
    ? orders.filter((o) => !opts.hiddenOrderIds!.has(o.id))
    : orders
  const relations = computeRelations(visibleOrders, entrepreneurs, opts.regionMode)
  const hasTagFilter = opts.activeTags.length > 0
  const hasSearch = opts.searchQuery.trim().length > 0
  const hasSelection = !!opts.selectedOrderId
  const hasSpectrum = !!opts.spectrumHoverTag
  const hasTwinFilter = !!opts.twinTypeFilter && opts.twinTypeFilter !== 'all'
  const hasLegendFilter = !!opts.legendCategoryFilter && opts.legendCategoryFilter !== 'all'
  const hasFocus = hasTagFilter || hasSearch || hasSelection || hasSpectrum || hasTwinFilter || hasLegendFilter

  const activeOrderIds = new Set<string>()
  const activeEntrepreneurIds = new Set<string>()

  if (opts.selectedOrderId && opts.selectedEntrepreneurId) {
    const oid = opts.selectedOrderId
    const eid = opts.selectedEntrepreneurId
    if (!opts.hiddenOrderIds?.has(oid)) activeOrderIds.add(oid)
    activeEntrepreneurIds.add(eid)
    const order = visibleOrders.find((o) => o.id === oid)
    const ent = entrepreneurs.find((e) => e.id === eid)
    let pair = relations.find((l) => l.orderId === oid && l.entrepreneurId === eid)
    if (!pair && order && ent) pair = makePairRelation(order, ent)
    return {
      hasFocus: true,
      activeOrderIds,
      activeEntrepreneurIds,
      relations,
      visibleRelations: pair ? [pair] : [],
    }
  }

  if (!hasFocus) {
    return {
      hasFocus: false,
      activeOrderIds: new Set(visibleOrders.map((o) => o.id)),
      activeEntrepreneurIds: new Set(
        entrepreneurs.filter((e) => opts.regionMode === 'national' || e.isLocal).map((e) => e.id),
      ),
      relations,
      visibleRelations: relations,
    }
  }

  if (hasSelection && !opts.hiddenOrderIds?.has(opts.selectedOrderId!)) {
    activeOrderIds.add(opts.selectedOrderId!)
  }

  if (hasTagFilter) {
    visibleOrders
      .filter((o) => o.tags.some((t) => opts.activeTags.includes(t)))
      .forEach((o) => activeOrderIds.add(o.id))
  }

  if (hasSearch) {
    opts.highlightedOrderIds.forEach((id) => {
      if (!opts.hiddenOrderIds?.has(id)) activeOrderIds.add(id)
    })
  }

  if (hasSpectrum && opts.spectrumHoverTag) {
    visibleOrders
      .filter((o) => o.tags.includes(opts.spectrumHoverTag!))
      .forEach((o) => activeOrderIds.add(o.id))
    const skillMap: Partial<Record<OrderTag, string[]>> = {
      短视频: ['短视频', '剪辑'],
      设计: ['设计', '品牌'],
      活动策划: ['活动策划'],
      文案服务: ['文案服务'],
      技术开发: ['技术开发'],
    }
    const skills = skillMap[opts.spectrumHoverTag] ?? [opts.spectrumHoverTag]
    entrepreneurs
      .filter(
        (e) =>
          (opts.regionMode === 'national' || e.isLocal) &&
          e.skills.some((s) => skills.some((sk) => s.includes(sk) || sk.includes(s))),
      )
      .forEach((e) => activeEntrepreneurIds.add(e.id))
  }

  if (hasLegendFilter && opts.legendCategoryFilter && opts.legendCategoryFilter !== 'all') {
    const legendIds = new Set(
      filterOrdersByLegendCategory(
        visibleOrders,
        opts.exhibitionCatalog ?? null,
        opts.legendCategoryFilter,
      ).map((o) => o.id),
    )
    if (activeOrderIds.size === 0) {
      legendIds.forEach((id) => activeOrderIds.add(id))
    } else {
      for (const id of activeOrderIds) {
        if (!legendIds.has(id)) activeOrderIds.delete(id)
      }
    }
  } else if (hasTwinFilter && opts.twinTypeFilter) {
    const twinIds = new Set(
      filterOrdersByTwinType(visibleOrders, opts.exhibitionCatalog ?? null, opts.twinTypeFilter).map(
        (o) => o.id,
      ),
    )
    if (activeOrderIds.size === 0) {
      twinIds.forEach((id) => activeOrderIds.add(id))
    } else {
      for (const id of activeOrderIds) {
        if (!twinIds.has(id)) activeOrderIds.delete(id)
      }
    }
  }

  for (const link of relations) {
    if (activeOrderIds.has(link.orderId)) {
      activeEntrepreneurIds.add(link.entrepreneurId)
    }
  }

  if (hasSelection && activeEntrepreneurIds.size === 0) {
    relations
      .filter((l) => l.orderId === opts.selectedOrderId)
      .forEach((l) => activeEntrepreneurIds.add(l.entrepreneurId))
  }

  const visibleRelations = relations.filter(
    (l) => activeOrderIds.has(l.orderId) && activeEntrepreneurIds.has(l.entrepreneurId),
  )

  return {
    hasFocus,
    activeOrderIds,
    activeEntrepreneurIds,
    relations,
    visibleRelations,
  }
}

export function getEntrepreneursForOrder(
  orderId: string,
  relations: RelationLink[],
  entrepreneurs: Entrepreneur[],
): Entrepreneur[] {
  const ids = relations.filter((l) => l.orderId === orderId).map((l) => l.entrepreneurId)
  return entrepreneurs.filter((e) => ids.includes(e.id))
}
