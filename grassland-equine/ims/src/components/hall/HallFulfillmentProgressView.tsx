import { useRef, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { resolveFulfillmentFlowForOrder } from '@/utils/fulfillmentFlowResolver'
import { drawSignedNebulaHighlight } from '@/utils/signedNebulaDraw'
import { HallFulfillmentStepAnchor } from '@/components/hall/HallFulfillmentStepAnchor'
import { HallSignedHistoryView } from '@/components/hall/HallSignedHistoryView'
import {
  buildTimelineLayout,
  drawTimelineBackdrop,
  drawTimelineSpine,
  drawEndpointOrb,
  drawStepNode,
  getStepAnchor,
  getStepPoint,
} from '@/utils/fulfillmentTimelineArt'

const NEBULA_STRIP_H = 112

export function HallFulfillmentProgressView() {
  const nebulaCanvasRef = useRef<HTMLCanvasElement>(null)
  const timelineCanvasRef = useRef<HTMLCanvasElement>(null)
  const timelineContainerRef = useRef<HTMLDivElement>(null)
  const activeSignedContractId = useAppStore((s) => s.activeSignedContractId)
  const signedContracts = useAppStore((s) => s.signedContracts)
  const completedHistoryOrders = useAppStore((s) => s.completedHistoryOrders)
  const fulfillmentFlowTemplate = useAppStore((s) => s.fulfillmentFlow)
  const closeSignedFulfillment = useAppStore((s) => s.closeSignedFulfillment)
  const [subView, setSubView] = useState<'timeline' | 'history'>('timeline')
  const [industryAnalysisMode, setIndustryAnalysisMode] = useState(false)
  const [timelineSize, setTimelineSize] = useState({ w: 800, h: 480 })
  const [nebulaSize, setNebulaSize] = useState({ w: 800, h: NEBULA_STRIP_H })
  const [hoverStep, setHoverStep] = useState<number | null>(null)
  const [selectedStep, setSelectedStep] = useState<number | null>(null)

  const contract = useMemo(
    () => signedContracts.find((c) => c.id === activeSignedContractId) ?? null,
    [signedContracts, activeSignedContractId],
  )

  const flow = useMemo(() => {
    if (!contract) return null
    return resolveFulfillmentFlowForOrder(
      contract.orderId,
      contract.orderTitle,
      fulfillmentFlowTemplate,
    )
  }, [contract, fulfillmentFlowTemplate])

  const timelineLayout = useMemo(
    () => buildTimelineLayout(timelineSize.w, timelineSize.h),
    [timelineSize.w, timelineSize.h],
  )

  const stepAnchors = useMemo(() => {
    if (!flow) return []
    return flow.steps.map((_, i) => getStepAnchor(timelineLayout, i, flow.steps.length))
  }, [flow, timelineLayout])

  useEffect(() => {
    setSelectedStep(null)
    setSubView('timeline')
    setIndustryAnalysisMode(false)
  }, [contract?.id])

  useEffect(() => {
    const el = timelineContainerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setTimelineSize({ w: entry.contentRect.width, h: entry.contentRect.height })
      setNebulaSize({ w: entry.contentRect.width, h: NEBULA_STRIP_H })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const canvas = nebulaCanvasRef.current
    if (!canvas || !contract) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    canvas.width = Math.floor(nebulaSize.w * dpr)
    canvas.height = Math.floor(nebulaSize.h * dpr)
    canvas.style.width = `${nebulaSize.w}px`
    canvas.style.height = `${nebulaSize.h}px`

    let raf = 0
    const draw = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, nebulaSize.w, nebulaSize.h)
      drawSignedNebulaHighlight(ctx, nebulaSize.w, nebulaSize.h, contract.orderTitle, time)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [nebulaSize, contract])

  useEffect(() => {
    const canvas = timelineCanvasRef.current
    if (!canvas || !flow || !contract) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    canvas.width = Math.floor(timelineSize.w * dpr)
    canvas.height = Math.floor(timelineSize.h * dpr)
    canvas.style.width = `${timelineSize.w}px`
    canvas.style.height = `${timelineSize.h}px`

    let raf = 0
    const draw = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, timelineSize.w, timelineSize.h)

      const layout = buildTimelineLayout(timelineSize.w, timelineSize.h)
      const path = layout.path
      const leftPt = path[0]
      const rightPt = path[path.length - 1]

      drawTimelineBackdrop(ctx, layout, timelineSize.w, timelineSize.h)
      drawTimelineSpine(ctx, layout, time, flow.steps)

      if (leftPt) {
        drawEndpointOrb(
          ctx,
          leftPt.x,
          leftPt.y,
          '#22d3ee',
          contract.demandParty.slice(0, 8),
          time,
          'left',
        )
      }
      if (rightPt) {
        drawEndpointOrb(
          ctx,
          rightPt.x,
          rightPt.y,
          '#6366f1',
          contract.supplyParty,
          time,
          'right',
        )
      }

      for (let i = 0; i < flow.steps.length; i++) {
        const pt = getStepPoint(layout, i, flow.steps.length)
        drawStepNode(
          ctx,
          pt,
          flow.steps[i],
          i,
          flow.steps.length,
          hoverStep === i,
          time,
          layout,
          selectedStep === i,
        )
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [timelineSize, flow, contract, hoverStep, selectedStep])

  if (!contract || !flow) return null

  const doneCount = flow.steps.filter((s) => s.status === 'completed').length

  if (subView === 'history') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative h-full overflow-hidden"
      >
        <HallSignedHistoryView
          industryAnalysisMode={industryAnalysisMode}
          onIndustryAnalysisModeChange={setIndustryAnalysisMode}
          headerOverlay={
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/90 via-black/45 to-transparent" />
              <header className="relative flex items-start justify-between px-8 pb-6 pt-3">
                <div className="pointer-events-auto">
                  <p className="text-[12px] tracking-[0.28em] text-white/35">COMPLETED HISTORY</p>
                  <h2 className="mt-0.5 text-[clamp(17px,1.8vw,24px)] font-extralight tracking-wide text-white/90">
                    历史订单
                  </h2>
                  <p className="mt-0.5 text-[13px] text-white/45">
                    共 {completedHistoryOrders.length} 笔已完结订单
                    <span className="ml-2 text-[#60a5fa]/55">· 蓝色节点</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setIndustryAnalysisMode((v) => !v)}
                    className={`mt-2 rounded-lg border px-3 py-1.5 text-[12px] transition ${
                      industryAnalysisMode
                        ? 'border-[#22d3ee]/45 bg-[#22d3ee]/10 text-[#67e8f9] shadow-[0_0_20px_rgba(34,211,238,0.15)]'
                        : 'border-[#60a5fa]/25 bg-[#60a5fa]/10 text-[#93c5fd] hover:border-[#60a5fa]/45 hover:bg-[#60a5fa]/15 hover:text-white'
                    }`}
                  >
                    {industryAnalysisMode ? '退出行业分析' : '行业分析'}
                  </button>
                </div>
                <div className="pointer-events-auto shrink-0">
                  <button
                    type="button"
                    onClick={closeSignedFulfillment}
                    className="rounded-lg border border-white/15 px-4 py-2 text-[13px] text-white/70 transition hover:border-[#60a5fa]/40 hover:text-white"
                  >
                    返回图谱
                  </button>
                </div>
              </header>
            </>
          }
        />
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full flex-col bg-[#070d18]"
    >
      <div className="relative shrink-0" style={{ height: NEBULA_STRIP_H }}>
        <canvas ref={nebulaCanvasRef} className="h-full w-full" />
      </div>

      <header className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-8 py-3">
        <div>
          <p className="text-[12px] tracking-[0.28em] text-white/35">FULFILLMENT TIMELINE</p>
          <h2 className="mt-0.5 text-[clamp(17px,1.8vw,24px)] font-extralight tracking-wide text-white/90">
            {flow.orderTitle}
          </h2>
          <p className="mt-0.5 text-[13px] text-white/45">
            {contract.demandParty}
            <span className="mx-2 text-[#60a5fa]/60">→</span>
            {contract.supplyParty}
            <span className="ml-3 text-white/25">
              · 进度 {doneCount}/{flow.steps.length}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={closeSignedFulfillment}
            className="rounded-lg border border-white/15 px-4 py-2 text-[13px] text-white/70 transition hover:border-[#60a5fa]/40 hover:text-white"
          >
            返回图谱
          </button>
          <button
            type="button"
            onClick={() => setSubView('history')}
            className="rounded-lg border border-[#60a5fa]/25 bg-[#60a5fa]/10 px-4 py-2 text-[13px] text-[#93c5fd] transition hover:border-[#60a5fa]/45 hover:bg-[#60a5fa]/15 hover:text-white"
          >
            历史订单
          </button>
        </div>
      </header>

      <div
        ref={timelineContainerRef}
        className="relative min-h-0 flex-1 px-2 pb-4 pt-1"
        onClick={() => setSelectedStep(null)}
      >
        <canvas ref={timelineCanvasRef} className="h-full w-full" />

        <div className="pointer-events-none absolute inset-0">
          {flow.steps.map((step, i) => (
            <HallFulfillmentStepAnchor
              key={step.id}
              step={step}
              stepIndex={i}
              totalSteps={flow.steps.length}
              anchor={stepAnchors[i]}
              containerWidth={timelineSize.w}
              expanded={selectedStep === i}
              hovered={hoverStep === i}
              onToggle={() => setSelectedStep((prev) => (prev === i ? null : i))}
              onHover={(h) => setHoverStep(h ? i : null)}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
