import { useRef, useEffect, useState, useMemo, useCallback, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { drawSignedHistoryNebula } from '@/utils/signedNebulaDraw'
import { drawNavyStarfield } from '@/utils/navyStarfield'
import { getHistoryNodePositionById, hitHistoryNebulaNode } from '@/utils/signedNebulaLayout'
import {
  buildHistoryIndustryGroups,
  getIndustryGroupByName,
  getIndustryHaloAnchors,
  getOrderAnalysisIndustry,
  getIndustryColorMap,
} from '@/utils/historyIndustryAnalysis'
import { HallHistoryOrderGuideLine } from '@/components/hall/HallHistoryOrderGuideLine'
import { HallHistoryOrderAnalyticsPanel } from '@/components/hall/HallHistoryOrderAnalyticsPanel'
import { HallHistoryIndustrySynapseLayer } from '@/components/hall/HallHistoryIndustrySynapseLayer'
import { HallHistoryIndustryHalos } from '@/components/hall/HallHistoryIndustryHalos'
import {
  HALO_HIT_HEIGHT,
} from '@/utils/historyIndustryAnalysis'
import { HallHistoryIndustryPanel } from '@/components/hall/HallHistoryIndustryPanel'

const PANEL_WIDTH_RATIO = 0.4
const PANEL_MAX_WIDTH_PX = 520
const INDUSTRY_PANEL_MAX_WIDTH_PX = 360
const INDUSTRY_PANEL_WIDTH_RATIO = 0.22
/** 侧栏顶边：仅让开右上角「返回图谱」按钮行，不再整段 h-44 下移 */
const HISTORY_PANEL_TOP_CLASS = 'top-14'
const GUIDE_ANCHOR_Y_PX = 72

export interface HallSignedHistoryViewProps {
  industryAnalysisMode?: boolean
  onIndustryAnalysisModeChange?: (value: boolean) => void
  headerOverlay?: ReactNode
}

export function HallSignedHistoryView({
  industryAnalysisMode = false,
  headerOverlay,
}: HallSignedHistoryViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const completedHistoryOrders = useAppStore((s) => s.completedHistoryOrders)
  const [containerSize, setContainerSize] = useState({ w: 800, h: 600 })
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null)
  const [hoverIndustry, setHoverIndustry] = useState<string | null>(null)

  const industryGroups = useMemo(
    () => buildHistoryIndustryGroups(completedHistoryOrders),
    [completedHistoryOrders],
  )

  const industryByOrderId = useMemo(
    () => new Map(completedHistoryOrders.map((o) => [o.id, getOrderAnalysisIndustry(o)])),
    [completedHistoryOrders],
  )

  const industryColorByName = useMemo(
    () => new Map(Object.entries(getIndustryColorMap(industryGroups))),
    [industryGroups],
  )

  const selectedOrder = useMemo(
    () => completedHistoryOrders.find((o) => o.id === selectedId) ?? null,
    [completedHistoryOrders, selectedId],
  )

  const selectedIndustryGroup = useMemo(
    () => getIndustryGroupByName(industryGroups, selectedIndustry),
    [industryGroups, selectedIndustry],
  )

  const showOrderPanel = !!selectedOrder && !industryAnalysisMode
  const showIndustryPanel = industryAnalysisMode && !!selectedIndustryGroup

  const panelWidth = useMemo(() => {
    if (showIndustryPanel) {
      return Math.min(containerSize.w * INDUSTRY_PANEL_WIDTH_RATIO, INDUSTRY_PANEL_MAX_WIDTH_PX)
    }
    if (showOrderPanel) {
      return Math.min(containerSize.w * PANEL_WIDTH_RATIO, PANEL_MAX_WIDTH_PX)
    }
    return 0
  }, [showIndustryPanel, showOrderPanel, containerSize.w])

  const haloAnchors = useMemo(
    () =>
      getIndustryHaloAnchors(
        industryGroups,
        containerSize.w,
        containerSize.h,
        HALO_HIT_HEIGHT,
        0,
      ),
    [industryGroups, containerSize.w, containerSize.h],
  )

  const guideLine = useMemo(() => {
    if (!selectedId || panelWidth <= 0 || industryAnalysisMode) return null
    const from = getHistoryNodePositionById(
      completedHistoryOrders,
      selectedId,
      containerSize.w,
      containerSize.h,
      0,
    )
    if (!from) return null
    return {
      from,
      to: {
        x: containerSize.w - panelWidth,
        y: GUIDE_ANCHOR_Y_PX,
      },
    }
  }, [selectedId, completedHistoryOrders, containerSize, panelWidth, industryAnalysisMode])

  useEffect(() => {
    if (!industryAnalysisMode) {
      setSelectedIndustry(null)
      setHoverIndustry(null)
    } else {
      setSelectedId(null)
      setHoverId(null)
    }
  }, [industryAnalysisMode])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      const h = Math.round(entry.contentRect.height)
      if (w < 64 || h < 64) return
      setContainerSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const historyFrame = {
    w: containerSize.w,
    h: containerSize.h,
    orders: completedHistoryOrders,
    selectedId,
    hoverId,
    industryAnalysisMode,
    selectedIndustry,
    industryByOrderId,
    industryColorByName,
  }
  const historyFrameRef = useRef(historyFrame)
  historyFrameRef.current = historyFrame

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let alive = true
    let raf = 0
    let last = 0

    const draw = (time: number) => {
      if (!alive) return
      raf = requestAnimationFrame(draw)
      if (document.hidden) return
      if (time - last < 33) return
      last = time
      const L = historyFrameRef.current
      const w = Math.max(1, Math.floor(L.w))
      const h = Math.max(1, Math.floor(L.h))
      if (w < 64 || h < 64) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const bw = Math.floor(w * dpr)
      const bh = Math.floor(h * dpr)
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
        canvas.style.width = '100%'
        canvas.style.height = '100%'
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#070d18'
      ctx.fillRect(0, 0, w, h)
      drawNavyStarfield(ctx, w, h, time, false)
      if (L.orders.length > 0) {
        drawSignedHistoryNebula(
          ctx,
          w,
          h,
          L.orders,
          L.selectedId,
          L.hoverId,
          time,
          {
            industryAnalysisMode: L.industryAnalysisMode,
            focusIndustry: L.selectedIndustry,
            industryByOrderId: L.industryByOrderId,
            industryColorByName: L.industryColorByName,
          },
        )
      }
    }
    raf = requestAnimationFrame(draw)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [])

  const handlePointer = useCallback(
    (clientX: number, clientY: number) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return null
      const x = clientX - rect.left
      const y = clientY - rect.top
      return hitHistoryNebulaNode(x, y, completedHistoryOrders, containerSize.w, containerSize.h, 18)
    },
    [completedHistoryOrders, containerSize],
  )

  const handleCanvasClick = (clientX: number, clientY: number) => {
    if (industryAnalysisMode) return
    const hit = handlePointer(clientX, clientY)
    if (hit) {
      setSelectedId((prev) => (prev === hit ? null : hit))
      return
    }
    setSelectedId(null)
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#070d18]">
      {completedHistoryOrders.length === 0 ? (
        <div className="flex h-full items-center justify-center text-[14px] text-white/35">
          暂无已完结历史订单
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 block h-full w-full ${
              industryAnalysisMode ? 'pointer-events-none cursor-default' : 'cursor-pointer'
            }`}
            onMouseMove={(e) => {
              if (industryAnalysisMode) return
              setHoverId(handlePointer(e.clientX, e.clientY))
            }}
            onMouseLeave={() => {
              if (!industryAnalysisMode) setHoverId(null)
            }}
            onClick={(e) => {
              if (industryAnalysisMode) return
              handleCanvasClick(e.clientX, e.clientY)
            }}
          />

          <HallHistoryIndustrySynapseLayer
            orders={completedHistoryOrders}
            halos={haloAnchors}
            highlightIndustry={selectedIndustry ?? hoverIndustry}
            nebulaWidth={containerSize.w}
            nebulaHeight={containerSize.h}
            visible={industryAnalysisMode}
          />

          <HallHistoryIndustryHalos
            halos={haloAnchors}
            activeIndustry={selectedIndustry}
            hoverIndustry={hoverIndustry}
            onSelect={(industry) => {
              setSelectedIndustry((prev) => (prev === industry ? null : industry))
              setSelectedId(null)
            }}
            onHover={setHoverIndustry}
            visible={industryAnalysisMode}
          />

          {panelWidth > 0 && (
            <div
              className="pointer-events-none absolute bottom-0 left-0 top-0 z-[12] bg-[radial-gradient(ellipse_70%_80%_at_38%_50%,transparent_0%,rgba(0,0,0,0.42)_100%)]"
              style={{ right: panelWidth }}
            />
          )}

          <AnimatePresence>
            {guideLine && (
              <HallHistoryOrderGuideLine
                key={selectedId}
                from={guideLine.from}
                to={guideLine.to}
                visible
              />
            )}
          </AnimatePresence>

          {!industryAnalysisMode && !selectedId && (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 z-10 text-center text-[11px] tracking-[0.18em] text-[#60a5fa]/40">
              蓝色节点 = 已完结历史订单 · 单击查看分析
            </p>
          )}
          {industryAnalysisMode && !selectedIndustry && (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 z-10 text-center text-[11px] tracking-[0.18em] text-[#60a5fa]/40">
              行业分析模式 · 点击右侧光晕查看分类 · 退出后可单击节点查看本单
            </p>
          )}
          {industryAnalysisMode && selectedIndustry && (
            <p className="pointer-events-none absolute bottom-4 left-4 z-10 text-[10px] tracking-[0.12em] text-[#60a5fa]/35">
              点击光晕或关闭按钮返回
            </p>
          )}
          {!industryAnalysisMode && selectedId && (
            <p className="pointer-events-none absolute bottom-4 left-4 z-10 text-[10px] tracking-[0.12em] text-[#60a5fa]/35">
              单击空白处取消
            </p>
          )}
        </>
      )}

      {headerOverlay && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-50">
          {headerOverlay}
        </div>
      )}

      <AnimatePresence>
        {showOrderPanel && selectedOrder && (
          <motion.div
            key="history-order-panel"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: panelWidth, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto absolute bottom-0 right-0 ${HISTORY_PANEL_TOP_CLASS} z-[55] min-w-0 overflow-hidden`}
          >
            <HallHistoryOrderAnalyticsPanel order={selectedOrder} onClose={() => setSelectedId(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showIndustryPanel && selectedIndustryGroup && (
          <motion.div
            key="history-industry-panel"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: panelWidth, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto absolute bottom-0 right-0 ${HISTORY_PANEL_TOP_CLASS} z-[55] min-w-0 overflow-hidden`}
          >
            <HallHistoryIndustryPanel
              group={selectedIndustryGroup}
              onClose={() => setSelectedIndustry(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
