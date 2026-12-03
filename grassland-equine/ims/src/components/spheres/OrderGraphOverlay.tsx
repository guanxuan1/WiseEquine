import type { Order } from '@/types'
import type { BipartiteNode } from '@/utils/bipartiteNeuralLayout'
import clsx from 'clsx'

interface OrderGraphOverlayProps {
  orders: Order[]
  orderNodes: Map<string, Pick<BipartiteNode, 'baseX' | 'baseY' | 'color'>>
  selectedOrderId: string | null
  activeOrderIds: Set<string>
  hasFocus: boolean
  onSelectOrder: (order: Order | null) => void
}

export function OrderGraphOverlay({
  orders,
  orderNodes,
  selectedOrderId,
  activeOrderIds,
  hasFocus,
  onSelectOrder,
}: OrderGraphOverlayProps) {
  return (
    <>
      {orders.map((order) => {
        const node = orderNodes.get(order.id)
        if (!node) return null
        const isSelected = selectedOrderId === order.id
        const isActive = !hasFocus || activeOrderIds.has(order.id)
        const isDimmed = hasFocus && !isActive
        const showLabel = isSelected || (hasFocus && isActive)

        if (!showLabel) return null

        return (
          <button
            key={order.id}
            type="button"
            title={`${order.title} · ¥${order.budget.toLocaleString()}`}
            onClick={(e) => {
              e.stopPropagation()
              onSelectOrder(isSelected ? null : order)
            }}
            className={clsx(
              'absolute z-20 max-w-[130px] -translate-x-1/2 truncate rounded-full border px-2.5 py-1 text-[10px] font-bold backdrop-blur-md transition-all',
              isSelected && 'scale-110 border-white bg-white/20 text-white shadow-lg shadow-red-500/40 ring-2 ring-white/50',
              !isSelected && isActive && 'border-red-400/60 bg-red-950/70 text-red-200 hover:scale-105 hover:bg-red-900/80',
              isDimmed && 'border-white/10 bg-black/40 text-white/30 opacity-40 hover:opacity-70',
              order.urgent && !isDimmed && 'pulse-ring',
            )}
            style={{ left: node.baseX, top: node.baseY + 22 }}
          >
            {order.urgent && '⚡'}
            {order.title.length > 10 ? `${order.title.slice(0, 10)}…` : order.title}
          </button>
        )
      })}
    </>
  )
}

interface EntrepreneurGraphOverlayProps {
  entrepreneurs: { id: string; name: string; rating: number }[]
  entNodes: Map<string, Pick<BipartiteNode, 'baseX' | 'baseY' | 'color'>>
  activeEntrepreneurIds: Set<string>
  hasFocus: boolean
}

export function EntrepreneurGraphOverlay({
  entrepreneurs,
  entNodes,
  activeEntrepreneurIds,
  hasFocus,
}: EntrepreneurGraphOverlayProps) {
  if (!hasFocus) return null

  return (
    <>
      {entrepreneurs.map((ent) => {
        const node = entNodes.get(ent.id)
        if (!node || !activeEntrepreneurIds.has(ent.id)) return null

        return (
          <div
            key={ent.id}
            className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-full border border-green-400/70 bg-green-950/80 px-2 py-0.5 text-[9px] font-bold text-green-200 shadow-lg shadow-green-500/30 backdrop-blur-md"
            style={{ left: node.baseX, top: node.baseY + 20 }}
          >
            {ent.name} · {ent.rating}★
          </div>
        )
      })}
    </>
  )
}
