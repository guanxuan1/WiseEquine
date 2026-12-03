import type { FulfillmentFlow } from '@/types'
import { enrichFlowSteps } from '@/utils/fulfillmentStepCatalog'

const DEFAULT_STEPS = [
  '供需匹配',
  '合同生成',
  '初稿交付',
  '中期修改',
  '终稿验收',
  '甲方验收',
  '财税票据',
  '资金结算',
]

export function resolveFulfillmentFlowForOrder(
  orderId: string,
  orderTitle: string,
  template: FulfillmentFlow | null,
): FulfillmentFlow {
  if (template && template.orderId === orderId) {
    return { ...template, steps: enrichFlowSteps(template.steps) }
  }

  const activeIdx = orderId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 4 + 2
  return {
    orderId,
    orderTitle,
    currentStep: activeIdx + 1,
    warningDays: 2,
    steps: enrichFlowSteps(
      DEFAULT_STEPS.map((title, i) => ({
        id: `s${i + 1}`,
        title,
        status: i < activeIdx ? 'completed' : i === activeIdx ? 'active' : 'pending',
        color: i < activeIdx ? '#3b82f6' : i === activeIdx ? '#eab308' : '#64748b',
      })),
    ),
    reviews: [],
  }
}
