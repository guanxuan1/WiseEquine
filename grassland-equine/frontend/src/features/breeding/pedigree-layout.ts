import type { Horse, Verification } from './types'

export const radialDepths = [2, 3, 5] as const
export type RadialDepth = (typeof radialDepths)[number]

const canvasWidth = 1280
const canvasHeight = 780
const originX = 640
const originY = 700
const maxRadius = 520
const angleStart = Math.PI * 0.97
const angleEnd = Math.PI * 0.03

export interface RadialNode {
  key: string
  horseId: string | null
  name: string
  generation: number
  index: number
  branch: 'self' | 'sire' | 'dam'
  link: 'self' | 'sire' | 'dam'
  verification: Verification
  path: readonly ('sire' | 'dam')[]
  pathLabel: string
  x: number
  y: number
  angle: number
  radius: number
  repeated: boolean
  childKey: string | null
  sireKey: string | null
  damKey: string | null
}

export interface RadialEdge {
  id: string
  from: string
  to: string
  link: 'sire' | 'dam'
  verification: Verification
  d: string
}

export interface RadialRing {
  generation: number
  filled: number
  total: number
  radius: number
}

export interface RadialPedigree {
  nodes: RadialNode[]
  edges: RadialEdge[]
  rings: RadialRing[]
  width: number
  height: number
  cx: number
  cy: number
}

interface LinkDraft {
  from: string
  to: string
  link: 'sire' | 'dam'
  verification: Verification
}

export function normalizeDepth(value: number): RadialDepth {
  if (value === 2 || value === 3 || value === 5) return value
  if (value === 4) return 5
  if (!value) return 5
  return 2
}

export function buildRadialPedigree(horses: readonly Horse[], horseId: string, depth: RadialDepth): RadialPedigree {
  const center = horses.find(horse => horse.horse_id === horseId)
  const blank = { nodes: [], edges: [], rings: [], width: canvasWidth, height: canvasHeight, cx: originX, cy: originY }
  if (!center) return blank

  const nodes: RadialNode[] = []
  const links: LinkDraft[] = []

  function visit(
    id: string | null,
    generation: number,
    index: number,
    path: ('sire' | 'dam')[],
    link: RadialNode['link'],
    verification: Verification,
    ancestorIds: readonly string[],
    childKey: string | null,
  ): string {
    const key = path.length ? path.join('/') : 'self'
    const slots = 2 ** (generation - 1)
    const span = (angleStart - angleEnd) / slots
    const angle = generation === 1 ? Math.PI / 2 : angleStart - (index + 0.5) * span
    const radius = ringRadius(generation, depth)
    const horse = id ? horses.find(item => item.horse_id === id) : undefined
    const loop = Boolean(horse && ancestorIds.includes(horse.horse_id))
    const node: RadialNode = {
      key,
      horseId: horse?.horse_id ?? null,
      name: horse?.name ?? (id ? id : '未录入'),
      generation,
      index,
      branch: path[0] ?? 'self',
      link,
      verification: horse ? verification : 'missing',
      path,
      pathLabel: kinLabel(path),
      x: originX + radius * Math.cos(angle),
      y: originY - radius * Math.sin(angle),
      angle,
      radius,
      repeated: loop,
      childKey,
      sireKey: null,
      damKey: null,
    }
    nodes.push(node)

    if (generation >= depth) return key
    if (!horse || loop) {
      attach(node, null, null, 'missing', 'missing', path, ancestorIds)
      return key
    }
    attach(node, horse.sire_horse_id, horse.dam_horse_id, horse.sire_verification, horse.dam_verification, path, [...ancestorIds, horse.horse_id])
    return key
  }

  function attach(
    node: RadialNode,
    sireId: string | null,
    damId: string | null,
    sireStatus: Verification,
    damStatus: Verification,
    path: ('sire' | 'dam')[],
    ancestorIds: readonly string[],
  ) {
    const generation = node.generation + 1
    node.sireKey = visit(sireId, generation, node.index * 2, [...path, 'sire'], 'sire', sireId ? sireStatus : 'missing', ancestorIds, node.key)
    node.damKey = visit(damId, generation, node.index * 2 + 1, [...path, 'dam'], 'dam', damId ? damStatus : 'missing', ancestorIds, node.key)
    links.push({ from: node.key, to: node.sireKey, link: 'sire', verification: sireId ? sireStatus : 'missing' })
    links.push({ from: node.key, to: node.damKey, link: 'dam', verification: damId ? damStatus : 'missing' })
  }

  visit(center.horse_id, 1, 0, [], 'self', 'verified', [], null)

  const copies = new Map<string, number>()
  for (const node of nodes) {
    if (node.generation > 1 && node.horseId) copies.set(node.horseId, (copies.get(node.horseId) ?? 0) + 1)
  }
  for (const node of nodes) {
    if (node.generation > 1 && node.horseId && (copies.get(node.horseId) ?? 0) > 1) node.repeated = true
  }

  const byKey = new Map(nodes.map(node => [node.key, node]))
  const edges = links.map(link => {
    const from = byKey.get(link.from)!
    const to = byKey.get(link.to)!
    return { ...link, id: `${link.from}->${link.to}`, d: curve(from, to) }
  })
  const rings = Array.from({ length: depth }, (_, index) => {
    const generation = index + 1
    const at = nodes.filter(node => node.generation === generation)
    return {
      generation,
      filled: at.filter(node => node.horseId).length,
      total: 2 ** (generation - 1),
      radius: ringRadius(generation, depth),
    }
  })

  return { nodes, edges, rings, width: canvasWidth, height: canvasHeight, cx: originX, cy: originY }
}

export function radialMove(figure: RadialPedigree, key: string, direction: 'in' | 'out' | 'prev' | 'next'): string {
  const node = figure.nodes.find(item => item.key === key)
  if (!node) return 'self'
  if (direction === 'in') return node.childKey ?? key
  if (direction === 'out') return node.sireKey ?? node.damKey ?? key
  const peers = figure.nodes.filter(item => item.generation === node.generation).sort((a, b) => a.index - b.index)
  const at = peers.findIndex(item => item.key === key)
  const step = direction === 'next' ? 1 : -1
  return peers[at + step]?.key ?? key
}

function kinLabel(path: readonly ('sire' | 'dam')[]) {
  const named: Record<string, string> = {
    '': '本马',
    sire: '父亲',
    dam: '母亲',
    'sire/sire': '祖父',
    'sire/dam': '祖母',
    'dam/sire': '外祖父',
    'dam/dam': '外祖母',
  }
  const key = path.join('/')
  if (named[key]) return named[key]
  if (path.length === 3) return path[0] === 'sire' ? '曾祖父母' : '外曾祖父母'
  return '高祖父母'
}

function ringRadius(generation: number, depth: number) {
  if (generation <= 1) return 0
  if (depth <= 2) return maxRadius
  const inner = maxRadius * 0.3
  return inner + ((generation - 2) / (depth - 2)) * (maxRadius - inner)
}

function curve(from: RadialNode, to: RadialNode) {
  const mid = (from.radius + to.radius) / 2
  const c1x = originX + mid * Math.cos(from.angle)
  const c1y = originY - mid * Math.sin(from.angle)
  const c2x = originX + mid * Math.cos(to.angle)
  const c2y = originY - mid * Math.sin(to.angle)
  return `M ${n(from.x)} ${n(from.y)} C ${n(c1x)} ${n(c1y)}, ${n(c2x)} ${n(c2y)}, ${n(to.x)} ${n(to.y)}`
}

function n(value: number) {
  return Math.round(value * 10) / 10
}
