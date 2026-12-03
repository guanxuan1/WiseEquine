import type { CompletedHistoryOrder, Entrepreneur, Order } from '@/types'
import { formatDealAmount } from '@/utils/historyOrderAnalytics'
import { getIndustryAnalysisHaloColumnX, hashSeed } from '@/utils/signedNebulaLayout'

export interface AnalysisIndustryRule {
  industry: string
  patterns: RegExp[]
}

/** 行业分析细分类（12 类） */
export const ANALYSIS_INDUSTRY_RULES: AnalysisIndustryRule[] = [
  { industry: '政务宣传', patterns: [/政务.*(短视频|视频|宣传|纪录片)|政策解读|新媒体运营|营商|总结视频/] },
  { industry: '政务视觉', patterns: [/政务.*(VI|视觉|导视)|智慧政务|政务大厅|市政宣传/] },
  { industry: '影视制作', patterns: [/短视频|宣传片|纪录片|影像记录|拍摄|视频|直播|影像采集|动画制作/] },
  { industry: '品牌视觉', patterns: [/VI|品牌VI|视觉识别|LOGO|品牌形象|品牌包装|视觉设计|视觉全案/] },
  { industry: '空间导视', patterns: [/导视|标识系统|指示牌|亮化|立面|标识规范|氛围包装|雕塑/] },
  { industry: '会展活动', patterns: [/活动|会展|赛事|马拉松|会议|仪式|灯光秀|市集/] },
  { industry: '文旅创意', patterns: [/文旅|非遗|乡村|博物馆|展陈|文创|城市IP|古院落/] },
  { industry: '数字技术', patterns: [/数字|孪生|智慧|系统|技术|展厅搭建|小程序|优化/] },
  { industry: '文案内容', patterns: [/文案|宣传册|手册|总结|解读|招生宣传|脚本策划|脚本/] },
  { industry: '企业品牌', patterns: [/企业品牌|商业|商圈|招商|品牌焕新|制造|电商|年度报告/] },
  { industry: '园区更新', patterns: [/园区|公共艺术|更新|改造|建设|老旧小区|枢纽|广场/] },
  { industry: '公共服务', patterns: [/工会|医院|社区|导诊|职工|养老|体育场馆|直播带货/] },
]

export const HISTORY_INDUSTRY_ORDER = ANALYSIS_INDUSTRY_RULES.map((r) => r.industry)

const TAG_TO_ANALYSIS: Record<string, string> = {
  政务类: '政务宣传',
  短视频: '影视制作',
  设计: '品牌视觉',
  活动策划: '会展活动',
  文案服务: '文案内容',
  技术开发: '数字技术',
  企业商业: '企业品牌',
}

const SKILL_TO_ANALYSIS: Record<string, string> = {
  短视频: '影视制作',
  剪辑: '影视制作',
  设计: '品牌视觉',
  品牌: '企业品牌',
  活动策划: '会展活动',
  文案服务: '文案内容',
  技术开发: '数字技术',
}

function pickFromPool(pool: string[], seed: string): string {
  const h = hashSeed(seed)
  return pool[Math.floor(h * pool.length) % pool.length]!
}

/** 蓝 → 靛 → 紫 梦幻光谱 */
export function getJellyfishSpectrumColor(index: number, total: number): string {
  const stops = [
    { r: 56, g: 189, b: 248 },
    { r: 96, g: 165, b: 250 },
    { r: 129, g: 140, b: 248 },
    { r: 167, g: 139, b: 250 },
    { r: 192, g: 132, b: 252 },
    { r: 216, g: 121, b: 250 },
  ]
  if (total <= 1) return rgbToHex(stops[2]!)
  const t = (index / (total - 1)) * (stops.length - 1)
  const i = Math.floor(t)
  const f = t - i
  const a = stops[Math.min(i, stops.length - 1)]!
  const b = stops[Math.min(i + 1, stops.length - 1)]!
  return rgbToHex({
    r: Math.round(a.r + (b.r - a.r) * f),
    g: Math.round(a.g + (b.g - a.g) * f),
    b: Math.round(a.b + (b.b - a.b) * f),
  })
}

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export function getIndustryColorMap(groups: { industry: string }[]): Record<string, string> {
  const map: Record<string, string> = {}
  groups.forEach((g, i) => {
    map[g.industry] = getJellyfishSpectrumColor(i, groups.length)
  })
  return map
}

export function resolveAnalysisIndustry(
  orderTitle: string,
  seed: string,
  order?: Order | null,
  ent?: Entrepreneur | null,
): string {
  const matched = ANALYSIS_INDUSTRY_RULES.filter((r) => r.patterns.some((p) => p.test(orderTitle)))
  if (matched.length > 0) {
    return pickFromPool(
      matched.map((r) => r.industry),
      `${seed}-title`,
    )
  }

  const tagPool = (order?.tags ?? [])
    .map((tag) => TAG_TO_ANALYSIS[tag])
    .filter(Boolean) as string[]
  if (tagPool.length > 0) return pickFromPool(tagPool, `${seed}-tag`)

  const skillPool = (ent?.skills ?? [])
    .map((skill) => SKILL_TO_ANALYSIS[skill])
    .filter(Boolean) as string[]
  if (skillPool.length > 0) return pickFromPool(skillPool, `${seed}-skill`)

  return pickFromPool(HISTORY_INDUSTRY_ORDER, `${seed}-analysis`)
}

export interface HistoryIndustryGroup {
  industry: string
  color: string
  orders: CompletedHistoryOrder[]
  orderCount: number
  successCount: number
  successRate: number
  avgDealAmount: number
  avgCycleDays: number
  topSupplyParties: { name: string; count: number }[]
  topDemandParties: { name: string; count: number }[]
}

export interface IndustryHaloAnchor {
  industry: string
  x: number
  y: number
  color: string
  orderCount: number
  spectrumIndex: number
}

export function getOrderAnalysisIndustry(order: CompletedHistoryOrder): string {
  if (order.analytics.analysisIndustry) return order.analytics.analysisIndustry
  return resolveAnalysisIndustry(order.orderTitle, order.id, null, null)
}

function topCounts(items: string[], limit = 4): { name: string; count: number }[] {
  const map = new Map<string, number>()
  for (const name of items) map.set(name, (map.get(name) ?? 0) + 1)
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }))
}

export function buildHistoryIndustryGroups(orders: CompletedHistoryOrder[]): HistoryIndustryGroup[] {
  const map = new Map<string, CompletedHistoryOrder[]>()
  for (const order of orders) {
    const key = getOrderAnalysisIndustry(order)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(order)
  }

  const orderedIndustries = HISTORY_INDUSTRY_ORDER.filter((ind) => map.has(ind))
  const extra = [...map.keys()].filter((k) => !HISTORY_INDUSTRY_ORDER.includes(k))
  const allIndustries = [...orderedIndustries, ...extra]

  const groups: HistoryIndustryGroup[] = allIndustries.map((industry) => {
    const list = map.get(industry)!
    const success = list.filter((o) => o.analytics.outcome === 'success')
    return {
      industry,
      color: '#60a5fa',
      orders: list,
      orderCount: list.length,
      successCount: success.length,
      successRate: success.length / list.length,
      avgDealAmount: Math.round(list.reduce((s, o) => s + o.analytics.dealAmount, 0) / list.length),
      avgCycleDays: Math.round(list.reduce((s, o) => s + o.analytics.dealCycleDays, 0) / list.length),
      topSupplyParties: topCounts(list.map((o) => o.supplyParty)),
      topDemandParties: topCounts(list.map((o) => o.demandParty)),
    }
  })

  groups.sort((a, b) => b.orderCount - a.orderCount)
  groups.forEach((g, i) => {
    g.color = getJellyfishSpectrumColor(i, groups.length)
  })
  return groups
}

export function getIndustryHaloAnchors(
  groups: HistoryIndustryGroup[],
  width: number,
  height: number,
  hitZoneHeight = 150,
  panelWidth = 0,
): IndustryHaloAnchor[] {
  if (groups.length === 0) return []
  const pad = height * 0.05
  const usable = height - pad * 2
  const n = groups.length
  const spread = n <= 1 ? 0 : Math.min(usable, Math.max(hitZoneHeight * 1.05, usable * 0.88))
  const centerY = height * 0.5
  const layoutWidth = Math.max(width - panelWidth, 320)
  const haloColumnX = getIndustryAnalysisHaloColumnX(layoutWidth)
  return groups.map((g, i) => ({
    industry: g.industry,
    x: haloColumnX + (i % 2 === 0 ? -14 : 14),
    y: n === 1 ? centerY : centerY - spread / 2 + (i / (n - 1)) * spread,
    color: g.color,
    orderCount: g.orderCount,
    spectrumIndex: i,
  }))
}

export function getIndustryGroupByName(
  groups: HistoryIndustryGroup[],
  industry: string | null,
): HistoryIndustryGroup | null {
  if (!industry) return null
  return groups.find((g) => g.industry === industry) ?? null
}

export function formatIndustrySummary(group: HistoryIndustryGroup): string {
  return `${group.industry} · ${group.orderCount} 单 · 成交率 ${Math.round(group.successRate * 100)}% · 均额 ${formatDealAmount(group.avgDealAmount)}`
}

export function countUniqueAnalysisIndustries(orders: CompletedHistoryOrder[]): number {
  return new Set(orders.map(getOrderAnalysisIndustry)).size
}

/** 历史星云普通节点最大半径（与 signedNebulaDraw 一致） */
export const HISTORY_NODE_MAX_RADIUS = 13
/** 聚合光晕核心直径 = 普通节点至少 3 倍 */
export const HALO_CORE_DIAMETER = HISTORY_NODE_MAX_RADIUS * 2 * 3
export const HALO_GLOW_DIAMETER = Math.round(HALO_CORE_DIAMETER * 2.35)
export const HALO_HIT_WIDTH = 240
export const HALO_HIT_HEIGHT = 170

/** @deprecated use getJellyfishSpectrumColor */
export const HISTORY_INDUSTRY_COLORS: Record<string, string> = Object.fromEntries(
  HISTORY_INDUSTRY_ORDER.map((ind, i) => [ind, getJellyfishSpectrumColor(i, HISTORY_INDUSTRY_ORDER.length)]),
)
