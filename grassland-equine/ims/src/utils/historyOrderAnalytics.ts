import type {
  CompletedHistoryOrder,
  HistoryAmountTier,
  HistoryOrderAnalytics,
  HistoryOrderJourneyStep,
  Order,
  Entrepreneur,
} from '@/types'
import { hashSeed } from '@/utils/signedNebulaLayout'
import { resolveHistoryOrderMedia } from '@/utils/resolveHistoryOrderMedia'
import { resolveAnalysisIndustry } from '@/utils/historyIndustryAnalysis'

const INDUSTRIES = ['短视频', '设计', '活动策划', '文案服务', '技术开发', '政务类', '企业商业'] as const

const FAILURE_REASONS = [
  '供需匹配度不足，洽谈未达成一致',
  '预算区间偏差，报价超出需求方预期',
  '交付周期无法满足，项目搁置',
  '技能标签不匹配，转介其他 OPC',
  '会议洽谈后需求变更，双方暂停合作',
]

const JOURNEY_ALL: HistoryOrderJourneyStep[] = ['submit', 'apply', 'meeting', 'signed', 'closed']

const JOURNEY_LABELS: Record<HistoryOrderJourneyStep, string> = {
  submit: '发起供需',
  apply: '互动申请',
  meeting: '会议洽谈',
  signed: '签订',
  closed: '完结',
}

const TITLE_INDUSTRY_HINTS: { pattern: RegExp; industry: string }[] = [
  { pattern: /短视频|宣传片|纪录片|拍摄|影像|视频/, industry: '短视频' },
  { pattern: /VI|视觉|导视|标识|品牌/, industry: '设计' },
  { pattern: /活动|会展|赛事|策划|亮化|灯光秀/, industry: '活动策划' },
  { pattern: /政务|政策|政府|市政|工会|医院|博物馆/, industry: '政务类' },
  { pattern: /技术|数字|孪生|系统|开发|智慧/, industry: '技术开发' },
  { pattern: /文案|宣传册|新媒体|运营|总结/, industry: '文案服务' },
  { pattern: /商业|商圈|招商|企业|品牌焕新/, industry: '企业商业' },
]

function inferIndustryFromTitle(title: string, fallback: string): string {
  for (const { pattern, industry } of TITLE_INDUSTRY_HINTS) {
    if (pattern.test(title)) return industry
  }
  return fallback
}

function buildOrderDescription(orderTitle: string, order?: Order | null): string {
  if (order?.description) return order.description
  if (/短视频/.test(orderTitle)) return `围绕「${orderTitle}」完成脚本、拍摄、剪辑与成片交付`
  if (/VI|设计|视觉/.test(orderTitle)) return `围绕「${orderTitle}」输出完整视觉识别与品牌应用方案`
  if (/活动|策划/.test(orderTitle)) return `围绕「${orderTitle}」提供策划、执行与现场统筹服务`
  return `围绕「${orderTitle}」完成需求对接、方案执行与成果验收`
}

function buildDeliveryItems(orderTitle: string, order?: Order | null, ent?: Entrepreneur | null): string[] {
  if (order?.description) {
    const parts = order.description
      .split(/[，,、；;]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1)
    if (parts.length >= 2) return parts.slice(0, 4)
  }

  if (/短视频|宣传片|纪录片/.test(orderTitle)) {
    return ['需求调研与脚本', '现场拍摄执行', '后期剪辑包装', '成片验收交付']
  }
  if (/VI|视觉|导视|标识|品牌/.test(orderTitle)) {
    return ['品牌策略梳理', '主视觉设计', '应用规范输出', '交付文件归档']
  }
  if (/活动|会展|策划/.test(orderTitle)) {
    return ['活动方案策划', '物料与流程设计', '现场执行统筹', '复盘总结报告']
  }
  if (/技术|数字|孪生|系统/.test(orderTitle)) {
    return ['需求分析', '方案开发', '联调测试', '上线交付']
  }

  const skill = ent?.skills?.[0]
  return [
    `${orderTitle}需求确认`,
    skill ? `${skill}方案执行` : '方案执行',
    '过程协同与质检',
    '成果验收归档',
  ]
}

function buildGalleryCaptions(orderTitle: string, deliveryItems: string[], galleryCount: number): string[] {
  const base = deliveryItems.length > 0 ? deliveryItems : [`${orderTitle}现场`, `${orderTitle}过程`, `${orderTitle}成果`]
  return Array.from({ length: galleryCount }, (_, i) => base[i % base.length] ?? `${orderTitle} · 实景 ${i + 1}`)
}

export function buildHistoryOrderAnalytics(
  seed: string,
  order?: Order | null,
  ent?: Entrepreneur | null,
  meta?: Pick<CompletedHistoryOrder, 'orderTitle' | 'demandParty' | 'supplyParty'>,
): HistoryOrderAnalytics {
  const h1 = hashSeed(`${seed}-a`)
  const h2 = hashSeed(`${seed}-b`)
  const h3 = hashSeed(`${seed}-c`)
  const h4 = hashSeed(`${seed}-d`)
  const orderTitle = order?.title ?? meta?.orderTitle ?? '历史订单'
  const demandParty = order?.publishUnit ?? meta?.demandParty ?? '需求方'

  const demandIndustry =
    order?.tags?.[0] ??
    inferIndustryFromTitle(orderTitle, INDUSTRIES[Math.floor(h1 * INDUSTRIES.length) % INDUSTRIES.length])

  const supplyIndustry =
    ent?.skills?.[0] ??
    inferIndustryFromTitle(orderTitle, INDUSTRIES[Math.floor(h2 * INDUSTRIES.length) % INDUSTRIES.length])

  const dealCycleDays = order?.deliveryDays
    ? Math.max(5, Math.round(order.deliveryDays * (0.6 + h3 * 0.35)))
    : 7 + Math.floor(h3 * 18)

  const dealAmount = order?.budget
    ? Math.round(order.budget * (0.88 + h4 * 0.18))
    : 15000 + Math.floor(h4 * 85000)

  const amountTier: HistoryAmountTier =
    dealAmount < 25000 ? 'low' : dealAmount < 60000 ? 'mid' : 'high'

  const isFailed = hashSeed(`${seed}-fail`) < 0.08
  const outcome = isFailed ? 'failed' : 'success'

  const merchantTotalDeals = (ent?.orderCount ?? 12) + Math.floor(h1 * 40)
  const merchantFailedDeals = Math.max(1, Math.floor(merchantTotalDeals * (0.05 + h2 * 0.12)))
  const merchantRating = ent?.rating ?? 4.2 + h3 * 0.7

  const industryOrderCount = 80 + Math.floor(h2 * 420)
  const industrySuccessRate = 0.62 + h4 * 0.28

  const journeySteps: HistoryOrderJourneyStep[] = isFailed
    ? ['submit', 'apply', 'meeting']
    : JOURNEY_ALL

  const orderDescription = buildOrderDescription(orderTitle, order)
  const deliveryItems = buildDeliveryItems(orderTitle, order, ent)

  const media = resolveHistoryOrderMedia(
    seed,
    orderTitle,
    demandIndustry,
    supplyIndustry,
    demandParty,
    ent?.name ?? meta?.supplyParty ?? 'OPC',
    ent?.avatar,
    ent?.id,
  )

  const galleryCaptions = buildGalleryCaptions(orderTitle, deliveryItems, media.galleryUrls.length)
  const analysisIndustry = resolveAnalysisIndustry(orderTitle, seed, order, ent)

  return {
    demandIndustry,
    supplyIndustry,
    analysisIndustry,
    dealCycleDays,
    dealAmount,
    amountTier,
    outcome,
    failureReason: isFailed
      ? FAILURE_REASONS[Math.floor(h3 * FAILURE_REASONS.length) % FAILURE_REASONS.length]
      : undefined,
    industryOrderCount,
    industrySuccessRate,
    merchantTotalDeals,
    merchantFailedDeals,
    merchantRating: Math.round(merchantRating * 10) / 10,
    merchantIndustry: supplyIndustry,
    journeySteps,
    orderDescription,
    deliveryItems,
    demandSceneUrl: media.demandSceneUrl,
    supplySceneUrl: media.supplySceneUrl,
    demandSceneLabel: media.demandSceneLabel,
    supplySceneLabel: media.supplySceneLabel,
    galleryCaptions,
    heroVideoUrl: media.heroVideoUrl,
    heroPosterUrl: media.heroPosterUrl,
    galleryUrls: media.galleryUrls,
    merchantAvatarUrl: media.merchantAvatarUrl,
  }
}

export function getAmountTierLabel(tier: HistoryAmountTier): string {
  if (tier === 'low') return '1–3 万主流带'
  if (tier === 'mid') return '3–6 万主流带'
  return '6 万+ 高价值带'
}

export function getCycleBandLabel(days: number): string {
  if (days <= 10) return '7–10 天快速成交带'
  if (days <= 18) return '11–18 天主流成交带'
  return '19–30 天长周期带'
}

export function getCycleBandPosition(days: number): number {
  return Math.min(1, Math.max(0, (days - 5) / 25))
}

export function getAmountBandPosition(amount: number): number {
  return Math.min(1, Math.max(0, (amount - 10000) / 90000))
}

export function formatDealAmount(amount: number): string {
  if (amount >= 10000) return `¥${(amount / 10000).toFixed(1)} 万`
  return `¥${amount.toLocaleString('zh-CN')}`
}

export function getJourneySteps() {
  return JOURNEY_ALL.map((step) => ({ step, label: JOURNEY_LABELS[step] }))
}

export function isJourneyStepDone(
  analytics: HistoryOrderAnalytics,
  step: HistoryOrderJourneyStep,
): boolean {
  const idx = JOURNEY_ALL.indexOf(step)
  const doneIdx = analytics.journeySteps.length - 1
  return idx <= doneIdx
}

export function getPlatformFailureInsights(): string[] {
  return FAILURE_REASONS.slice(0, 3)
}

export type { CompletedHistoryOrder }
