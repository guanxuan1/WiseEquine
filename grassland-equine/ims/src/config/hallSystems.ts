import type { ExhibitionCatalog } from '@/types/exhibition'
import type { Order, Entrepreneur } from '@/types'
import { makeTraineeNameForOrder } from '@/utils/expandMockCatalog'

export type HallSystemId = 'opc' | 'training'

export interface HallSystemColors {
  demandNode: string[]
  supplyNode: string[]
  demandAmbient: string[]
  supplyAmbient: string[]
  demandGlow: string
  supplyGlow: string
}

export interface HallSystemDefinition {
  id: HallSystemId
  title: string
  subtitle: string
  demandLabel: { title: string; hint: string; accent: string }
  supplyLabel: { title: string; hint: string; accent: string }
  /** 点击左侧节点后的侧栏 */
  demandPanel: { label: string; expandOpen: string; expandClose: string }
  /** 点击右侧节点后的侧栏 */
  supplyPanel: { label: string; expandOpen: string; expandClose: string }
  /** 培训系统：人才匹配详情面板 */
  matchPanel?: { label: string; subtitle: string }
  colors: HallSystemColors
  data: {
    ordersPath: string
    entrepreneursPath: string
    catalogPath: string
  }
}

export const HALL_SYSTEMS: Record<HallSystemId, HallSystemDefinition> = {
  opc: {
    id: 'opc',
    title: '太阳花马基因星图',
    subtitle: '白音锡勒 · 耐力选育',
    demandLabel: { title: '太阳花马', hint: '在册个体', accent: '#dcf09d' },
    supplyLabel: { title: '选育性状', hint: '耐力与祖源', accent: '#e9e7d9' },
    demandPanel: { label: '太阳花马档案', expandOpen: '展开档案', expandClose: '收起档案' },
    supplyPanel: { label: '选育性状', expandOpen: '展开性状', expandClose: '收起性状' },
    colors: {
      demandNode: ['#8b9a62', '#dcf09d', '#6d7c4e', '#c5caba', '#7f8f58', '#a3b07a', '#576343'],
      supplyNode: ['#e9e7d9', '#8a9668', '#c5caba', '#dcf09d', '#6f7d52', '#b7c48a', '#9aaa72', '#d5d8c4'],
      demandAmbient: ['#6d7c4e', '#8b9a62', '#dcf09d', '#576343', '#a3b07a'],
      supplyAmbient: ['#8a9668', '#c5caba', '#6f7d52', '#dcf09d', '#9aaa72', '#e9e7d9'],
      demandGlow: '#dcf09d',
      supplyGlow: '#e9e7d9',
    },
    data: {
      ordersPath: 'horse://gene',
      entrepreneursPath: 'horse://gene',
      catalogPath: '/data/exhibition-catalog.json',
    },
  },
  training: {
    id: 'training',
    title: '太阳花马繁育厅',
    subtitle: '种公马吉祥如意 · 选配',
    demandLabel: { title: '种公马', hint: '父本', accent: '#dcf09d' },
    supplyLabel: { title: '母马', hint: '母本', accent: '#e9e7d9' },
    demandPanel: { label: '种公马档案', expandOpen: '展开档案', expandClose: '收起档案' },
    supplyPanel: { label: '母马档案', expandOpen: '展开档案', expandClose: '收起档案' },
    matchPanel: { label: '选配对照', subtitle: '太阳花马 · 已录入资料 · 不作遗传预测' },
    colors: {
      demandNode: ['#8b9a62', '#dcf09d', '#6d7c4e', '#c5caba', '#7f8f58', '#a3b07a', '#576343'],
      supplyNode: ['#e9e7d9', '#8a9668', '#c5caba', '#dcf09d', '#6f7d52', '#b7c48a', '#9aaa72', '#d5d8c4'],
      demandAmbient: ['#6d7c4e', '#8b9a62', '#dcf09d', '#576343', '#a3b07a'],
      supplyAmbient: ['#8a9668', '#e9e7d9', '#6f7d52', '#c5caba', '#dcf09d', '#9aaa72'],
      demandGlow: '#dcf09d',
      supplyGlow: '#e9e7d9',
    },
    data: {
      ordersPath: 'horse://breed',
      entrepreneursPath: 'horse://breed',
      catalogPath: '/data/exhibition-catalog.json',
    },
  },
}

export function getHallSystem(id: HallSystemId): HallSystemDefinition {
  return HALL_SYSTEMS[id]
}

export function getNextHallSystemId(id: HallSystemId): HallSystemId {
  return id === 'opc' ? 'training' : 'opc'
}

export function resolveDemandNodeColor(
  system: HallSystemDefinition,
  catalog: ExhibitionCatalog | null,
  order: Order,
  index: number,
): string {
  void catalog
  void order
  return system.colors.demandNode[index % system.colors.demandNode.length]!
}

export function resolveSupplyNodeColor(system: HallSystemDefinition, index: number): string {
  return system.colors.supplyNode[index % system.colors.supplyNode.length]!
}

/** 繁育厅：左侧节点旁小字 — 种公马名 */
export function getTraineeNodeLabel(order: Order): string {
  return order.traineeName ?? makeTraineeNameForOrder(order.id)
}

/** 培训系统：右侧节点旁小字 — 实践项目名称 */
export function getProjectNodeLabel(
  entrepreneur: Entrepreneur,
  _catalog: ExhibitionCatalog | null,
): string {
  return entrepreneur.name
}
