import type { Order } from '@/types'

export type BreakdownStatus = 'idle' | 'generating' | 'review' | 'published'

export interface ProjectSubtask {
  id: string
  title: string
  role: string
  durationDays: number
  deliverable: string
  acceptance: string
}

export interface OrderProjectBreakdown {
  orderId: string
  status: BreakdownStatus
  summary: string
  subtasks: ProjectSubtask[]
  publishedAt?: string
}

const ROLE_POOL = [
  '需求分析师',
  'UI/UX 设计师',
  '前端工程师',
  '后端工程师',
  '内容策划',
  '视频剪辑师',
  '活动执行',
  '测试验收专员',
  '项目经理',
] as const

function hashSeed(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

function pickRole(order: Order, index: number): string {
  const skill = order.skills[index % Math.max(order.skills.length, 1)]
  if (skill?.includes('设计') || skill?.includes('UI')) return 'UI/UX 设计师'
  if (skill?.includes('视频') || skill?.includes('剪辑')) return '视频剪辑师'
  if (skill?.includes('文案') || skill?.includes('策划')) return '内容策划'
  if (skill?.includes('开发') || skill?.includes('程序')) return index % 2 === 0 ? '前端工程师' : '后端工程师'
  if (skill?.includes('活动')) return '活动执行'
  const seed = hashSeed(`${order.id}-${index}`)
  return ROLE_POOL[seed % ROLE_POOL.length]!
}

/** 基于订单字段确定性 mock 拆解为 3～5 条子任务 */
export function buildProjectBreakdown(order: Order): OrderProjectBreakdown {
  const totalDays = Math.max(7, order.deliveryDays || 21)
  const skillCount = Math.max(1, order.skills.length)
  const taskCount = Math.min(5, Math.max(3, skillCount + (order.urgent ? 1 : 0)))

  const phases = [
    {
      title: '需求澄清与范围确认',
      role: '需求分析师',
      deliverable: '需求说明书 / 范围边界清单',
      acceptance: '甲乙双方书面确认范围、优先级与排除项',
      weight: 0.15,
    },
    {
      title: `方案设计：${order.skills[0] ?? '核心交付'}`,
      role: pickRole(order, 0),
      deliverable: '设计稿 / 技术方案 / 分镜或原型',
      acceptance: '关键评审通过，可进入生产执行',
      weight: 0.25,
    },
    {
      title: `主交付生产：${order.title.slice(0, 12)}${order.title.length > 12 ? '…' : ''}`,
      role: pickRole(order, 1),
      deliverable: order.skills.slice(0, 2).join('、') || '阶段性交付包',
      acceptance: '对照需求条目完成自测，缺项清单清零',
      weight: 0.35,
    },
    {
      title: '联调整合与中期验收',
      role: '项目经理',
      deliverable: '中期验收包 + 问题闭环表',
      acceptance: '中期评审签字，遗留问题分级排期',
      weight: 0.15,
    },
    {
      title: '终验交付与资料归档',
      role: '测试验收专员',
      deliverable: '终验材料、源文件与使用说明',
      acceptance: '验收标准逐条勾选通过，资料完整可归档',
      weight: 0.1,
    },
  ].slice(0, taskCount)

  const subtasks: ProjectSubtask[] = phases.map((phase, i) => ({
    id: `${order.id}-st-${i + 1}`,
    title: phase.title,
    role: phase.role,
    durationDays: Math.max(2, Math.round(totalDays * phase.weight)),
    deliverable: phase.deliverable,
    acceptance: phase.acceptance,
  }))

  // 微调末条子任务天数，使总和贴近交付周期
  const sum = subtasks.reduce((a, t) => a + t.durationDays, 0)
  if (subtasks.length > 0 && sum !== totalDays) {
    const last = subtasks[subtasks.length - 1]!
    last.durationDays = Math.max(2, last.durationDays + (totalDays - sum))
  }

  const budgetWan = (order.budget / 10000).toFixed(1)
  const summary = `已将「${order.title}」拆为 ${subtasks.length} 个子任务，总周期约 ${totalDays} 天（预算约 ${budgetWan} 万）。明确角色、交付物与验收标准，供项目经理审核后发布，降低需求标准化成本。`

  return {
    orderId: order.id,
    status: 'review',
    summary,
    subtasks,
  }
}

export function idleBreakdown(orderId: string): OrderProjectBreakdown {
  return {
    orderId,
    status: 'idle',
    summary: '',
    subtasks: [],
  }
}
