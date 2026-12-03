import type { FulfillmentStep } from '@/types'

export interface StageMeta {
  description: string
  materials: string[]
  tasks: string[]
}

export const FULFILLMENT_STAGE_META: Record<string, StageMeta> = {
  供需匹配: {
    description: '平台根据订单需求与 OPC 能力标签完成智能匹配，双方确认合作意向。',
    materials: ['订单需求说明书', 'OPC 能力画像', '撮合匹配报告'],
    tasks: ['确认需求范围与交付标准', '核实 OPC 资质与档期', '双方确认撮合结果'],
  },
  合同生成: {
    description: '基于工会标准模板自动生成电子合同，明确标的、周期、验收与结算条款。',
    materials: ['标准订单合同模板', '双方主体信息', '报价与付款计划'],
    tasks: ['核对合同条款', '电子签章确认', '合同归档入库'],
  },
  初稿交付: {
    description: '乙方向甲方提交第一版成果物，进入评审与反馈环节。',
    materials: ['初稿成果文件', '创作说明文档', '版本记录表'],
    tasks: ['上传初稿至履约空间', '填写交付说明', '发起甲方评审通知'],
  },
  中期修改: {
    description: '根据甲方反馈进行定向修改，同步沟通记录与变更清单。',
    materials: ['修改意见清单', '修订版成果', '沟通纪要'],
    tasks: ['逐条响应修改意见', '提交修订版并标注变更点', '确认中期验收节点'],
  },
  终稿验收: {
    description: '提交最终成果，对照合同与需求清单完成内部质检。',
    materials: ['终稿成果包', '质检自检表', '交付清单'],
    tasks: ['完成终稿自检', '打包全部交付物', '提交终稿验收申请'],
  },
  甲方验收: {
    description: '甲方组织验收，签署验收意见；如有异议进入复核流程。',
    materials: ['验收申请表', '验收对照表', '签字确认单'],
    tasks: ['组织验收评审', '签署验收结论', '上传验收凭证截图'],
  },
  财税票据: {
    description: '乙方开具合规发票，平台协助归档并推送至财税模块。',
    materials: ['增值税发票', '开票信息确认单', '财税归档回执'],
    tasks: ['开具并上传发票', '甲方确认收票信息', '平台财税归档'],
  },
  资金结算: {
    description: '验收与票据齐备后，平台托管资金按约定释放至乙方账户。',
    materials: ['结算申请单', '验收与票据核验记录', '银行到账凭证'],
    tasks: ['发起结算申请', '平台风控核验', '确认资金到账'],
  },
}

const FALLBACK_META: StageMeta = {
  description: '本阶段履约任务与材料要求。',
  materials: ['阶段交付物', '过程记录材料'],
  tasks: ['完成本阶段约定交付', '提交必要证明材料'],
}

export function getStageMeta(title: string): StageMeta {
  return FULFILLMENT_STAGE_META[title] ?? FALLBACK_META
}

function taskDoneForStatus(
  status: FulfillmentStep['status'],
  taskIndex: number,
  totalTasks: number,
): boolean {
  if (status === 'completed') return true
  if (status === 'pending') return false
  const doneCount = Math.max(1, Math.ceil(totalTasks * 0.45))
  return taskIndex < doneCount
}

export function enrichStepDetails(step: FulfillmentStep): FulfillmentStep {
  const meta = getStageMeta(step.title)
  const materials = step.details?.materials?.length ? step.details.materials : meta.materials
  const tasks =
    step.details?.tasks?.length
      ? step.details.tasks
      : meta.tasks.map((label, i) => ({
          label,
          done: taskDoneForStatus(step.status, i, meta.tasks.length),
        }))

  return {
    ...step,
    details: {
      ...step.details,
      description: step.details?.description ?? meta.description,
      materials,
      tasks,
    },
  }
}

export function enrichFlowSteps(steps: FulfillmentStep[]): FulfillmentStep[] {
  return steps.map(enrichStepDetails)
}
