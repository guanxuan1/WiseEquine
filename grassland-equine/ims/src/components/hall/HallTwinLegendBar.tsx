import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import {
  ORDER_LEGEND_SEGMENTS,
  countOrdersByLegendCategory,
  countOrdersByTwinType,
  pickRepresentativeOrderForCategory,
} from '@/utils/demandTwinResolver'
import type { OrderLegendCategory, TwinTypeFilter } from '@/types/exhibition'

export function HallTwinLegendBar() {
  const orders = useAppStore((s) => s.orders)
  const entrepreneurs = useAppStore((s) => s.entrepreneurs)
  const tempHiddenOrderIds = useAppStore((s) => s.tempHiddenOrderIds)
  const exhibitionCatalog = useAppStore((s) => s.exhibitionCatalog)
  const twinTypeFilter = useAppStore((s) => s.twinTypeFilter)
  const legendCategoryFilter = useAppStore((s) => s.legendCategoryFilter)
  const searchQuery = useAppStore((s) => s.searchQuery)
  const stageMode = useAppStore((s) => s.stageMode)
  const setTwinTypeFilter = useAppStore((s) => s.setTwinTypeFilter)
  const applyLegendCategory = useAppStore((s) => s.applyLegendCategory)
  const setSelectedOrderId = useAppStore((s) => s.setSelectedOrderId)
  const setSearchQuery = useAppStore((s) => s.setSearchQuery)

  const visibleOrders = useMemo(
    () => orders.filter((o) => !tempHiddenOrderIds.includes(o.id)),
    [orders, tempHiddenOrderIds],
  )

  const legendCounts = useMemo(
    () => countOrdersByLegendCategory(visibleOrders, exhibitionCatalog),
    [visibleOrders, exhibitionCatalog],
  )

  const twinCounts = useMemo(
    () => countOrdersByTwinType(visibleOrders, exhibitionCatalog),
    [visibleOrders, exhibitionCatalog],
  )

  const handleTwinFilter = (filter: TwinTypeFilter) => {
    const next = twinTypeFilter === filter && filter !== 'all' ? 'all' : filter
    setTwinTypeFilter(next)
    if (next === 'all') {
      setSelectedOrderId(null)
    }
  }

  const handleSegmentClick = (category: OrderLegendCategory) => {
    const togglingOff = legendCategoryFilter === category

    if (togglingOff) {
      applyLegendCategory('all')
      setSelectedOrderId(null)
      return
    }

    applyLegendCategory(category)

    const representative = pickRepresentativeOrderForCategory(
      visibleOrders,
      exhibitionCatalog,
      category,
    )
    if (representative) {
      setSelectedOrderId(representative.id)
    }
  }

  const coarseFilterActive = legendCategoryFilter === 'all'

  return (
    <div
      className={`pointer-events-auto absolute inset-x-0 bottom-0 z-50 border-t border-white/[0.08] bg-black/88 backdrop-blur-md transition-transform duration-500 ${
        stageMode === 'supply' || stageMode === 'case' ? 'translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-[10px] tracking-[0.18em] text-white/35 sm:inline">
            订单孪生色谱
          </span>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all' as const, label: '全部', count: twinCounts.all },
                { id: '3d' as const, label: '3D', count: twinCounts['3d'] },
                { id: 'photo' as const, label: '实景', count: twinCounts.photo },
              ] as const
            ).map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleTwinFilter(id)}
                className={`rounded-md px-2 py-1 text-[10px] tracking-wide transition-colors ${
                  coarseFilterActive && twinTypeFilter === id
                    ? 'bg-white/15 text-white/90'
                    : 'text-white/45 hover:bg-white/[0.06] hover:text-white/70'
                }`}
              >
                {label}
                <span className="ml-1 opacity-60">{count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-stretch overflow-hidden rounded-md border border-white/[0.06]">
          {ORDER_LEGEND_SEGMENTS.map((seg) => {
            const active = legendCategoryFilter === seg.id
            const count =
              seg.id === 'supply'
                ? entrepreneurs.length
                : legendCounts[seg.id as keyof typeof legendCounts]
            return (
              <button
                key={seg.id}
                type="button"
                title={
                  seg.id === 'supply'
                    ? '右侧绿色粒子为 OPC 供给方'
                    : `${seg.label} · ${count} 单 · 点击查看代表项目`
                }
                onClick={() => seg.id !== 'supply' && handleSegmentClick(seg.id)}
                disabled={seg.id === 'supply'}
                className={`group relative flex min-w-0 flex-1 flex-col justify-end border-r border-black/30 px-1.5 py-1.5 text-left last:border-r-0 sm:px-2 ${
                  seg.id === 'supply' ? 'cursor-default' : 'cursor-pointer hover:brightness-110'
                } ${active ? 'ring-1 ring-inset ring-white/40 brightness-110' : ''}`}
                style={{ backgroundColor: `${seg.color}22` }}
              >
                <div className="mb-1 h-1.5 w-full rounded-sm" style={{ backgroundColor: seg.color }} />
                <span className="truncate text-[9px] leading-tight text-white/75 sm:text-[10px]">
                  {seg.label}
                </span>
                {seg.id !== 'supply' && (
                  <span className="text-[8px] text-white/35">{count}</span>
                )}
              </button>
            )
          })}
        </div>

        <div className="relative w-full shrink-0 sm:w-[220px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索订单…"
            className="w-full rounded-md border border-white/10 bg-black/40 py-1.5 pl-3 pr-8 text-[12px] text-white/85 placeholder:text-white/30 outline-none focus:border-[#d4a74d]/40"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="清除搜索"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
