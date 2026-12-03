import { useMemo } from 'react'
import clsx from 'clsx'
import type { Order, Entrepreneur, OrderTag } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'
import { Tag } from '@/components/common/Tag'

interface OrderFilterPanelProps {
  orders: Order[]
  entrepreneurs: Entrepreneur[]
  selectedOrderId: string | null
  activeTags: OrderTag[]
  relations: RelationLink[]
  onSelectOrder: (order: Order | null) => void
  onClear: () => void
}

export function OrderFilterPanel({
  orders,
  entrepreneurs,
  selectedOrderId,
  activeTags,
  relations,
  onSelectOrder,
  onClear,
}: OrderFilterPanelProps) {
  const selectedOrder = orders.find((o) => o.id === selectedOrderId)
  const matchedEnts = useMemo(() => {
    if (!selectedOrderId) return []
    const ids = relations.filter((l) => l.orderId === selectedOrderId).map((l) => l.entrepreneurId)
    return entrepreneurs.filter((e) => ids.includes(e.id))
  }, [selectedOrderId, relations, entrepreneurs])

  const tagFilteredCount =
    activeTags.length > 0
      ? orders.filter((o) => o.tags.some((t) => activeTags.includes(t))).length
      : orders.length

  return (
    <div className="absolute bottom-4 left-4 z-30 flex max-h-[55%] w-56 flex-col gap-2 rounded-xl border border-white/10 bg-black/75 p-3 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-union">订单筛选</p>
        {(selectedOrderId || activeTags.length > 0) && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] text-text-muted hover:text-white"
          >
            清除
          </button>
        )}
      </div>

      <p className="text-[10px] text-text-muted">
        共 {orders.length} 单 · 匹配关系 {relations.length} 条
        {activeTags.length > 0 && ` · 标签命中 ${tagFilteredCount}`}
      </p>

      <div className="min-h-0 flex-1 space-y-1 overflow-auto scrollbar-thin">
        {orders.map((order) => {
          const orderLinks = relations.filter((l) => l.orderId === order.id)
          const matchCount = orderLinks.length
          const maxIntent = orderLinks.reduce((m, l) => Math.max(m, l.intent), 0)
          const maxLineWidth = orderLinks.reduce((m, l) => Math.max(m, l.lineWidth), 0)
          const isSelected = selectedOrderId === order.id
          const tagHit = activeTags.length === 0 || order.tags.some((t) => activeTags.includes(t))

          return (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelectOrder(isSelected ? null : order)}
              className={clsx(
                'w-full rounded-lg border px-2 py-1.5 text-left transition-all',
                isSelected
                  ? 'border-union/60 bg-union/15 ring-1 ring-union/40'
                  : tagHit
                    ? 'border-white/10 bg-white/5 hover:border-red-500/40 hover:bg-red-950/30'
                    : 'border-white/5 bg-transparent opacity-40 hover:opacity-70',
              )}
            >
              <p className="truncate text-xs font-bold text-white">{order.title}</p>
              <div className="mt-0.5 flex items-center justify-between text-[10px]">
                <span className="text-red-300">¥{(order.budget / 10000).toFixed(1)}万</span>
                <span className="text-green-400">{matchCount} 人接洽</span>
              </div>
              {matchCount > 0 && (
                <div className="mt-0.5 flex items-center gap-2 text-[9px] text-text-muted">
                  <span>意向 {maxIntent.toFixed(1)}</span>
                  <span className="flex items-center gap-1">
                    线宽
                    <span
                      className="inline-block rounded-full bg-gradient-to-r from-red-400 via-union to-green-400"
                      style={{ width: `${maxLineWidth * 4}px`, height: '3px' }}
                    />
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {selectedOrder && matchedEnts.length > 0 && (
        <div className="border-t border-white/10 pt-2">
          <p className="mb-1 text-[10px] font-bold text-green-300">匹配创业者</p>
          {matchedEnts.map((ent) => {
            const link = relations.find(
              (l) => l.orderId === selectedOrderId && l.entrepreneurId === ent.id,
            )
            return (
              <div key={ent.id} className="mb-1 rounded bg-green-950/40 px-2 py-1 text-[10px]">
                <span className="font-bold text-green-200">{ent.name}</span>
                <span className="text-text-muted"> · {ent.rating}★</span>
                {link && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-1">
                    <span className="text-union">意向{link.intent.toFixed(1)}</span>
                    {link.sharedSkills.map((s) => (
                      <Tag key={s} variant="supply">{s}</Tag>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
