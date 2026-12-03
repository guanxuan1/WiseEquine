import type { Order } from '@/types'

export type TraineePeerMode = 'off' | 'similar' | 'complement'

export interface TraineePeerLink {
  fromId: string
  toId: string
  score: number
}

export interface TraineePeerResult {
  peerIds: string[]
  peerLinks: TraineePeerLink[]
}

const SIMILAR_MIN = 0.35
const COMPLEMENT_MAX = 0.28
const DEFAULT_TOP_N = 8

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 0
  const setA = new Set(a)
  const setB = new Set(b)
  let shared = 0
  for (const x of setA) if (setB.has(x)) shared++
  const union = setA.size + setB.size - shared
  return union === 0 ? 0 : shared / union
}

/** 技能 Jaccard + tags 加权相似度，0–1 */
export function traineeSkillSimilarity(a: Order, b: Order): number {
  const skillSim = jaccard(a.skills, b.skills)
  const tagSim = jaccard(a.tags as string[], b.tags as string[])
  return Math.min(1, skillSim * 0.75 + tagSim * 0.25)
}

function rankPeers(
  seed: Order,
  orders: Order[],
  predicate: (score: number, other: Order) => boolean,
  sortDesc: boolean,
  topN: number,
): TraineePeerResult {
  const scored = orders
    .filter((o) => o.id !== seed.id)
    .map((o) => ({ order: o, score: traineeSkillSimilarity(seed, o) }))
    .filter(({ score, order }) => predicate(score, order))
    .sort((a, b) => (sortDesc ? b.score - a.score : a.score - b.score))
    .slice(0, topN)

  const peerIds = scored.map((s) => s.order.id)
  const peerLinks: TraineePeerLink[] = scored.map((s) => ({
    fromId: seed.id,
    toId: s.order.id,
    score: s.score,
  }))
  return { peerIds, peerLinks }
}

/** 技能相似度较高的同类队友 */
export function findSimilarPeers(
  seed: Order,
  orders: Order[],
  topN = DEFAULT_TOP_N,
): TraineePeerResult {
  return rankPeers(seed, orders, (score) => score >= SIMILAR_MIN, true, topN)
}

/**
 * 技能相似度较低的互补队友：
 * 几乎不共享技能，但排除双方都无技能的空洞匹配。
 */
export function findComplementPeers(
  seed: Order,
  orders: Order[],
  topN = DEFAULT_TOP_N,
): TraineePeerResult {
  return rankPeers(
    seed,
    orders,
    (score, other) => {
      if (score > COMPLEMENT_MAX) return false
      if (seed.skills.length === 0 && other.skills.length === 0) return false
      // 至少一方有技能，且共享极少 → 互补
      const shared = seed.skills.filter((s) => other.skills.includes(s)).length
      return shared <= 1
    },
    false,
    topN,
  )
}

export function resolveTraineePeers(
  mode: TraineePeerMode,
  seed: Order | null,
  orders: Order[],
  topN = DEFAULT_TOP_N,
): TraineePeerResult {
  if (!seed || mode === 'off') return { peerIds: [], peerLinks: [] }
  return mode === 'similar'
    ? findSimilarPeers(seed, orders, topN)
    : findComplementPeers(seed, orders, topN)
}
