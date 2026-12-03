import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import type { ServiceMapNode, PortfolioCase } from '@/types/exhibition'
import { resolveServiceMapPosition, spreadServiceMapPositions } from '@/utils/changchunGeoMap'
import { CityWireframeMap } from './CityWireframeMap'
import { MapPinMarker } from './MapPinMarker'
import { useChangchunGeoMap } from './useChangchunGeoMap'
import { useMapPanZoom } from './useMapPanZoom'

interface ServiceMapProps {
  nodes: ServiceMapNode[]
  cases: PortfolioCase[]
  mapUrl?: string
  mapRegion?: string
  activeCaseId: string | null
  onSelectCase: (caseId: string) => void
  compact?: boolean
}

export function ServiceMap({
  nodes,
  cases,
  mapRegion = '魏县 · 服务落点',
  activeCaseId,
  onSelectCase,
  compact = false,
}: ServiceMapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null)
  const activeCase = cases.find((c) => c.id === activeCaseId) ?? cases[0]
  const geoMap = useChangchunGeoMap()
  const panZoom = useMapPanZoom()

  const nodeCaseMap = useMemo(() => {
    const m = new Map<string, PortfolioCase>()
    for (const n of nodes) {
      const c = cases.find((x) => x.id === n.caseId)
      if (c) m.set(n.id, c)
    }
    return m
  }, [nodes, cases])

  const projectedNodes = useMemo(() => {
    const raw = nodes.map((node) => ({
      node,
      pos: resolveServiceMapPosition(node, geoMap?.bounds),
    }))
    const spread = spreadServiceMapPositions(
      raw.map(({ node, pos }) => ({ id: node.id, x: pos.x, y: pos.y })),
      compact ? 5.5 : 6.5,
    )
    return raw.map(({ node, pos }) => ({
      node,
      pos: spread.get(node.id) ?? pos,
    }))
  }, [nodes, geoMap?.bounds, compact])

  const mapInset = compact ? 'inset-0' : 'inset-[4%]'

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-xl bg-[#020408] ${
        compact ? 'border border-[#38bdf8]/12' : 'border border-[#38bdf8]/18'
      }`}
    >
      <div
        className={`absolute overflow-hidden rounded-lg bg-[#030508] ${mapInset} ${
          panZoom.view.scale > 1 || panZoom.view.x !== 0 || panZoom.view.y !== 0
            ? 'cursor-grab active:cursor-grabbing'
            : 'cursor-grab'
        }`}
        onWheel={panZoom.onWheel}
        onPointerDown={panZoom.onPointerDown}
        onPointerMove={panZoom.onPointerMove}
        onPointerUp={panZoom.onPointerUp}
        onPointerCancel={panZoom.onPointerUp}
      >
        <motion.div
          className="relative h-full w-full"
          style={{ transform: panZoom.transform, willChange: 'transform' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <CityWireframeMap geo={geoMap} compact={compact} />

          {projectedNodes.map(({ node, pos }, i) => {
            const active = activeCaseId === node.caseId
            const hover = hoverId === node.id
            const linkedCase = nodeCaseMap.get(node.id)
            const displayTitle = node.projectTitle ?? linkedCase?.title

            return (
              <motion.button
                key={node.id}
                type="button"
                className="absolute z-10 text-left"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -100%)' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.35 + i * 0.07, type: 'spring', stiffness: 280 }}
                onMouseEnter={() => setHoverId(node.id)}
                onMouseLeave={() => setHoverId(null)}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectCase(node.caseId)
                }}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <MapPinMarker active={active} hover={hover} compact={compact} />
                <span
                  className={`mt-0.5 block whitespace-nowrap text-center font-medium tracking-wide ${
                    compact ? 'text-[8px]' : 'text-[9px]'
                  } ${active || hover ? 'text-[#fde047]' : 'text-white/50'}`}
                >
                  {node.label}
                </span>
                {!compact && (active || hover) && displayTitle && (
                  <motion.div
                    className="pointer-events-none absolute left-1/2 top-full z-20 mt-1 w-max max-w-[160px] -translate-x-1/2 rounded-lg border border-[#d4a74d]/25 bg-black/90 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <p className="text-[8px] text-[#ef4444]">历史项目落点</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-white">{displayTitle}</p>
                  </motion.div>
                )}
              </motion.button>
            )
          })}
        </motion.div>
      </div>

      {activeCase && !compact && (
        <motion.div
          className="pointer-events-none absolute bottom-3 right-3 z-20 flex max-w-[220px] items-center gap-2.5 rounded-xl border border-[#d4a74d]/30 bg-black/85 p-2.5 backdrop-blur-md"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <img
            src={activeCase.cover}
            alt=""
            className="h-14 w-11 shrink-0 rounded-md object-cover ring-1 ring-white/10"
          />
          <div className="min-w-0">
            <p className="text-[8px] text-[#00ff88]/70">选中案例</p>
            <p className="truncate text-[10px] text-white/90">{activeCase.title}</p>
          </div>
        </motion.div>
      )}

      <div
        className={`pointer-events-none absolute left-2 top-2 z-20 rounded-lg border border-[#38bdf8]/15 bg-[#030508]/90 backdrop-blur-sm ${
          compact ? 'px-2 py-1' : 'px-3 py-2'
        }`}
      >
        <p className="text-[8px] tracking-[0.18em] text-[#38bdf8]">SERVICE MAP</p>
        <p className={`text-white/55 ${compact ? 'text-[8px]' : 'mt-0.5 text-[10px]'}`}>{mapRegion}</p>
      </div>

      <div className="pointer-events-none absolute right-2 top-2 z-20 rounded-md border border-white/8 bg-black/55 px-2 py-0.5 text-[8px] text-white/35">
        {nodes.length} 个落点
      </div>

      {!compact && (
        <div className="absolute bottom-3 left-3 z-20 flex gap-1.5">
          <button
            type="button"
            className="rounded-md border border-white/12 bg-black/70 px-2 py-1 text-[10px] text-white/70 backdrop-blur-sm hover:border-[#38bdf8]/40 hover:text-white"
            onClick={() => panZoom.resetView()}
          >
            重置视图
          </button>
          <span className="rounded-md border border-white/8 bg-black/50 px-2 py-1 text-[10px] text-white/35 backdrop-blur-sm">
            {Math.round(panZoom.view.scale * 100)}%
          </span>
        </div>
      )}
    </div>
  )
}
