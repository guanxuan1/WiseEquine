import { birthYear, sexLabel, verificationLabel } from './labels'
import type { Horse, Verification } from './types'

export type PedigreeLine = 'all' | 'sire' | 'dam' | 'offspring'

export interface PedigreeNode {
  key: string
  horseId: string | null
  name: string
  code: string
  sex: string
  year: string
  role: string
  verification: Verification
  repeat: boolean
  center: boolean
  canExpand: boolean
  x: number
  y: number
}

export interface PedigreeEdge {
  id: string
  from: string
  to: string
  kind: 'sire' | 'dam' | 'offspring'
  verification: Verification
  label: string
}

export interface PedigreeFigure {
  nodes: PedigreeNode[]
  edges: PedigreeEdge[]
  width: number
  height: number
}

interface Slot {
  key: string
  horseId: string | null
  role: string
  verification: Verification
  depth: number
  canExpand: boolean
  span: number
  parents: Slot[]
}

const width = 176
const height = 98
const gapX = 28
const gapY = 52

export function buildPedigree(
  horses: Horse[],
  horseId: string,
  generations: number,
  line: PedigreeLine,
  expanded: readonly string[],
  status: Verification | 'all',
): PedigreeFigure {
  const center = horses.find(horse => horse.horse_id === horseId)
  if (!center) return { nodes: [], edges: [], width: 0, height: 0 }
  if (line === 'offspring') return offspringFigure(horses, center, generations, status)
  const root = ancestorSlot(horses, center.horse_id, 0, '当前马匹', 'verified', generations, line, expanded, status, new Set(), 'root')
  const nodes: PedigreeNode[] = []
  const edges: PedigreeEdge[] = []
  const seen = new Set<string>()
  const maxDepth = deepest(root)
  place(root, horses, 0, maxDepth, nodes, edges, seen)
  return {
    nodes,
    edges,
    width: spanWidth(root.span),
    height: (maxDepth + 1) * height + maxDepth * gapY,
  }
}

function ancestorSlot(
  horses: Horse[],
  horseId: string | null,
  depth: number,
  role: string,
  verification: Verification,
  generations: number,
  line: PedigreeLine,
  expanded: readonly string[],
  status: Verification | 'all',
  path: Set<string>,
  branch: string,
): Slot {
  const horse = horseId ? horses.find(item => item.horse_id === horseId) : undefined
  const repeated = Boolean(horseId && path.has(horseId))
  const limit = generations + (horse && expanded.includes(horse.horse_id) ? 1 : 0)
  const parents: Slot[] = []
  if (horse && !repeated && depth < limit && (status === 'all' || verification === status || depth === 0)) {
    const next = new Set(path)
    next.add(horse.horse_id)
    if (line !== 'dam') parents.push(parentSlot(horses, horse, 'sire', depth + 1, generations, line, expanded, status, next, `${branch}/s`))
    if (line !== 'sire') parents.push(parentSlot(horses, horse, 'dam', depth + 1, generations, line, expanded, status, next, `${branch}/d`))
  }
  return {
    key: branch,
    horseId,
    role,
    verification: horse ? verification : 'missing',
    depth,
    canExpand: Boolean(horse && !repeated && depth === generations && !expanded.includes(horse.horse_id)),
    span: Math.max(1, parents.reduce((sum, parent) => sum + parent.span, 0)),
    parents,
  }
}

function parentSlot(
  horses: Horse[],
  child: Horse,
  side: 'sire' | 'dam',
  depth: number,
  generations: number,
  line: PedigreeLine,
  expanded: readonly string[],
  status: Verification | 'all',
  path: Set<string>,
  branch: string,
): Slot {
  const horseId = side === 'sire' ? child.sire_horse_id : child.dam_horse_id
  const verification = side === 'sire' ? child.sire_verification : child.dam_verification
  if (status !== 'all' && verification !== status) {
    return { key: `hidden-${branch}`, horseId: null, role: side === 'sire' ? '父系' : '母系', verification, depth, canExpand: false, span: 0, parents: [] }
  }
  return ancestorSlot(horses, horseId, depth, side === 'sire' ? '父系' : '母系', verification, generations, line, expanded, status, path, branch)
}

function place(
  slot: Slot,
  horses: Horse[],
  left: number,
  maxDepth: number,
  nodes: PedigreeNode[],
  edges: PedigreeEdge[],
  seen: Set<string>,
) {
  let cursor = left
  for (const parent of slot.parents) {
    if (parent.span === 0) continue
    place(parent, horses, cursor, maxDepth, nodes, edges, seen)
    if (!parent.key.startsWith('hidden-')) {
      edges.push({
        id: `${slot.key}->${parent.key}`,
        from: slot.key,
        to: parent.key,
        kind: parent.role === '父系' ? 'sire' : 'dam',
        verification: parent.verification,
        label: parent.role,
      })
    }
    cursor += spanWidth(parent.span) + gapX
  }
  if (slot.key.startsWith('hidden-')) return
  const horse = slot.horseId ? horses.find(item => item.horse_id === slot.horseId) : undefined
  const repeat = Boolean(slot.horseId && seen.has(slot.horseId))
  if (slot.horseId) seen.add(slot.horseId)
  nodes.push({
    key: slot.key,
    horseId: slot.horseId,
    name: horse?.name ?? '资料待补充',
    code: horse?.horse_id ?? '无编号',
    sex: horse ? sexLabel[horse.sex] : '未知',
    year: birthYear(horse?.birth_date ?? null),
    role: slot.role,
    verification: slot.verification,
    repeat,
    center: slot.depth === 0,
    canExpand: slot.canExpand,
    x: left + (spanWidth(slot.span) - width) / 2,
    y: (maxDepth - slot.depth) * (height + gapY),
  })
}

function offspringFigure(horses: Horse[], center: Horse, generations: number, status: Verification | 'all'): PedigreeFigure {
  const children = horses.filter(horse => horse.sire_horse_id === center.horse_id || horse.dam_horse_id === center.horse_id)
    .filter(horse => status === 'all' || linkStatus(horse, center.horse_id) === status)
  const nodes: PedigreeNode[] = [nodeFrom(center, 'center', 0, 0, '当前马匹', 'verified', true, false)]
  const edges: PedigreeEdge[] = []
  children.forEach((child, index) => {
    const childNode = nodeFrom(child, child.horse_id, index * (width + gapX), height + gapY, '后代', linkStatus(child, center.horse_id), false, false)
    nodes.push(childNode)
    edges.push({ id: `off-${child.horse_id}`, from: 'center', to: child.horse_id, kind: 'offspring', verification: childNode.verification, label: '后代' })
    if (generations < 3) return
    const grandchildren = horses.filter(horse => horse.sire_horse_id === child.horse_id || horse.dam_horse_id === child.horse_id)
    grandchildren.forEach((grand, grandIndex) => {
      const key = `${child.horse_id}-${grand.horse_id}`
      nodes.push(nodeFrom(grand, key, index * (width + gapX) + grandIndex * 24, (height + gapY) * 2, '后代', linkStatus(grand, child.horse_id), false, false))
      edges.push({ id: `off-${key}`, from: child.horse_id, to: key, kind: 'offspring', verification: linkStatus(grand, child.horse_id), label: '后代' })
    })
  })
  const usedWidth = Math.max(width, children.length * (width + gapX) - gapX)
  return { nodes, edges, width: usedWidth, height: generations >= 3 ? (height + gapY) * 2 + height : (height + gapY) + height }
}

function linkStatus(horse: Horse, parentId: string): Verification {
  if (horse.sire_horse_id === parentId) return horse.sire_verification
  if (horse.dam_horse_id === parentId) return horse.dam_verification
  return 'missing'
}

function nodeFrom(horse: Horse, key: string, x: number, y: number, role: string, verification: Verification, center: boolean, canExpand: boolean): PedigreeNode {
  return {
    key,
    horseId: horse.horse_id,
    name: horse.name,
    code: horse.horse_id,
    sex: sexLabel[horse.sex],
    year: birthYear(horse.birth_date),
    role,
    verification,
    repeat: false,
    center,
    canExpand,
    x,
    y,
  }
}

function deepest(slot: Slot): number {
  return slot.parents.reduce((max, parent) => Math.max(max, deepest(parent)), slot.depth)
}

function spanWidth(span: number) {
  return span * width + Math.max(0, span - 1) * gapX
}

export function edgeLabel(verification: Verification) {
  return verificationLabel[verification]
}

export const pedigreeNodeSize = { width, height }
