import type { Order } from '@/types'
import { OPC_SCENES } from './opcMediaAssets'
import type {
  DemandSceneType,
  DemandTemplateKey,
  DemandTwinScene,
  ExhibitionCatalog,
  ExplosionLayer,
  TwinPresentationKind,
  TwinTypeFilter,
  OrderLegendCategory,
} from '@/types/exhibition'

const THREE_D_SCENE_TYPES: DemandSceneType[] = [
  'courtyard_sculpture',
  'plaza_sculpture',
  'conference_backdrop',
  'brand_showroom',
  'gltf_model',
]

const SCENE_TYPE_LABELS: Partial<Record<DemandSceneType, string>> = {
  courtyard_sculpture: '四合院校落',
  plaza_sculpture: '城市广场',
  conference_backdrop: '会场背板',
  brand_showroom: '品牌展厅',
  gltf_model: '3D模型',
  photo_space: '实景空间',
  generic_space: '实景空间',
}

const TWIN_KIND_SEARCH: Record<string, TwinPresentationKind> = {
  '3d': '3d',
  '3D': '3d',
  三维: '3d',
  线稿: '3d',
  实景: 'photo',
  照片: 'photo',
  photo: 'photo',
}

const SCENE_SEARCH: Record<string, DemandSceneType> = {
  四合院: 'courtyard_sculpture',
  院落: 'courtyard_sculpture',
  古建: 'courtyard_sculpture',
  广场: 'plaza_sculpture',
  梨乡: 'plaza_sculpture',
  公共艺术: 'plaza_sculpture',
  雕塑: 'plaza_sculpture',
  会场: 'conference_backdrop',
  背板: 'conference_backdrop',
  展厅: 'brand_showroom',
  vi: 'brand_showroom',
  品牌: 'brand_showroom',
}

const BUILTIN_TEMPLATES: Record<DemandTemplateKey, Omit<DemandTwinScene, 'title' | 'explosionLayers'>> = {
  brand_studio: {
    sceneType: 'photo_space',
    narrative: '品牌工作室实景 · 交付区域标注',
    templateKey: 'brand_studio',
    heroImageUrl: OPC_SCENES.brandWorkshop,
    photoHotspot: { x: 52, y: 48 },
    hotspot: { x: 0, y: 0.5, z: 0, size: 0.6 },
  },
  event_hall: {
    sceneType: 'photo_space',
    narrative: '活动会场实景 · 核心执行区域标注',
    templateKey: 'event_hall',
    heroImageUrl: OPC_SCENES.conferenceHall,
    photoHotspot: { x: 50, y: 42 },
    hotspot: { x: 0, y: 0.2, z: -1, size: 0.8 },
  },
  courtyard: {
    sceneType: 'courtyard_sculpture',
    narrative: '古建院落数字孪生 · 改造区域标注',
    templateKey: 'courtyard',
    heroImageUrl: OPC_SCENES.courtyard,
    photoHotspot: { x: 50, y: 55 },
    hotspot: { x: 0, y: 1.0, z: 4.15, size: 0.5 },
  },
  plaza_sculpture: {
    sceneType: 'plaza_sculpture',
    narrative: '城市广场线稿孪生 · 雕塑安装位与景观轴线标注',
    templateKey: 'plaza_sculpture',
    heroImageUrl: OPC_SCENES.plaza,
    photoHotspot: { x: 50, y: 50 },
    hotspot: { x: 0, y: 1.85, z: 0, size: 0.45 },
  },
  gov_promo: {
    sceneType: 'photo_space',
    narrative: '政务宣传片拍摄 · 取景机位与主场景标注',
    templateKey: 'gov_promo',
    heroImageUrl: OPC_SCENES.govBuilding,
    photoHotspot: { x: 48, y: 44 },
    hotspot: { x: 0, y: 0.4, z: 0, size: 0.65 },
  },
  tech_office: {
    sceneType: 'photo_space',
    narrative: '技术交付空间实景 · 实施范围标注',
    templateKey: 'tech_office',
    heroImageUrl: OPC_SCENES.techOffice,
    photoHotspot: { x: 58, y: 50 },
    hotspot: { x: 0.5, y: 0.4, z: 0, size: 0.5 },
  },
  media_studio: {
    sceneType: 'photo_space',
    narrative: '传媒制作空间实景 · 内容产出区标注',
    templateKey: 'media_studio',
    heroImageUrl: OPC_SCENES.mediaStudio,
    photoHotspot: { x: 45, y: 46 },
    hotspot: { x: -0.3, y: 0.4, z: 0.2, size: 0.55 },
  },
  commercial_space: {
    sceneType: 'photo_space',
    narrative: '商业空间实景 · 项目交付位置标注',
    templateKey: 'commercial_space',
    heroImageUrl: OPC_SCENES.mallLobby,
    photoHotspot: { x: 50, y: 45 },
    hotspot: { x: 0, y: 0.5, z: 0, size: 0.7 },
  },
}

function inferTemplateKey(order: Order): DemandTemplateKey {
  const text = `${order.title} ${order.description} ${order.tags.join(' ')}`

  if (/广场|雕塑设计|公共艺术|城市雕塑|景观雕塑|梨乡雕塑/.test(text) && !/四合|古建|院落/.test(text)) {
    return 'plaza_sculpture'
  }
  if (/四合|古建|院落|倒座|门楼/.test(text)) return 'courtyard'

  if (
    order.type === 'government' &&
    (/宣传|短视频|拍摄|专题片|纪录片|政务/.test(text) || order.tags.includes('短视频'))
  ) {
    return 'gov_promo'
  }

  if (order.tags.includes('设计') || order.tags.includes('企业商业') || /VI|品牌|包装|视觉|展厅/.test(text)) {
    return 'brand_studio'
  }
  if (/背板|会场布置|展台视觉/.test(text)) return 'event_hall'
  if (
    order.tags.includes('活动策划') ||
    (/活动|会场|直播/.test(text) && !order.tags.includes('短视频'))
  ) {
    return 'event_hall'
  }
  if (order.tags.includes('技术开发') || /小程序|开发|系统|技术/.test(text)) return 'tech_office'
  if (order.tags.includes('文案服务') || /动画|MG|剪辑|传媒/.test(text)) return 'media_studio'
  return 'commercial_space'
}

export function buildExplosionLayersFromOrder(order: Order): ExplosionLayer[] {
  const budgetWan = (order.budget / 10000).toFixed(1)
  return [
    {
      id: 'l1',
      title: '需求概述',
      body: order.description.slice(0, 48) + (order.description.length > 48 ? '…' : ''),
      offsetX: -130,
      offsetY: -75,
    },
    {
      id: 'l2',
      title: '预算',
      body: `项目预算 ${budgetWan} 万 · 发布方 ${order.publishUnit}`,
      offsetX: 140,
      offsetY: -55,
    },
    {
      id: 'l3',
      title: '交付周期',
      body: `工期 ${order.deliveryDays} 天 · 技能 ${order.skills.slice(0, 2).join('、') || '综合'}`,
      offsetX: -115,
      offsetY: 88,
    },
    {
      id: 'l4',
      title: '标注说明',
      body: '高亮区域为方案设计与实施核心范围',
      offsetX: 125,
      offsetY: 95,
    },
  ]
}

function mergeTemplate(
  base: Omit<DemandTwinScene, 'title' | 'explosionLayers'>,
  order: Order,
  explosionLayers?: ExplosionLayer[],
): DemandTwinScene {
  return {
    ...base,
    title: order.title,
    explosionLayers: explosionLayers ?? buildExplosionLayersFromOrder(order),
  }
}

function resolveFromCatalogTemplate(
  catalog: ExhibitionCatalog,
  key: DemandTemplateKey,
  order: Order,
): DemandTwinScene | null {
  const tpl = catalog.demandTemplates?.[key]
  if (!tpl) return null
  return mergeTemplate(
    {
      sceneType: tpl.sceneType,
      narrative: tpl.narrative,
      templateKey: key,
      heroImageUrl: tpl.heroImageUrl,
      photoHotspot: tpl.photoHotspot,
      hotspot: tpl.hotspot,
    },
    order,
  )
}

export function resolveDemandTwinForOrder(
  catalog: ExhibitionCatalog | null,
  order: Order,
): DemandTwinScene {
  if (catalog?.demandTwins[order.id]) {
    const entry = catalog.demandTwins[order.id]
    return {
      ...entry,
      title: entry.title || order.title,
      explosionLayers:
        entry.explosionLayers.length >= 3
          ? entry.explosionLayers
          : buildExplosionLayersFromOrder(order),
    }
  }

  const templateKey = inferTemplateKey(order)

  if (catalog) {
    const fromCatalogTpl = resolveFromCatalogTemplate(catalog, templateKey, order)
    if (fromCatalogTpl) return fromCatalogTpl
  }

  const builtin = BUILTIN_TEMPLATES[templateKey]
  if (builtin) return mergeTemplate(builtin, order)

  if (catalog?.defaultDemandTwin) {
    const d = catalog.defaultDemandTwin
    return mergeTemplate(
      {
        sceneType: d.sceneType === 'generic_space' ? 'photo_space' : d.sceneType,
        narrative: d.narrative,
        heroImageUrl: d.heroImageUrl,
        photoHotspot: d.photoHotspot ?? { x: 50, y: 45 },
        hotspot: d.hotspot,
      },
      order,
      d.explosionLayers,
    )
  }

  return mergeTemplate(BUILTIN_TEMPLATES.commercial_space, order)
}

export function classifyTwinScene(scene: DemandTwinScene): TwinPresentationKind {
  return THREE_D_SCENE_TYPES.includes(scene.sceneType) ? '3d' : 'photo'
}

export function getTwinKindLabel(kind: TwinPresentationKind): string {
  return kind === '3d' ? '3D孪生' : '实景孪生'
}

export function getTwinSceneLabel(scene: DemandTwinScene): string {
  return SCENE_TYPE_LABELS[scene.sceneType] ?? '需求孪生'
}

export function getOrderTwinMeta(
  catalog: ExhibitionCatalog | null,
  order: Order,
): { scene: DemandTwinScene; kind: TwinPresentationKind; kindLabel: string; sceneLabel: string } {
  const scene = resolveDemandTwinForOrder(catalog, order)
  const kind = classifyTwinScene(scene)
  return {
    scene,
    kind,
    kindLabel: getTwinKindLabel(kind),
    sceneLabel: getTwinSceneLabel(scene),
  }
}

export function filterOrdersByTwinType(
  orders: Order[],
  catalog: ExhibitionCatalog | null,
  filter: TwinTypeFilter,
): Order[] {
  if (filter === 'all') return orders
  return orders.filter((o) => getOrderTwinMeta(catalog, o).kind === filter)
}

export function countOrdersByTwinType(
  orders: Order[],
  catalog: ExhibitionCatalog | null,
): { all: number; '3d': number; photo: number } {
  let threeD = 0
  let photo = 0
  for (const o of orders) {
    if (getOrderTwinMeta(catalog, o).kind === '3d') threeD += 1
    else photo += 1
  }
  return { all: orders.length, '3d': threeD, photo }
}

const DEMAND_COLOR_3D = ['#ffc857', '#ffb347', '#ffd27a', '#f0a020', '#ffcc66'] as const
const DEMAND_COLOR_PHOTO = ['#ff6b4a', '#ff7a45', '#ff8b5c', '#ff9d70', '#ff5c4d'] as const

const SCENE_DEMAND_COLORS: Partial<Record<DemandSceneType, string>> = {
  plaza_sculpture: '#ffc857',
  courtyard_sculpture: '#ffb347',
  brand_showroom: '#f0a020',
  conference_backdrop: '#ffd27a',
  gltf_model: '#ffcc66',
}

export interface OrderLegendSegment {
  id: OrderLegendCategory
  label: string
  color: string
  twinFilter?: TwinTypeFilter
}

export const ORDER_LEGEND_SEGMENTS: OrderLegendSegment[] = [
  { id: 'plaza_3d', label: '3D · 城市广场', color: '#ffc857', twinFilter: '3d' },
  { id: 'courtyard_3d', label: '3D · 古建院落', color: '#ffb347', twinFilter: '3d' },
  { id: 'showroom_3d', label: '3D · 品牌展厅', color: '#f0a020', twinFilter: '3d' },
  { id: 'gov_photo', label: '实景 · 政务宣传', color: '#ff6b4a', twinFilter: 'photo' },
  { id: 'photo_other', label: '实景 · 商业其他', color: '#ff8b5c', twinFilter: 'photo' },
  { id: 'supply', label: 'OPC 供给', color: '#00ff88' },
]

export function getOrderLegendCategory(
  catalog: ExhibitionCatalog | null,
  order: Order,
): OrderLegendCategory {
  const meta = getOrderTwinMeta(catalog, order)
  if (meta.kind === '3d') {
    if (meta.scene.sceneType === 'plaza_sculpture') return 'plaza_3d'
    if (meta.scene.sceneType === 'courtyard_sculpture') return 'courtyard_3d'
    return 'showroom_3d'
  }
  if (meta.scene.templateKey === 'gov_promo' || /政务|宣传|短视频/.test(order.title + order.description)) {
    return 'gov_photo'
  }
  return 'photo_other'
}

export function filterOrdersByLegendCategory(
  orders: Order[],
  catalog: ExhibitionCatalog | null,
  category: OrderLegendCategory,
): Order[] {
  return orders.filter((o) => getOrderLegendCategory(catalog, o) === category)
}

const DEMO_ORDER_BY_CATEGORY: Partial<Record<OrderLegendCategory, string>> = {
  plaza_3d: 'ord-009',
  courtyard_3d: 'ord-003',
  showroom_3d: 'ord-002',
  gov_photo: 'ord-001',
}

/** 点击色谱后打开的代表订单（优先精品 demo 单） */
export function pickRepresentativeOrderForCategory(
  orders: Order[],
  catalog: ExhibitionCatalog | null,
  category: OrderLegendCategory,
): Order | null {
  const demoId = DEMO_ORDER_BY_CATEGORY[category]
  if (demoId) {
    const demo = orders.find((o) => o.id === demoId)
    if (demo && getOrderLegendCategory(catalog, demo) === category) return demo
  }
  return filterOrdersByLegendCategory(orders, catalog, category)[0] ?? null
}

export function countOrdersByLegendCategory(
  orders: Order[],
  catalog: ExhibitionCatalog | null,
): Record<OrderLegendCategory, number> {
  const counts: Record<OrderLegendCategory, number> = {
    plaza_3d: 0,
    courtyard_3d: 0,
    showroom_3d: 0,
    gov_photo: 0,
    photo_other: 0,
    supply: 0,
  }
  for (const o of orders) {
    counts[getOrderLegendCategory(catalog, o)] += 1
  }
  return counts
}

/** 需求侧粒子色：按孪生场景细分，3D 偏金黄，实景偏红 */
export function getOrderDemandColor(
  catalog: ExhibitionCatalog | null,
  order: Order,
  index = 0,
): string {
  if (order.id === 'ord-009') return '#ffc857'
  const meta = getOrderTwinMeta(catalog, order)
  const sceneColor = SCENE_DEMAND_COLORS[meta.scene.sceneType]
  if (sceneColor) return sceneColor
  if (meta.kind === '3d') {
    return DEMAND_COLOR_3D[index % DEMAND_COLOR_3D.length]
  }
  if (getOrderLegendCategory(catalog, order) === 'gov_photo') {
    return '#ff6b4a'
  }
  return DEMAND_COLOR_PHOTO[index % DEMAND_COLOR_PHOTO.length]
}

/** 文本 + 孪生类型/场景关键词搜索 */
export function orderMatchesDiscoverySearch(
  order: Order,
  catalog: ExhibitionCatalog | null,
  query: string,
): boolean {
  const q = query.trim()
  if (!q) return false

  const meta = getOrderTwinMeta(catalog, order)
  const lower = q.toLowerCase()

  for (const [keyword, kind] of Object.entries(TWIN_KIND_SEARCH)) {
    if (q.includes(keyword) || lower.includes(keyword.toLowerCase())) {
      if (meta.kind === kind) return true
    }
  }

  for (const [keyword, sceneType] of Object.entries(SCENE_SEARCH)) {
    if (q.includes(keyword) || lower.includes(keyword.toLowerCase())) {
      if (meta.scene.sceneType === sceneType) return true
    }
  }

  return (
    order.title.includes(q) ||
    order.description.includes(q) ||
    order.publishUnit.includes(q) ||
    order.tags.some((t) => t.includes(q)) ||
    meta.kindLabel.includes(q) ||
    meta.sceneLabel.includes(q)
  )
}
