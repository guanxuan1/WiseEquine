import type { Order, Entrepreneur, CompletedHistoryOrder } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'
import { buildHistoryOrderAnalytics } from '@/utils/historyOrderAnalytics'

const PLACES = [
  '魏县',
  '魏城镇',
  '德政镇',
  '梨乡',
  '世界工厂',
  '电商园区',
  '东部产业区',
  '北皋镇',
  '边马乡',
  '院堡镇',
  '旧城南关',
  '漳河沿岸',
  '高铁片区',
  '职教中心',
  '魏县博物馆',
  '魏县人民医院',
]

const SUBJECTS = [
  '鸭梨礼盒',
  '梨园研学',
  '园区导视',
  '直播间布景',
  '招商手册',
  '厂区亮化',
  '井盖巡检',
  '路灯整治',
  '冷库值守',
  '工会风采',
  '见习岗训',
  '非遗工坊',
  '标准件画册',
  '详情页视觉',
  'IP形象',
  '展厅布景',
  '公交站亭',
  '社区花园',
  '农产品溯源',
  '政务公开栏',
  '职工书屋',
  '研学营地',
  '梨花节',
  '夜市街区',
  '电气柜巡检',
  '消防通道',
  '梨乡院落',
  '人社政策',
]

const WORKS = [
  '短视频全案',
  '视觉识别升级',
  '包装设计',
  '宣传片制作',
  '活动执行',
  '系统开发',
  '空间改造纪录',
  '品牌焕新',
  '新媒体运营',
  '动画解读',
  '摄影图集',
  '直播策划',
  '导视更新',
  '市集视觉',
  '专题片拍摄',
  'MG动画',
  '网站改版',
  '公众号专栏',
]

const ORG_KINDS = [
  '农业农村局',
  '总工会',
  '人社局',
  '文旅局',
  '城管局',
  '住建局',
  '某制造企业',
  '某电商商户',
  '某农业合作社',
  '某传媒公司',
  '管委会',
  '某街道办事处',
  '某事业单位',
  '医院办公室',
  '职教中心',
]

function daysAgo(index: number): string {
  const days = 18 + index * 3 + (index % 11) * 7
  return new Date(Date.now() - days * 86400000).toISOString()
}

function uniqueTitle(index: number, used: Set<string>): string {
  const p = PLACES[index % PLACES.length]!
  const s = SUBJECTS[Math.floor(index / PLACES.length) % SUBJECTS.length]!
  const w = WORKS[Math.floor(index / (PLACES.length * SUBJECTS.length)) % WORKS.length]!
  const season = ['春季', '夏季', '秋季', '冬季'][index % 4]
  const year = 2021 + (index % 5)
  const candidates = [
    `${p}${s}${w}`,
    `${p}${season}${s}${w}`,
    `${year}${p}${s}${w}`,
    `${p}${s}${w}第${(index % 9) + 1}期`,
    `${year}年${p}${season}${s}${w}`,
    `${p}${s}${w}·${index + 1}`,
  ]
  return candidates.find((title) => !used.has(title)) ?? `${p}${s}${w}·${index + 1}`
}

function demandPartyOf(index: number): string {
  const place = PLACES[(index * 3) % PLACES.length]!
  const org = ORG_KINDS[(index * 5) % ORG_KINDS.length]!
  if (org.startsWith('某')) return `${place}${org}`
  if (org === '管委会' || org === '某街道办事处') return `${place}${org}`
  if (place === '魏县') return `魏县${org}`
  return `${place}${org}`
}

/** 生成平台历史已完结订单：每单标题、需求方互不重复 */
export function buildDemoCompletedHistoryOrders(
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  relations: RelationLink[],
  targetCount = 136,
): CompletedHistoryOrder[] {
  if (orders.length === 0 || entrepreneurs.length === 0) return []

  const result: CompletedHistoryOrder[] = []
  const usedTitles = new Set<string>()
  const usedKeys = new Set<string>()

  const push = (
    entry: Omit<CompletedHistoryOrder, 'id' | 'analytics'>,
    order?: Order | null,
    ent?: Entrepreneur | null,
  ) => {
    const key = `${entry.orderTitle}|${entry.demandParty}|${entry.supplyParty}`
    if (usedKeys.has(key) || usedTitles.has(entry.orderTitle)) return
    usedKeys.add(key)
    usedTitles.add(entry.orderTitle)
    const id = `hist-${result.length + 1}`
    result.push({
      id,
      ...entry,
      sourceOrderId: order?.id,
      sourceEntrepreneurId: ent?.id,
      analytics: buildHistoryOrderAnalytics(id, order, ent, {
        orderTitle: entry.orderTitle,
        demandParty: entry.demandParty,
        supplyParty: entry.supplyParty,
      }),
    })
  }

  const usedLiveTitles = new Set<string>()
  for (const link of relations) {
    if (result.length >= targetCount) break
    const order = orders.find((o) => o.id === link.orderId)
    const ent = entrepreneurs.find((e) => e.id === link.entrepreneurId)
    if (!order || !ent) continue
    if (usedLiveTitles.has(order.title)) continue
    usedLiveTitles.add(order.title)
    push(
      {
        orderTitle: order.title,
        demandParty: order.publishUnit,
        supplyParty: ent.name,
        completedAt: daysAgo(result.length),
      },
      order,
      ent,
    )
  }

  let synth = 0
  while (result.length < targetCount && synth < targetCount * 4) {
    const ent = entrepreneurs[synth % entrepreneurs.length]!
    push(
      {
        orderTitle: uniqueTitle(synth, usedTitles),
        demandParty: demandPartyOf(synth),
        supplyParty: ent.name,
        completedAt: daysAgo(result.length + synth),
      },
      null,
      ent,
    )
    synth++
  }

  return result.slice(0, targetCount)
}
