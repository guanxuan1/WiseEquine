import { sparePhoto } from './catalog'
import type { Horse, Verification } from './types'

const sphere = 250

export interface KinBody {
  id: string
  name: string
  kind: 'hub' | 'kin' | 'mote' | 'dust'
  x: number
  y: number
  z: number
  r: number
  phase: number
  hubId: string
}

export interface KinEdge {
  id: string
  from: string
  to: string
  kind: 'parent' | 'burst' | 'mote'
  link: 'sire' | 'dam' | 'burst'
  verification: Verification | 'none'
}

export interface KinshipGraph {
  bodies: KinBody[]
  edges: KinEdge[]
  horses: KinBody[]
}

function hash(seed: string) {
  let n = 2166136261
  for (const char of seed) n = Math.imul(n ^ char.charCodeAt(0), 16777619)
  return n >>> 0
}

function unit(seed: string) {
  return (hash(seed) % 10000) / 10000
}

function cross(a: Vec, b: Vec): Vec {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }
}

function norm(v: Vec): Vec {
  const length = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / length, y: v.y / length, z: v.z / length }
}

interface Vec { x: number, y: number, z: number }

export function buildKinshipGraph(horses: readonly Horse[]): KinshipGraph {
  const blank: KinshipGraph = { bodies: [], edges: [], horses: [] }
  if (!horses.length) return blank

  const byId = new Map(horses.map(horse => [horse.horse_id, horse]))
  const children = new Map<string, Horse[]>()
  for (const horse of horses) {
    if (Number(horse.horse_id.slice(4)) > 50) continue
    for (const parentId of [horse.sire_horse_id, horse.dam_horse_id]) {
      if (!parentId || !byId.has(parentId)) continue
      const list = children.get(parentId) ?? []
      list.push(horse)
      children.set(parentId, list)
    }
  }
  const offspringOf = (id: string) => children.get(id)?.length ?? 0

  let hubs = horses.filter(horse => offspringOf(horse.horse_id) >= 3)
  if (hubs.length < 8) {
    const extra = horses.filter(horse => offspringOf(horse.horse_id) >= 1 && !hubs.includes(horse))
    hubs = [...hubs, ...extra].slice(0, 16)
  }
  if (!hubs.length) hubs = [...horses]
  const hubIds = new Set(hubs.map(horse => horse.horse_id))

  function rootOf(id: string) {
    const seen = new Set<string>()
    let current = id
    while (!seen.has(current)) {
      seen.add(current)
      const horse = byId.get(current)
      const up = horse?.sire_horse_id
      if (!up || !byId.has(up)) return current
      current = up
    }
    return current
  }

  hubs.sort((a, b) => rootOf(a.horse_id).localeCompare(rootOf(b.horse_id)) || a.horse_id.localeCompare(b.horse_id))

  function clusterOf(id: string): string {
    if (hubIds.has(id)) return id
    const seen = new Set<string>()
    let current = id
    while (!seen.has(current)) {
      seen.add(current)
      if (hubIds.has(current)) return current
      const horse = byId.get(current)
      const up = horse?.sire_horse_id && byId.has(horse.sire_horse_id)
        ? horse.sire_horse_id
        : horse?.dam_horse_id && byId.has(horse.dam_horse_id)
          ? horse.dam_horse_id
          : null
      if (!up) break
      current = up
    }
    return hubs[0]?.horse_id ?? id
  }

  const places = new Map<string, Vec>()
  hubs.forEach((hub, index) => {
    const count = Math.max(hubs.length, 1)
    const y = 1 - (index + 0.5) / count * 2
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = index * Math.PI * (1 + Math.sqrt(5))
    const reach = 0.92 + unit(`${hub.horse_id}:reach`) * 0.12
    places.set(hub.horse_id, {
      x: Math.cos(theta) * ring * sphere * reach,
      y: y * sphere * reach,
      z: Math.sin(theta) * ring * sphere * reach,
    })
  })

  const bodies: KinBody[] = hubs.map(hub => {
    const at = places.get(hub.horse_id) ?? { x: 0, y: 0, z: sphere }
    return {
      id: hub.horse_id,
      name: hub.name,
      kind: 'hub',
      ...at,
      r: 15 + Math.min(offspringOf(hub.horse_id), 6) * 1.5,
      phase: unit(hub.horse_id) * Math.PI * 2,
      hubId: hub.horse_id,
    }
  })

  const members = new Map<string, Horse[]>()
  for (const horse of horses) {
    if (hubIds.has(horse.horse_id)) continue
    const hubId = clusterOf(horse.horse_id)
    const list = members.get(hubId) ?? []
    list.push(horse)
    members.set(hubId, list)
  }

  for (const hub of hubs) {
    const at = places.get(hub.horse_id)
    if (!at) continue
    const radial = norm(at)
    const helper = Math.abs(radial.y) > 0.85 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }
    const tangent = norm(cross(helper, radial))
    const bitangent = cross(radial, tangent)
    const kin = (members.get(hub.horse_id) ?? []).slice().sort((a, b) => a.horse_id.localeCompare(b.horse_id))
    const burst = Math.max(kin.length, 14 + (hash(hub.horse_id) % 8))
    const kinSlots = new Set<number>()
    for (let index = 0; index < kin.length; index += 1) {
      let slot = Math.round((index + 0.5) * burst / kin.length) % burst
      while (kinSlots.has(slot)) slot = (slot + 1) % burst
      kinSlots.add(slot)
    }
    let kinCursor = 0
    for (let index = 0; index < burst; index += 1) {
      const horse = kinSlots.has(index) ? kin[kinCursor++] : undefined
      const spin = (index / burst) * Math.PI * 2 + (unit(`${hub.horse_id}:${index}`) - 0.5) * 0.25
      const dist = horse
        ? 46 + unit(`${horse.horse_id}:dist`) * 88
        : 108 + unit(`${hub.horse_id}:mote:${index}`) * 36
      const bulge = 10 + unit(`${hub.horse_id}:bulge:${index}`) * 16
      const point = {
        x: at.x + tangent.x * Math.cos(spin) * dist + bitangent.x * Math.sin(spin) * dist + radial.x * bulge,
        y: at.y + tangent.y * Math.cos(spin) * dist + bitangent.y * Math.sin(spin) * dist + radial.y * bulge,
        z: at.z + tangent.z * Math.cos(spin) * dist + bitangent.z * Math.sin(spin) * dist + radial.z * bulge,
      }
      if (horse) {
        bodies.push({
          id: horse.horse_id,
          name: horse.name,
          kind: 'kin',
          ...point,
          r: offspringOf(horse.horse_id) > 0 ? 9.5 : 7.6,
          phase: unit(horse.horse_id) * Math.PI * 2,
          hubId: hub.horse_id,
        })
      } else {
        bodies.push({
          id: `${hub.horse_id}:mote:${index}`,
          name: '',
          kind: 'mote',
          ...point,
          r: 1.5 + unit(`${hub.horse_id}:mr:${index}`) * 1.3,
          phase: unit(`${hub.horse_id}:mp:${index}`) * Math.PI * 2,
          hubId: hub.horse_id,
        })
      }
    }
  }

  for (let index = 0; index < 80; index += 1) {
    const theta = unit(`dust:${index}:t`) * Math.PI * 2
    const y = unit(`dust:${index}:y`) * 2 - 1
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const reach = 300 + unit(`dust:${index}:r`) * 90
    bodies.push({
      id: `dust:${index}`,
      name: '',
      kind: 'dust',
      x: Math.cos(theta) * ring * reach,
      y: y * reach,
      z: Math.sin(theta) * ring * reach,
      r: 0.8 + unit(`dust:${index}:s`) * 1.2,
      phase: unit(`dust:${index}:p`) * Math.PI * 2,
      hubId: '',
    })
  }

  const at = new Map(bodies.map(body => [body.id, body]))
  const edges: KinEdge[] = []
  const seen = new Set<string>()

  function pushEdge(from: string, to: string, kind: KinEdge['kind'], link: KinEdge['link'], verification: KinEdge['verification']) {
    if (!at.has(from) || !at.has(to)) return
    const id = `${from}>${to}:${link}`
    if (seen.has(id)) return
    seen.add(id)
    edges.push({ id, from, to, kind, link, verification })
  }

  for (const horse of horses) {
    const node = at.get(horse.horse_id)
    if (!node) continue
    linkParent(horse.sire_horse_id, node, 'sire', horse.sire_verification)
    linkParent(horse.dam_horse_id, node, 'dam', horse.dam_verification)
    if (node.kind === 'kin' && !edges.some(edge => edge.to === node.id && edge.from === node.hubId)) {
      pushEdge(node.hubId, node.id, 'burst', 'burst', 'none')
    }
  }
  for (const body of bodies) {
    if (body.kind === 'mote') pushEdge(body.hubId, body.id, 'mote', 'burst', 'none')
  }

  function linkParent(parentId: string | null, child: KinBody, link: 'sire' | 'dam', verification: Verification) {
    if (!parentId) return
    const parent = at.get(parentId)
    if (!parent || parent.kind === 'mote' || parent.kind === 'dust') return
    const local = parent.hubId === child.hubId
    const bothHubs = parent.kind === 'hub' && child.kind === 'hub'
    if (!local && !bothHubs) return
    pushEdge(parent.id, child.id, 'parent', link, verification)
  }

  return { bodies, edges, horses: bodies.filter(body => body.kind === 'hub' || body.kind === 'kin') }
}

const nameA = ['阿', '巴', '朝', '达', '额', '格', '哈', '呼', '吉', '那', '诺', '青', '萨', '苏', '特', '乌', '锡', '宝', '孟', '敖']
const nameB = ['日', '木', '力', '格', '雅', '仁', '和', '拉', '其', '图', '斯', '云', '花', '娜', '鲁', '登', '顺', '苏', '兰', '勒']
const coats = ['青', '骝', '栗', '黑', '花']

export function extendPedigree(horses: readonly Horse[]): Horse[] {
  if (!horses.length) return []
  const byId = new Map(horses.map(horse => [horse.horse_id, horse]))
  const offspring = new Map<string, number>()
  for (const horse of horses) {
    for (const parentId of [horse.sire_horse_id, horse.dam_horse_id]) {
      if (!parentId || !byId.has(parentId)) continue
      offspring.set(parentId, (offspring.get(parentId) ?? 0) + 1)
    }
  }
  const hubs = horses.filter(horse => (offspring.get(horse.horse_id) ?? 0) >= 3 && Number(horse.horse_id.slice(4)) <= 100)
  const used = new Set(horses.map(horse => horse.name))
  const names = nameA.flatMap(a => nameB.map(b => a + b)).filter(name => !used.has(name))
  const mares = horses.filter(horse => horse.sex === 'mare' && Number(horse.horse_id.slice(4)) <= 100)
  const stallions = horses.filter(horse => horse.sex === 'stallion' && Number(horse.horse_id.slice(4)) <= 100)
  const added: Horse[] = []
  let seq = 51
  let cursor = 0
  for (const hub of hubs) {
    for (let index = 0; index < 8; index += 1) {
      const name = names[cursor++]
      if (!name) return [...horses, ...added]
      while (byId.has(`SHM-${String(seq).padStart(4, '0')}`)) seq += 1
      const horse_id = `SHM-${String(seq).padStart(4, '0')}`
      seq += 1
      const mare = index % 2 === 1
      const mates = hub.sex === 'mare' ? stallions : mares
      const mate = mates[hash(`${hub.horse_id}:${index}`) % mates.length]
      const year = Math.min(2025, (Number(hub.birth_date?.slice(0, 4)) || 2010) + 4 + (index % 4))
      const month = String((index % 9) + 1).padStart(2, '0')
      const horse: Horse = {
        id: horse_id,
        horse_id,
        name,
        sex: mare ? 'mare' : 'stallion',
        birth_date: `${year}-${month}-12`,
        breed_id: 'sunflower',
        coat_color: coats[index % coats.length] ?? '青',
        photo: sparePhoto(horse_id),
        base_id: hub.base_id,
        sire_horse_id: hub.sex === 'mare' ? mate?.horse_id ?? null : hub.horse_id,
        dam_horse_id: hub.sex === 'mare' ? hub.horse_id : mate?.horse_id ?? null,
        sire_verification: 'pending',
        dam_verification: 'pending',
        status: 'active',
        updated_at: '2025-12-01',
        isDemo: true,
      }
      added.push(horse)
      byId.set(horse_id, horse)
    }
  }
  return [...horses, ...added]
}
