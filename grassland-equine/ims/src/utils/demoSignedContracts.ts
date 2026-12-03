import type { Order, Entrepreneur, SignedContract } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'
import { getStrongestRelation } from '@/utils/graphRelations'

/** 演示用已签订订单（与 fulfillment.json 对齐） */
const PREFERRED_PAIRS: { orderId: string; entrepreneurId: string }[] = [
  { orderId: 'ord-001', entrepreneurId: 'ent-001' },
  { orderId: 'ord-002', entrepreneurId: 'ent-002' },
  { orderId: 'ord-003', entrepreneurId: 'ent-003' },
  { orderId: 'ord-004', entrepreneurId: 'ent-004' },
  { orderId: 'ord-007', entrepreneurId: 'ent-002' },
  { orderId: 'ord-009', entrepreneurId: 'ent-006' },
  { orderId: 'ord-005', entrepreneurId: 'ent-005' },
  { orderId: 'ord-008', entrepreneurId: 'ent-004' },
]

export function buildDemoSignedContracts(
  orders: Order[],
  entrepreneurs: Entrepreneur[],
  relations: RelationLink[],
  targetCount = 6,
): SignedContract[] {
  const orderMap = new Map(orders.map((o) => [o.id, o]))
  const entMap = new Map(entrepreneurs.map((e) => [e.id, e]))
  const relationKeys = new Set(relations.map((r) => `${r.orderId}-${r.entrepreneurId}`))

  const picked: SignedContract[] = []
  const usedOrders = new Set<string>()
  const usedEnts = new Set<string>()

  const pushPair = (orderId: string, entrepreneurId: string, index: number) => {
    if (picked.length >= targetCount) return
    if (usedOrders.has(orderId) || usedEnts.has(entrepreneurId)) return
    if (!relationKeys.has(`${orderId}-${entrepreneurId}`)) return
    const order = orderMap.get(orderId)
    const ent = entMap.get(entrepreneurId)
    if (!order || !ent) return
    usedOrders.add(orderId)
    usedEnts.add(entrepreneurId)
    picked.push({
      id: `signed-demo-${index}`,
      orderId,
      entrepreneurId,
      orderTitle: order.title,
      demandParty: order.publishUnit,
      supplyParty: ent.name,
      signedAt: new Date(Date.now() - (targetCount - index) * 86400000).toISOString(),
      nebulaSlot: 0,
    })
  }

  let idx = 0
  for (const pair of PREFERRED_PAIRS) {
    pushPair(pair.orderId, pair.entrepreneurId, idx++)
  }

  if (picked.length < targetCount) {
    const sorted = [...relations].sort((a, b) => b.intent - a.intent)
    for (const link of sorted) {
      if (picked.length >= targetCount) break
      pushPair(link.orderId, link.entrepreneurId, idx++)
    }
  }

  return picked.map((c) => ({ ...c, nebulaSlot: 0.5 }))
}

export function pickNextMergeRelation(
  relations: RelationLink[],
  signedContracts: SignedContract[],
  hiddenOrderIds: string[],
  hiddenEntIds: string[],
): RelationLink | null {
  const signedKeys = new Set(signedContracts.map((c) => `${c.orderId}-${c.entrepreneurId}`))
  const pool = relations.filter(
    (r) =>
      !signedKeys.has(`${r.orderId}-${r.entrepreneurId}`) &&
      !hiddenOrderIds.includes(r.orderId) &&
      !hiddenEntIds.includes(r.entrepreneurId),
  )
  if (pool.length === 0) return null
  return getStrongestRelation(pool) ?? pool[Math.floor(Math.random() * pool.length)]
}
