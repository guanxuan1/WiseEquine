import { lazy, Suspense, useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { NeuralAtlasCanvas } from '@/components/spheres/NeuralAtlasCanvas'
import { HallPreviewPanel } from '@/components/hall/HallPreviewPanel'

const ExhibitionStage = lazy(() =>
  import('@/components/hall/ExhibitionStage').then((m) => ({ default: m.ExhibitionStage })),
)
const HallFulfillmentProgressView = lazy(() =>
  import('@/components/hall/HallFulfillmentProgressView').then((m) => ({
    default: m.HallFulfillmentProgressView,
  })),
)
import { HallSystemTitleBar } from '@/components/hall/HallSystemTitleBar'
import { HallSignedOrderCaption } from '@/components/hall/HallSignedOrderCaption'
import { HallPreviewGuideLayer } from '@/components/hall/HallPreviewGuideLayer'
import { TrainingLiveTicker } from '@/components/hall/training/TrainingLiveTicker'
import { useAppStore } from '@/store/useAppStore'
import { useAuditLog } from '@/hooks/useAuditLog'
import { useHallSystemToggle } from '@/hooks/useHallSystemToggle'
import { computeRelations } from '@/utils/graphRelations'
import { computeNebulaSlot } from '@/utils/wavyPath'
import { buildDemoSignedContracts, pickNextMergeRelation } from '@/utils/demoSignedContracts'
import { buildDemoCompletedHistoryOrders } from '@/utils/demoCompletedHistoryOrders'
import { countUniqueAnalysisIndustries } from '@/utils/historyIndustryAnalysis'
import type { GraphLayoutInsets } from '@/utils/bipartiteNeuralLayout'
import { getStageSideMarginRatio, HALL_TITLE_BAR_PX } from '@/utils/hallLayout'
import { loadHallSystemData } from '@/utils/loadHallSystemData'
import type { Order, Entrepreneur } from '@/types'

export function HallPage({ paused = false }: { paused?: boolean }) {
  const orders = useAppStore((s) => s.orders)
  const entrepreneurs = useAppStore((s) => s.entrepreneurs)
  const regionMode = useAppStore((s) => s.regionMode)
  const autoPlay = useAppStore((s) => s.autoPlay)
  const staticMode = useAppStore((s) => s.staticMode)
  const setSelectedOrderId = useAppStore((s) => s.setSelectedOrderId)
  const setSelectedEntrepreneurId = useAppStore((s) => s.setSelectedEntrepreneurId)
  const clearHallSelection = useAppStore((s) => s.clearHallSelection)
  const stageMode = useAppStore((s) => s.stageMode)
  const selectedOrderId = useAppStore((s) => s.selectedOrderId)
  const selectedEntrepreneurId = useAppStore((s) => s.selectedEntrepreneurId)
  const activeCaseId = useAppStore((s) => s.activeCaseId)
  const activeSignedContractId = useAppStore((s) => s.activeSignedContractId)
  const signedContracts = useAppStore((s) => s.signedContracts)
  const tempHiddenOrderIds = useAppStore((s) => s.tempHiddenOrderIds)
  const tempHiddenEntrepreneurIds = useAppStore((s) => s.tempHiddenEntrepreneurIds)
  const addFulfillment = useAppStore((s) => s.addFulfillment)
  const addSignedContract = useAppStore((s) => s.addSignedContract)
  const seedSignedContracts = useAppStore((s) => s.seedSignedContracts)
  const seedCompletedHistoryOrders = useAppStore((s) => s.seedCompletedHistoryOrders)
  const [triggerMatch, setTriggerMatch] = useState<{ orderId: string; entrepreneurId: string } | null>(null)
  const [fusionActive, setFusionActive] = useState(false)
  const initialMergeDoneRef = useRef(false)
  const demoSeededRef = useRef(false)
  const historySeededRef = useRef(false)
  const mergeCooldownUntilRef = useRef(0)
  const lastInteractRef = useRef(0)
  const { log } = useAuditLog()
  const { systemMorph, isSystemTransitioning, toggleHallSystem } = useHallSystemToggle()
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const setActiveHallSystemId = useAppStore((s) => s.setActiveHallSystemId)
  const setOrders = useAppStore((s) => s.setOrders)
  const setEntrepreneurs = useAppStore((s) => s.setEntrepreneurs)
  const setExhibitionCatalog = useAppStore((s) => s.setExhibitionCatalog)
  const isTraining = activeHallSystemId === 'training'
  const [params] = useSearchParams()
  const loadedHallRef = useRef<string | null>(null)

  useEffect(() => {
    const hallParam = params.get('hall')
    const hall = hallParam === 'training' || hallParam === 'opc' ? hallParam : null
    if (!hall || loadedHallRef.current === hall) return
    loadedHallRef.current = hall
    if (useAppStore.getState().activeHallSystemId !== hall) {
      clearHallSelection()
      setActiveHallSystemId(hall)
    }
    void loadHallSystemData(hall, { setOrders, setEntrepreneurs, setExhibitionCatalog })
  }, [params, clearHallSelection, setActiveHallSystemId, setOrders, setEntrepreneurs, setExhibitionCatalog])

  const fulfillmentOpen = !!activeSignedContractId && !isTraining
  const graphReady = orders.length > 0 && entrepreneurs.length > 0
  const [viewport, setViewport] = useState(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1440, h: 900 },
  )

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const graphLayoutInsets = useMemo((): GraphLayoutInsets => {
    const bottom = fulfillmentOpen ? 0.06 : isTraining ? 0.11 : 0.13
    const top = Math.min(0.2, HALL_TITLE_BAR_PX / Math.max(viewport.h, 1))
    const base = {
      bottom,
      top: fulfillmentOpen ? 0.18 : top,
      left: 0.03,
      right: 0.03,
    }
    if (stageMode === 'demand') {
      return { ...base, left: Math.max(base.left, getStageSideMarginRatio(viewport.w, 'demand')) }
    }
    if (stageMode === 'supply') {
      return { ...base, right: Math.max(base.right, getStageSideMarginRatio(viewport.w, 'supply')) }
    }
    if (stageMode === 'case') {
      return { ...base, right: Math.max(base.right, getStageSideMarginRatio(viewport.w, 'case')) }
    }
    return base
  }, [stageMode, fulfillmentOpen, viewport.w, viewport.h, isTraining])

  const relations = useMemo(
    () => computeRelations(orders, entrepreneurs, regionMode),
    [orders, entrepreneurs, regionMode],
  )

  useEffect(() => {
    if (activeHallSystemId === 'opc' || isTraining) return
    if (!graphReady || signedContracts.length > 0 || demoSeededRef.current) return
    const contracts = buildDemoSignedContracts(orders, entrepreneurs, relations, 8)
    if (contracts.length === 0) return
    demoSeededRef.current = true
    seedSignedContracts(contracts)
  }, [graphReady, orders, entrepreneurs, relations, signedContracts.length, seedSignedContracts, isTraining, activeHallSystemId])

  useEffect(() => {
    if (activeHallSystemId === 'opc' || isTraining) return
    if (!graphReady) return
    const history = buildDemoCompletedHistoryOrders(orders, entrepreneurs, relations, 136)
    if (history.length === 0) return
    const existing = useAppStore.getState().completedHistoryOrders
    const uniqueTitles = new Set(existing.map((o) => o.orderTitle)).size
    const stale =
      existing.some((o) => !o.analytics.orderDescription || !o.analytics.analysisIndustry) ||
      countUniqueAnalysisIndustries(existing) < 8 ||
      uniqueTitles < Math.min(existing.length, 120)
    if (historySeededRef.current && !stale) return
    historySeededRef.current = true
    seedCompletedHistoryOrders(history)
  }, [graphReady, orders, entrepreneurs, relations, seedCompletedHistoryOrders, activeHallSystemId, isTraining])

  const clearSelection = useCallback(() => {
    if (fulfillmentOpen) return
    clearHallSelection()
  }, [clearHallSelection, fulfillmentOpen])

  useEffect(() => {
    if (!isTraining) return
    setTriggerMatch(null)
    setFusionActive(false)
  }, [isTraining])

  useEffect(() => {
    if (selectedOrderId || selectedEntrepreneurId || fulfillmentOpen) {
      lastInteractRef.current = Date.now()
    }
  }, [selectedOrderId, selectedEntrepreneurId, fulfillmentOpen])

  const tryMerge = useCallback(() => {
    if (paused || isTraining || activeHallSystemId === 'opc') return
    if (!graphReady || staticMode || fusionActive || fulfillmentOpen) return
    if (Date.now() - lastInteractRef.current < 90_000) return
    if (!useAppStore.getState().isHallIdle()) return
    if (Date.now() < mergeCooldownUntilRef.current) return
    const m = pickNextMergeRelation(
      relations,
      signedContracts,
      tempHiddenOrderIds,
      tempHiddenEntrepreneurIds,
    )
    if (!m) return
    setTriggerMatch({ orderId: m.orderId, entrepreneurId: m.entrepreneurId })
    log('自动撮合签订', 'hall', m.orderId)
  }, [
    paused,
    isTraining,
    activeHallSystemId,
    graphReady,
    staticMode,
    fusionActive,
    fulfillmentOpen,
    signedContracts,
    relations,
    tempHiddenOrderIds,
    tempHiddenEntrepreneurIds,
    log,
  ])

  useEffect(() => {
    if (useAppStore.getState().isHallIdle()) return
    if (triggerMatch || fusionActive) {
      setTriggerMatch(null)
    }
  }, [
    selectedOrderId,
    selectedEntrepreneurId,
    stageMode,
    activeCaseId,
    fulfillmentOpen,
    triggerMatch,
    fusionActive,
  ])

  useEffect(() => {
    if (!graphReady || staticMode || initialMergeDoneRef.current) return
    const timer = setTimeout(() => {
      initialMergeDoneRef.current = true
      tryMerge()
    }, 4500)
    return () => clearTimeout(timer)
  }, [graphReady, staticMode, tryMerge])

  useEffect(() => {
    if (!graphReady || staticMode) return
    const intervalMs = autoPlay ? 28000 : 40000
    const interval = setInterval(tryMerge, intervalMs)
    return () => clearInterval(interval)
  }, [graphReady, staticMode, autoPlay, tryMerge])

  const handleMatchComplete = useCallback(
    (order: Order, ent: Entrepreneur) => {
      if (!useAppStore.getState().isHallIdle()) {
        setTriggerMatch(null)
        return
      }
      addSignedContract({
        id: `signed-${Date.now()}`,
        orderId: order.id,
        entrepreneurId: ent.id,
        orderTitle: order.title,
        demandParty: order.publishUnit,
        supplyParty: ent.name,
        signedAt: new Date().toISOString(),
        nebulaSlot: computeNebulaSlot(signedContracts.length),
      })
      addFulfillment({
        id: `ful-${Date.now()}`,
        orderTitle: order.title,
        demandParty: order.publishUnit,
        supplyParty: ent.name,
        stage: '已签订',
        progress: 12,
        matchedAt: new Date().toISOString(),
      })
      log('订单已签订', 'hall', `${order.title} ↔ ${ent.name}`)
      setTriggerMatch(null)
      mergeCooldownUntilRef.current = Date.now() + 12000
    },
    [signedContracts.length, addSignedContract, addFulfillment, log],
  )

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          visibility: fulfillmentOpen ? 'hidden' : 'visible',
          pointerEvents: fulfillmentOpen || isSystemTransitioning ? 'none' : 'auto',
        }}
      >
        <HallPreviewPanel />
        <HallPreviewGuideLayer />
        {stageMode !== 'none' ? (
          <Suspense fallback={null}>
            <ExhibitionStage />
          </Suspense>
        ) : null}

        <div className="absolute inset-0 z-30">
          <NeuralAtlasCanvas
            orders={orders}
            entrepreneurs={entrepreneurs}
            layoutInsets={graphLayoutInsets}
            systemMorph={systemMorph}
            paused={paused || fulfillmentOpen}
            onOrderSelect={(order) => {
              if (!order) {
                clearHallSelection()
                return
              }
              setSelectedEntrepreneurId(null)
              setSelectedOrderId(order.id)
            }}
            onEntrepreneurSelect={(ent) => {
              if (!ent) {
                setSelectedEntrepreneurId(null)
                return
              }
              setSelectedEntrepreneurId(ent.id)
            }}
            onBackgroundClick={clearSelection}
            triggerMatch={isTraining ? null : triggerMatch}
            onMatchComplete={handleMatchComplete}
            onFusionStart={() => setFusionActive(true)}
            onFusionEnd={() => setFusionActive(false)}
            minimal
          />
        </div>

        <div className="pointer-events-none absolute inset-0 z-[38]">
          <HallSystemTitleBar
            onTitleToggle={toggleHallSystem}
            isSystemTransitioning={isSystemTransitioning}
          />
        </div>
        <HallSignedOrderCaption />
        <TrainingLiveTicker />
      </div>

      <AnimatePresence>
        {fulfillmentOpen && (
          <motion.div
            key="fulfillment-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-40"
          >
            <Suspense fallback={null}>
              <HallFulfillmentProgressView />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
