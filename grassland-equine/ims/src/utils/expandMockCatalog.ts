import type { Entrepreneur, Order, OrderTag, OrderType } from '@/types'
import { resolveOpcAvatar } from '@/utils/opcAvatarResolver'
import { opcProjectIndex, uniqueProjectTitle } from '@/utils/opcPortfolioBuilder'

export const TARGET_ORDER_COUNT = 132
export const TARGET_ENTREPRENEUR_COUNT = 248

const SKILLS = ['短视频', '剪辑', '设计', '品牌', '活动策划', '文案服务', '技术开发'] as const
const TAG_POOL: OrderTag[] = [
  '政务类',
  '企业商业',
  '短视频',
  '设计',
  '活动策划',
  '文案服务',
  '技术开发',
]
const ORDER_TYPES: OrderType[] = ['government', 'enterprise']
const LOCAL_REGIONS = ['魏县', '魏县', '魏县', '魏城镇', '德政镇', '梨乡', '世界工厂园区', '电商园区', '邯郸']
const NON_LOCAL_REGIONS = ['石家庄', '邢台', '保定', '大名', '成安', '北京', '天津']
const UNITS = ['人社局', '总工会', '某农业公司', '某制造企业', '某合作社', '某传媒公司', '某电商企业', '某事业单位', '住建局', '城管局']
const TIERS: Entrepreneur['tier'][] = ['新锐创业者', '成熟从业者', '金牌工匠']

const ORDER_TITLE_PARTS = [
  '鸭梨礼盒', '梨园研学', '直播带货', '园区导视', '人社见习', '标准件集销',
  '政务宣传', '品牌升级', '活动执行', '产品推广', '政策解读', '年度报告', '直播策划',
  '小程序开发', '视觉设计', '文案撰写', '短视频制作', 'MG动画', '海报设计',
  '工会活动', '职工培训', '梨乡文旅', '农产品推广', '企业文化', '展厅设计',
  '网站改版', '公众号运营', '厂房巡检', '会议物料', '导视系统', '包装设计', 'IP形象',
]

const SURNAMES = '张李王刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜范方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段雷钱汤尹黎易常武乔贺赖龚文'.split('')
const GIVEN = '明芳强丽浩洋婷磊悦超伟静秀英华建国建华志强志明金凤玉梅兰红霞云飞鹏涛敏杰娜鑫磊鑫洋'.split('')

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function pick<T>(arr: readonly T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)]
}

function pickN<T>(arr: readonly T[], n: number, rand: () => number): T[] {
  const copy = [...arr]
  const out: T[] = []
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(rand() * copy.length)
    out.push(copy.splice(idx, 1)[0])
  }
  return out
}

function makeName(rand: () => number): string {
  return pick(SURNAMES, rand) + pick(GIVEN, rand) + (rand() > 0.7 ? pick(GIVEN, rand) : '')
}

function uniquePersonName(rand: () => number, used: Set<string>): string {
  let name = makeName(rand)
  for (let i = 0; i < 80 && used.has(name); i++) name = makeName(rand)
  if (used.has(name)) name = `${pick(SURNAMES, rand)}${pick(GIVEN, rand)}${pick(GIVEN, rand)}`
  used.add(name)
  return name
}

function entityNumericSeed(id: string): number {
  const n = parseInt(id.replace(/\D/g, ''), 10)
  if (n > 0) return n
  return id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
}

/** 培训系统：按订单 id 确定性生成学员姓名（不依赖 publishUnit） */
export function makeTraineeNameForOrder(orderId: string): string {
  const rand = seededRandom(entityNumericSeed(orderId) * 7919)
  return makeName(rand)
}

/** 培训系统：按创业者 id 确定性生成互不重复的实践项目名称 */
export function makePracticeProjectNameForEnt(entrepreneurId: string, skills: string[]): string {
  const skill = skills[0] ?? '设计'
  return `${uniqueProjectTitle(opcProjectIndex(entrepreneurId), skill)}实训`
}

function makeOrderTitle(rand: () => number): string {
  const a = pick(ORDER_TITLE_PARTS, rand)
  const b = pick(ORDER_TITLE_PARTS, rand)
  return a === b ? `${a}项目` : `${a}${b.length > 4 ? b.slice(0, 4) : b}`
}

function skillsForTags(tags: OrderTag[], rand: () => number): string[] {
  const skillTags = tags.filter((t) => SKILLS.includes(t as (typeof SKILLS)[number]))
  if (skillTags.length > 0) return skillTags.slice(0, 2)
  return pickN(SKILLS, 1 + Math.floor(rand() * 2), rand)
}

function generateOrder(index: number, rand: () => number): Order {
  const type = pick(ORDER_TYPES, rand)
  const tags = pickN(TAG_POOL, 1 + Math.floor(rand() * 2), rand)
  if (type === 'government' && !tags.includes('政务类')) tags.unshift('政务类')
  if (type === 'enterprise' && !tags.includes('企业商业')) tags.unshift('企业商业')
  const budget = Math.round((8000 + rand() * 180000) / 500) * 500
  const deliveryDays = 5 + Math.floor(rand() * 50)
  const skills = skillsForTags(tags, rand)
  const localOnly = rand() > 0.35
  const urgent = rand() > 0.82
  const isNew = rand() > 0.75
  const size = 0.55 + rand() * 1.35
  const traineeName = makeName(rand)

  return {
    id: `ord-${String(index + 1).padStart(3, '0')}`,
    title: makeOrderTitle(rand),
    type,
    budget,
    deliveryDays,
    description: `${makeOrderTitle(rand)}，含全流程交付与验收`,
    publishUnit: `${pick(localOnly ? LOCAL_REGIONS : NON_LOCAL_REGIONS, rand)}${pick(UNITS, rand)}`,
    traineeName,
    localOnly,
    urgent,
    isNew,
    tags: [...new Set(tags)].slice(0, 3) as OrderTag[],
    size: Math.round(size * 10) / 10,
    bidEndsAt: new Date(Date.now() + (3 + rand() * 25) * 86400000).toISOString(),
    status: rand() > 0.88 ? 'fulfilling' : rand() > 0.12 ? 'bidding' : 'pending',
    skills,
  }
}

function generateEntrepreneur(index: number, rand: () => number): Entrepreneur {
  const isLocal = rand() > 0.2
  const region = isLocal ? pick(LOCAL_REGIONS, rand) : pick(NON_LOCAL_REGIONS, rand)
  const skillCount = 1 + Math.floor(rand() * 3)
  const skills = pickN(SKILLS, skillCount, rand)
  const orderCount = Math.floor(3 + rand() * 75)
  const rating = Math.round((3.8 + rand() * 1.15) * 10) / 10
  const creditScore = Math.floor(50 + rand() * 48)
  const tier =
    orderCount > 45 && rating >= 4.7
      ? '金牌工匠'
      : orderCount > 18
        ? '成熟从业者'
        : '新锐创业者'
  const size = 0.5 + rand() * 1.4

  const name = makeName(rand)
  const id = `ent-${String(index + 1).padStart(3, '0')}`

  return {
    id,
    name,
    region,
    isLocal,
    skills,
    orderCount,
    rating,
    creditScore,
    tier: rand() > 0.15 ? tier : pick(TIERS, rand),
    size: Math.round(size * 10) / 10,
    avatar: resolveOpcAvatar(id, name),
  }
}

export function expandOrders(base: Order[]): Order[] {
  if (base.length >= TARGET_ORDER_COUNT) return base
  const rand = seededRandom(4101)
  const existing = new Map(base.map((o) => [o.id, o]))
  const usedNames = new Set(base.map((o) => o.traineeName).filter(Boolean) as string[])
  const result = [...base]

  for (let i = base.length; i < TARGET_ORDER_COUNT; i++) {
    let order = generateOrder(i, rand)
    while (existing.has(order.id)) {
      order = { ...order, id: `ord-gen-${i}` }
    }
    if (!order.traineeName || usedNames.has(order.traineeName)) {
      order = { ...order, traineeName: uniquePersonName(rand, usedNames) }
    } else {
      usedNames.add(order.traineeName)
    }
    existing.set(order.id, order)
    result.push(order)
  }

  return result
}

export function expandEntrepreneurs(base: Entrepreneur[]): Entrepreneur[] {
  const rand = seededRandom(90210)
  const usedNames = new Set<string>()
  const result: Entrepreneur[] = base.map((e) => {
    usedNames.add(e.name)
    return { ...e, avatar: resolveOpcAvatar(e.id, e.name) }
  })
  if (result.length >= TARGET_ENTREPRENEUR_COUNT) return result

  const existing = new Map<string, Entrepreneur>(result.map((e) => [e.id, e]))

  for (let i = base.length; i < TARGET_ENTREPRENEUR_COUNT; i++) {
    let ent = generateEntrepreneur(i, rand)
    while (existing.has(ent.id)) {
      ent = { ...ent, id: `ent-gen-${i}` }
    }
    if (usedNames.has(ent.name)) {
      const name = uniquePersonName(rand, usedNames)
      ent = { ...ent, name, avatar: resolveOpcAvatar(ent.id, name) }
    } else {
      usedNames.add(ent.name)
      ent = { ...ent, avatar: resolveOpcAvatar(ent.id, ent.name) }
    }
    existing.set(ent.id, ent)
    result.push(ent)
  }

  return result
}

export function expandMockCatalog(orders: Order[], entrepreneurs: Entrepreneur[]) {
  return {
    orders: expandOrders(orders),
    entrepreneurs: expandEntrepreneurs(entrepreneurs),
  }
}
