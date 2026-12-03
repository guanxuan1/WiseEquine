import type { Order, Entrepreneur } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'

export interface OpcAdvantage {
  label: string
  value: string
  sub?: string
}

export interface OpcMatchInsights {
  matchPct: number
  advantages: OpcAdvantage[]
  reasons: string[]
}

export function buildOpcMatchInsights(
  order: Order,
  ent: Entrepreneur,
  link: RelationLink,
  maxIntent: number,
): OpcMatchInsights {
  const matchPct = Math.min(100, Math.round((link.intent / Math.max(maxIntent, 0.01)) * 100))
  const advantages: OpcAdvantage[] = [
    {
      label: '信用分',
      value: String(ent.creditScore),
      sub: ent.creditScore >= 90 ? '优质' : ent.creditScore >= 80 ? '良好' : '达标',
    },
    {
      label: '履约评分',
      value: ent.rating.toFixed(1),
      sub: '满分 5.0',
    },
    { label: '从业等级', value: ent.tier },
    { label: '完成订单', value: `${ent.orderCount}`, sub: '单' },
  ]

  const reasons: string[] = []
  if (link.sharedSkills.length > 0) {
    reasons.push(`技能标签与订单需求重合：${link.sharedSkills.join('、')}`)
  }
  if (order.localOnly && ent.isLocal) {
    reasons.push('本地 OPC，同城沟通与现场交付成本更低')
  }
  if (ent.creditScore >= 85) {
    reasons.push(`信用分 ${ent.creditScore}，风控模型判定为低风险承接方`)
  }
  if (ent.tier === '金牌工匠') {
    reasons.push('金牌工匠 tier，复杂项目与高预算订单承接经验丰富')
  } else if (ent.tier === '成熟从业者') {
    reasons.push('成熟从业者，交付流程规范、返工率低')
  }
  if (ent.rating >= 4.8) {
    reasons.push(`历史评分 ${ent.rating}，雇主复购与好评率处于前列`)
  }
  if (ent.orderCount >= 30) {
    reasons.push(`累计完成 ${ent.orderCount} 单，同类项目履约链路成熟`)
  }
  reasons.push(`平台撮合模型综合匹配度 ${matchPct}%`)

  return { matchPct, advantages, reasons: reasons.slice(0, 6) }
}
