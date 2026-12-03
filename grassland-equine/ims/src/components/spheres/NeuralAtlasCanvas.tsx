import { useRef, useEffect, useMemo, useState, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'
import {
  applyNodeSway,
  applyAmbientDrift,
  buildBipartiteGraph,
  getGraphGlowCenters,
  getOrganicSynapsePoints,
  pointOnCurve,
  type BipartiteNode,
  type GraphLayoutInsets,
  type NebulaAmbient,
} from '@/utils/bipartiteNeuralLayout'
import {
  computeGraphFocus,
  computeRelations,
  computeNodeMetrics,
  selectCanvasRelations,
  NODE_RADIUS_MAX,
  type RelationLink,
} from '@/utils/graphRelations'
import {
  createFusionState,
  advanceFusion,
  isFusionComplete,
  computeFusionVisual,
  type FusionState,
} from '@/utils/fusionAnimation'
import { getSignedNebulaCenter, hitSignedNode } from '@/utils/signedNebulaLayout'
import { drawSignedNebulaCluster } from '@/utils/signedNebulaDraw'
import { drawNeuronParticle } from '@/utils/neuronParticleDraw'
import { computeSupplyRegionFade } from '@/utils/regionNodeFade'
import { OrderGraphOverlay, EntrepreneurGraphOverlay } from '@/components/spheres/OrderGraphOverlay'
import { getHallSystem, resolveDemandNodeColor, resolveSupplyNodeColor, getTraineeNodeLabel, getProjectNodeLabel } from '@/config/hallSystems'
import {
  lerpHex,
  mixHallColors,
  staggerMorphT,
  clusterTravelT,
  type SystemMorphState,
} from '@/utils/hallSystemTransition'
import type { Order, Entrepreneur } from '@/types'
import type { ExhibitionCatalog } from '@/types/exhibition'
import { resolveTraineePeers } from '@/utils/traineePeerMatch'

interface NeuralAtlasCanvasProps {
  orders: Order[]
  entrepreneurs: Entrepreneur[]
  onOrderClick?: (order: Order) => void
  onOrderSelect?: (order: Order | null) => void
  onBackgroundClick?: () => void
  onEntrepreneurSelect?: (entrepreneur: Entrepreneur | null) => void
  onMatchComplete?: (order: Order, entrepreneur: Entrepreneur) => void
  onFusionStart?: () => void
  onFusionEnd?: () => void
  triggerMatch?: { orderId: string; entrepreneurId: string } | null
  /** 首页轻量模式：隐藏 DOM  overlay，减少连线数量 */
  minimal?: boolean
  layoutInsets?: GraphLayoutInsets
  /** @deprecated 系统切换已改为配色形变，保持 1 */
  graphOpacity?: number
  /** 双系统配色形变过渡 */
  systemMorph?: SystemMorphState | null
  /** 调度大厅打开时停画，避免卸载星云 */
  paused?: boolean
}

export function NeuralAtlasCanvas({
  orders,
  entrepreneurs,
  onOrderClick,
  onOrderSelect,
  onBackgroundClick,
  onEntrepreneurSelect,
  onMatchComplete,
  onFusionStart,
  onFusionEnd,
  triggerMatch,
  minimal = false,
  layoutInsets = {},
  graphOpacity = 1,
  systemMorph = null,
  paused = false,
}: NeuralAtlasCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const linkFlowRef = useRef<{ key: string; t: number; speed: number }[]>([])
  const flowMapRef = useRef(new Map<string, { t: number; speed: number }>())
  const flowClockRef = useRef(0)
  const lineRevealSourceRef = useRef<RelationLink[] | null>(null)
  const lineRevealCountRef = useRef(0)
  const selectionStartRef = useRef(0)
  const entSelectionStartRef = useRef(0)
  const fusionRef = useRef<FusionState | null>(null)
  const foalHitsRef = useRef<{ x: number; y: number; orderId: string; entrepreneurId: string }[]>([])
  const completedFusionRef = useRef<string | null>(null)
  const rafRef = useRef(0)
  const regionFadeStartRef = useRef(performance.now())
  const [size, setSize] = useState(() => ({
    w: typeof window === 'undefined' ? 1280 : window.innerWidth,
    h: typeof window === 'undefined' ? 720 : window.innerHeight,
  }))
  const [hitBox, setHitBox] = useState({ left: 0, top: 0, width: 0, height: 0 })

  const staticMode = useAppStore((s) => s.staticMode)
  const regionMode = useAppStore((s) => s.regionMode)
  const prevRegionModeRef = useRef(regionMode)
  const highlightedOrderIds = useAppStore((s) => s.highlightedOrderIds)
  const activeTags = useAppStore((s) => s.activeTags)
  const spectrumHoverTag = useAppStore((s) => s.spectrumHoverTag)
  const selectedOrderId = useAppStore((s) => s.selectedOrderId)
  const selectedEntrepreneurId = useAppStore((s) => s.selectedEntrepreneurId)
  const stageMode = useAppStore((s) => s.stageMode)
  const searchQuery = useAppStore((s) => s.searchQuery)
  const twinTypeFilter = useAppStore((s) => s.twinTypeFilter)
  const legendCategoryFilter = useAppStore((s) => s.legendCategoryFilter)
  const exhibitionCatalog = useAppStore((s) => s.exhibitionCatalog)
  const tempHiddenOrderIds = useAppStore((s) => s.tempHiddenOrderIds)
  const tempHiddenEntrepreneurIds = useAppStore((s) => s.tempHiddenEntrepreneurIds)
  const signedContracts = useAppStore((s) => s.signedContracts)
  const activeSignedContractId = useAppStore((s) => s.activeSignedContractId)
  const openSignedFulfillment = useAppStore((s) => s.openSignedFulfillment)
  const setSelectedOrderId = useAppStore((s) => s.setSelectedOrderId)
  const setSelectedEntrepreneurId = useAppStore((s) => s.setSelectedEntrepreneurId)
  const selectFoalPair = useAppStore((s) => s.selectFoalPair)
  const setHallGuideAnchors = useAppStore((s) => s.setHallGuideAnchors)
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const traineePeerMode = useAppStore((s) => s.traineePeerMode)
  const hallSystem = useMemo(() => getHallSystem(activeHallSystemId), [activeHallSystemId])
  const graphOpacityRef = useRef(graphOpacity)
  const hallSystemRef = useRef(hallSystem)
  const systemMorphRef = useRef<SystemMorphState | null>(systemMorph)
  systemMorphRef.current = systemMorph

  useEffect(() => {
    graphOpacityRef.current = graphOpacity
  }, [graphOpacity])

  useEffect(() => {
    hallSystemRef.current = hallSystem
  }, [hallSystem])

  const hiddenSet = useMemo(() => new Set(tempHiddenOrderIds), [tempHiddenOrderIds])
  const hiddenEntSet = useMemo(() => new Set(tempHiddenEntrepreneurIds), [tempHiddenEntrepreneurIds])
  const visibleOrders = useMemo(
    () => orders.filter((o) => !hiddenSet.has(o.id)),
    [orders, hiddenSet],
  )
  const visibleEntrepreneurs = useMemo(
    () => entrepreneurs.filter((e) => !hiddenEntSet.has(e.id)),
    [entrepreneurs, hiddenEntSet],
  )

  const peerMatch = useMemo(() => {
    if (activeHallSystemId !== 'training' || traineePeerMode === 'off' || !selectedOrderId) {
      return { peerIds: [] as string[], peerLinks: [] as { fromId: string; toId: string; score: number }[] }
    }
    const seed = visibleOrders.find((o) => o.id === selectedOrderId) ?? null
    return resolveTraineePeers(traineePeerMode, seed, visibleOrders)
  }, [activeHallSystemId, traineePeerMode, selectedOrderId, visibleOrders])

  const peerIdSet = useMemo(() => new Set(peerMatch.peerIds), [peerMatch.peerIds])
  const isTraineePeerMode =
    activeHallSystemId === 'training' &&
    traineePeerMode !== 'off' &&
    !!selectedOrderId

  const layoutRelations = useMemo(
    () => computeRelations(visibleOrders, visibleEntrepreneurs, 'national'),
    [visibleOrders, visibleEntrepreneurs],
  )
  const metrics = useMemo(
    () => computeNodeMetrics(visibleOrders, visibleEntrepreneurs, layoutRelations),
    [visibleOrders, visibleEntrepreneurs, layoutRelations],
  )
  const catalogMatters =
    (!!legendCategoryFilter && legendCategoryFilter !== 'all') ||
    (!!twinTypeFilter && twinTypeFilter !== 'all')
  const focusCatalog = catalogMatters ? exhibitionCatalog : null
  const focus = useMemo(
    () =>
      computeGraphFocus(orders, entrepreneurs, {
        selectedOrderId,
        selectedEntrepreneurId,
        activeTags,
        highlightedOrderIds,
        searchQuery,
        regionMode,
        hiddenOrderIds: hiddenSet,
        spectrumHoverTag,
        twinTypeFilter,
        legendCategoryFilter,
        exhibitionCatalog: focusCatalog,
      }),
    [
      orders,
      entrepreneurs,
      selectedOrderId,
      selectedEntrepreneurId,
      activeTags,
      highlightedOrderIds,
      searchQuery,
      regionMode,
      hiddenSet,
      spectrumHoverTag,
      twinTypeFilter,
      legendCategoryFilter,
      focusCatalog,
    ],
  )
  const canvasRelations = useMemo(
    () => selectCanvasRelations(focus.relations, focus.hasFocus, focus.visibleRelations, minimal ? 260 : 3200),
    [focus, minimal],
  )

  const graph = useMemo(() => {
    const trainingDensity = { keepInnerRatio: 1, ambientScale: 1, spreadScale: 1.6 }
    const g = buildBipartiteGraph(
      size.w,
      size.h,
      visibleOrders,
      visibleEntrepreneurs,
      metrics,
      regionMode,
      hiddenSet,
      (order, i) => resolveDemandNodeColor(hallSystem, null, order, i),
      layoutInsets,
      {
        demandAmbient: hallSystem.colors.demandAmbient,
        supplyAmbient: hallSystem.colors.supplyAmbient,
        resolveSupplyColor: (i) => resolveSupplyNodeColor(hallSystem, i),
      },
      trainingDensity,
    )
    const flows = canvasRelations.map((l, i) => ({
      key: `${l.orderId}-${l.entrepreneurId}`,
      t: (i * 0.07) % 1,
      speed: 0.14 + l.intent * 0.08,
    }))
    linkFlowRef.current = flows
    const flowMap = new Map<string, { t: number; speed: number }>()
    for (const flow of flows) flowMap.set(flow.key, flow)
    flowMapRef.current = flowMap
    return g
  }, [size, visibleOrders, visibleEntrepreneurs, metrics, regionMode, hiddenSet, canvasRelations, layoutInsets, hallSystem])

  const orderLookup = useMemo(() => new Map(orders.map((o) => [o.id, o])), [orders])
  const entLookup = useMemo(() => new Map(entrepreneurs.map((e) => [e.id, e])), [entrepreneurs])

  const orderNodePositions = useMemo(() => {
    const map = new Map<string, { baseX: number; baseY: number; color: string }>()
    for (const node of graph.nodes) {
      if (node.side === 'demand') {
        map.set(node.id, { baseX: node.baseX, baseY: node.baseY, color: node.color })
      }
    }
    return map
  }, [graph])

  const entNodePositions = useMemo(() => {
    const map = new Map<string, { baseX: number; baseY: number; color: string }>()
    for (const node of graph.nodes) {
      if (node.side === 'supply') {
        map.set(node.id, { baseX: node.baseX, baseY: node.baseY, color: node.color })
      }
    }
    return map
  }, [graph])

  useEffect(() => {
    const demandNode = selectedOrderId ? graph.nodeMap.get(selectedOrderId) : null
    const supplyNode = selectedEntrepreneurId ? graph.nodeMap.get(selectedEntrepreneurId) : null
    setHallGuideAnchors({
      demand: demandNode
        ? { x: hitBox.left + demandNode.baseX, y: hitBox.top + demandNode.baseY }
        : null,
      supply: supplyNode
        ? { x: hitBox.left + supplyNode.baseX, y: hitBox.top + supplyNode.baseY }
        : null,
    })
  }, [selectedOrderId, selectedEntrepreneurId, graph, setHallGuideAnchors, hitBox])

  useEffect(() => {
    if (prevRegionModeRef.current !== regionMode) {
      regionFadeStartRef.current = performance.now()
      prevRegionModeRef.current = regionMode
    }
  }, [regionMode])

  useEffect(() => {
    selectionStartRef.current = performance.now()
  }, [selectedOrderId, traineePeerMode])

  useEffect(() => {
    entSelectionStartRef.current = performance.now()
  }, [selectedEntrepreneurId])

  useEffect(() => {
    if (!triggerMatch || activeHallSystemId === 'training') {
      if (fusionRef.current) {
        fusionRef.current = null
        completedFusionRef.current = null
        onFusionEnd?.()
      }
      return
    }
    const { cx, cy } = getSignedNebulaCenter(size.w, size.h)
    fusionRef.current = createFusionState(
      triggerMatch.orderId,
      triggerMatch.entrepreneurId,
      cx,
      cy,
    )
    completedFusionRef.current = null
    onFusionStart?.()
  }, [
    triggerMatch?.orderId,
    triggerMatch?.entrepreneurId,
    activeHallSystemId,
    onFusionStart,
    onFusionEnd,
    signedContracts.length,
    size.w,
    size.h,
  ])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const apply = () => {
      const w = Math.round(el.clientWidth)
      const h = Math.round(el.clientHeight)
      if (w < 64 || h < 64) return
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
      const r = el.getBoundingClientRect()
      setHitBox((prev) =>
        prev.left === r.left && prev.top === r.top && prev.width === r.width && prev.height === r.height
          ? prev
          : { left: r.left, top: r.top, width: r.width, height: r.height },
      )
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    window.addEventListener('resize', apply)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', apply)
    }
  }, [])

  const handleFusionDone = useCallback(
    (state: FusionState) => {
      const key = `${state.orderId}-${state.entrepreneurId}`
      if (completedFusionRef.current === key) return
      completedFusionRef.current = key
      const order = orders.find((o) => o.id === state.orderId)
      const ent = entrepreneurs.find((e) => e.id === state.entrepreneurId)
      if (order && ent) {
        onMatchComplete?.(order, ent)
      }
      fusionRef.current = null
      onFusionEnd?.()
    },
    [orders, entrepreneurs, onMatchComplete, onFusionEnd],
  )

  const frame = {
    graph,
    size,
    staticMode,
    focus,
    canvasRelations,
    highlightedOrderIds,
    selectedOrderId,
    selectedEntrepreneurId,
    stageMode,
    handleFusionDone,
    orderLookup,
    entLookup,
    minimal,
    activeHallSystemId,
    traineePeerMode,
    isTraineePeerMode,
    peerMatch,
    peerIdSet,
    signedContracts,
    activeSignedContractId,
    layoutInsets,
    regionMode,
    paused,
  }
  const latestRef = useRef(frame)
  latestRef.current = frame

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, minimal ? 1.5 : 2)
    const bw = Math.floor(size.w * dpr)
    const bh = Math.floor(size.h * dpr)
    if (canvas.width === bw && canvas.height === bh) return
    canvas.width = bw
    canvas.height = bh
  }, [size.w, size.h, minimal])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let alive = true

    const draw = (timestamp: number) => {
      if (!alive) return
      const {
        graph,
        size,
        staticMode,
        focus,
        canvasRelations,
        highlightedOrderIds,
        selectedOrderId,
        selectedEntrepreneurId,
        stageMode,
        handleFusionDone,
        orderLookup,
        entLookup,
        minimal,
        activeHallSystemId,
        traineePeerMode,
        isTraineePeerMode,
        peerMatch,
        peerIdSet,
        signedContracts,
        activeSignedContractId,
        layoutInsets,
        regionMode,
        paused,
      } = latestRef.current
      if (paused) {
        rafRef.current = requestAnimationFrame(draw)
        return
      }
      const dpr = Math.min(window.devicePixelRatio || 1, minimal ? 1.5 : 2)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#11160f'
      ctx.fillRect(0, 0, size.w, size.h)

      const fade = graphOpacityRef.current
      if (fade <= 0.001) {
        rafRef.current = requestAnimationFrame(draw)
        return
      }
      ctx.save()
      ctx.globalAlpha = fade

      const morph = systemMorphRef.current
      const fromColors = morph ? getHallSystem(morph.fromId).colors : null
      const toColors = morph ? getHallSystem(morph.toId).colors : null
      const systemColors =
        morph && fromColors && toColors
          ? mixHallColors(fromColors, toColors, morph.progress)
          : hallSystemRef.current.colors
      const morphPulse =
        morph != null ? 1 + 0.08 * Math.sin(morph.progress * Math.PI) : 1
      const morphLinkDim =
        morph == null
          ? 1
          : morph.progress < 0.5
            ? 1 - morph.progress * 1.5
            : 0.25 + (morph.progress - 0.5) * 1.5

      if (!staticMode) {
        const prev = flowClockRef.current
        flowClockRef.current = timestamp
        const dt = prev ? Math.min(0.05, (timestamp - prev) / 1000) : 0
        for (const lf of linkFlowRef.current) {
          lf.t += lf.speed * dt
          if (lf.t > 1) lf.t -= 1
        }
      }

      let fusionVisual = null
      let fusingOrderId: string | null = null
      let fusingEntId: string | null = null
      const glowCenters = getGraphGlowCenters(size.w, size.h, layoutInsets)

      const midX = size.w * 0.5
      const travelFactor = morph ? clusterTravelT(morph.progress).offsetFactor : 0
      const demandShiftX = (midX - glowCenters.demand.x) * travelFactor
      const supplyShiftX = (midX - glowCenters.supply.x) * travelFactor
      const sideShiftX = (side: 'demand' | 'supply') =>
        side === 'demand' ? demandShiftX : supplyShiftX

      if (fusionRef.current && activeHallSystemId !== 'training') {
        const state = fusionRef.current
        if (!staticMode) fusionRef.current = advanceFusion(state, timestamp)
        const orderNode = graph.nodeMap.get(state.orderId)
        const entNode = graph.nodeMap.get(state.entrepreneurId)
        const orderBase = orderNode ?? { x: glowCenters.demand.x, y: glowCenters.demand.y }
        const entBase = entNode ?? { x: glowCenters.supply.x, y: glowCenters.supply.y }
        fusionVisual = computeFusionVisual(
          fusionRef.current,
          orderBase,
          entBase,
          graph.fusionCenter,
          orderNode?.radius ?? NODE_RADIUS_MAX,
          entNode?.radius ?? NODE_RADIUS_MAX,
        )
        fusingOrderId = state.orderId
        fusingEntId = state.entrepreneurId
        if (isFusionComplete(fusionRef.current)) handleFusionDone(fusionRef.current)
      }

      const fusionActive = !!fusionRef.current
      const globalDim = 1
      const bgDim = globalDim
      const peerDim = fusionActive ? 0.48 : 1
      const isOpcMatchStep =
        !!selectedOrderId && !selectedEntrepreneurId && stageMode === 'none'
      const trainingPeerStep = isTraineePeerMode && isOpcMatchStep
      const trainingMatchStep =
        activeHallSystemId === 'training' && isOpcMatchStep && !trainingPeerStep
      const orderFocusRelations =
        selectedOrderId && isOpcMatchStep && !trainingPeerStep
          ? focus.visibleRelations
              .filter((l) => l.orderId === selectedOrderId)
              .sort((a, b) => b.intent - a.intent)
          : []
      const matchStepEntIds = trainingPeerStep
        ? new Set<string>()
        : trainingMatchStep
          ? new Set(orderFocusRelations.map((l) => l.entrepreneurId))
          : focus.activeEntrepreneurIds
      const focusBgDim = focus.hasFocus ? 0.5 : 1
      const demandBgDim = focusBgDim
      const supplyBgDim = trainingPeerStep ? 0.38 : isOpcMatchStep ? 0.4 : focusBgDim

      const rightGlowAlpha = 0.78
      drawNebulaRegionGlow(
        ctx,
        glowCenters.demand.x + demandShiftX,
        glowCenters.demand.y,
        systemColors.demandGlow,
        0.78 * bgDim * demandBgDim,
        size.w * 0.22,
      )
      drawNebulaRegionGlow(
        ctx,
        glowCenters.supply.x + supplyShiftX,
        glowCenters.supply.y,
        systemColors.supplyGlow,
        rightGlowAlpha * bgDim * supplyBgDim,
        size.w * 0.22,
      )
      applyNodeSway(graph.nodes, timestamp, staticMode)
      applyAmbientDrift(graph.ambientNodes, timestamp, staticMode)

      drawAmbientNebula(
        ctx,
        graph.ambientNodes,
        timestamp,
        bgDim * focusBgDim,
        staticMode,
        null,
        trainingPeerStep ? 0.62 : isOpcMatchStep ? 0.72 : 1,
        morph && fromColors && toColors
          ? (a, i) => {
              const fromPal =
                a.side === 'demand' ? fromColors.demandAmbient : fromColors.supplyAmbient
              const toPal =
                a.side === 'demand' ? toColors.demandAmbient : toColors.supplyAmbient
              const fi = i % fromPal.length
              const ti = i % toPal.length
              return lerpHex(fromPal[fi]!, toPal[ti]!, morph.progress)
            }
          : undefined,
        sideShiftX,
      )

      const emphasizeLinks = focus.hasFocus && !!selectedOrderId
      const foalMarks: { x: number; y: number; orderId: string; entrepreneurId: string; hot: boolean }[] = []
      let linksToDraw: RelationLink[] =
        trainingPeerStep
          ? []
          : selectedOrderId
            ? [...focus.visibleRelations]
                .filter((l) => {
                  if (l.orderId !== selectedOrderId) return false
                  if (selectedEntrepreneurId) return l.entrepreneurId === selectedEntrepreneurId
                  return true
                })
                .sort((a, b) => b.intent - a.intent)
            : canvasRelations

      if (!selectedOrderId) {
        if (lineRevealSourceRef.current !== canvasRelations) {
          lineRevealSourceRef.current = canvasRelations
          lineRevealCountRef.current = Math.min(640, linksToDraw.length)
        } else if (lineRevealCountRef.current < linksToDraw.length) {
          lineRevealCountRef.current = Math.min(linksToDraw.length, lineRevealCountRef.current + 860)
        }
      }
      const linkLimit = selectedOrderId ? linksToDraw.length : lineRevealCountRef.current

      for (let li = 0; li < linkLimit; li++) {
        const link = linksToDraw[li]
        if (fusingOrderId === link.orderId && fusingEntId === link.entrepreneurId && fusionVisual) continue
        const from = graph.nodeMap.get(link.orderId)
        const to = graph.nodeMap.get(link.entrepreneurId)
        if (!from || !to) continue
        const fromShifted = { ...from, x: from.x + demandShiftX, y: from.y }
        const toShifted = { ...to, x: to.x + supplyShiftX, y: to.y }
        const isActive =
          !focus.hasFocus ||
          (focus.activeOrderIds.has(link.orderId) &&
            (selectedEntrepreneurId
              ? link.entrepreneurId === selectedEntrepreneurId
              : matchStepEntIds.has(link.entrepreneurId)))
        const growStart = selectedEntrepreneurId ? entSelectionStartRef.current : selectionStartRef.current
        const growProgress = selectedOrderId
          ? computeLinkGrowProgress(timestamp, growStart, selectedEntrepreneurId ? 0 : li)
          : 1
        const breedingIdle = activeHallSystemId === 'training' && !selectedOrderId
        const hot = emphasizeLinks && isActive && !breedingIdle
        const curve = getOrganicSynapsePoints(
          fromShifted,
          toShifted,
          0.022 + link.intent * 0.008,
          hot ? 16 : 8,
        )
        const isFusingLink =
          fusionActive &&
          fusingOrderId === link.orderId &&
          fusingEntId === link.entrepreneurId
        const linkDim =
          (fusionActive && !isFusingLink ? globalDim * peerDim : globalDim) * morphLinkDim
        drawMatchSynapse(
          ctx,
          fromShifted,
          toShifted,
          link,
          curve,
          breedingIdle ? false : isActive,
          breedingIdle ? linkDim * 1.55 : linkDim,
          staticMode,
          flowMapRef.current.get(`${link.orderId}-${link.entrepreneurId}`),
          hot,
          growProgress,
        )
        const showFoal =
          activeHallSystemId === 'training' &&
          !!selectedOrderId &&
          !!selectedEntrepreneurId &&
          link.orderId === selectedOrderId &&
          link.entrepreneurId === selectedEntrepreneurId &&
          growProgress > 0.62
        if (showFoal) {
          const mid = pointOnCurve(curve, 0.5)
          foalMarks.push({
            x: mid.x,
            y: mid.y,
            orderId: link.orderId,
            entrepreneurId: link.entrepreneurId,
            hot: !!(emphasizeLinks && isActive),
          })
        }
      }

      if (trainingPeerStep && selectedOrderId) {
        for (let pi = 0; pi < peerMatch.peerLinks.length; pi++) {
          const pl = peerMatch.peerLinks[pi]!
          const from = graph.nodeMap.get(pl.fromId)
          const to = graph.nodeMap.get(pl.toId)
          if (!from || !to) continue
          const fromShifted = { ...from, x: from.x + demandShiftX, y: from.y }
          const toShifted = { ...to, x: to.x + demandShiftX, y: to.y }
          const growProgress = computeLinkGrowProgress(timestamp, selectionStartRef.current, pi)
          const curve = getOrganicSynapsePoints(fromShifted, toShifted, 0.03 + pl.score * 0.02)
          drawPeerSynapse(
            ctx,
            fromShifted,
            toShifted,
            curve,
            pl.score,
            growProgress,
            traineePeerMode === 'complement',
          )
        }
      }

      if (fusionVisual && fusionVisual.fulfillmentBeam > 0 && fusionRef.current!.phase !== 'fall') {
        drawFulfillmentBeam(ctx, fusionVisual.orbPos, size.h, fusionVisual.fulfillmentBeam * 0.45, timestamp)
      }
      if (fusionVisual?.showBurst) {
        drawBlueBurst(ctx, fusionVisual.orbPos, fusionVisual.burstRadius, fusionVisual.burstAlpha, timestamp)
      }

      for (const node of graph.nodes) {
        if (fusionRef.current && (node.id === fusingOrderId || node.id === fusingEntId)) {
          if (fusionVisual && fusionRef.current.phase !== 'done') {
            const pos = node.side === 'demand' ? fusionVisual.orderPos : fusionVisual.entPos
            if (fusionRef.current.phase === 'converge' || fusionRef.current.phase === 'highlight') {
              drawNeuronParticle(ctx, { ...node, x: pos.x, y: pos.y }, timestamp, 1, true, minimal)
            }
          }
          continue
        }
        const isOrder = node.side === 'demand'
        let active = isOrder
          ? !focus.hasFocus || focus.activeOrderIds.has(node.id)
          : !focus.hasFocus || focus.activeEntrepreneurIds.has(node.id)

        if (trainingPeerStep) {
          if (isOrder) {
            active = node.id === selectedOrderId || peerIdSet.has(node.id)
          } else {
            active = false
          }
        } else if (selectedEntrepreneurId && !isOrder) {
          active = node.id === selectedEntrepreneurId
        } else if (selectedEntrepreneurId && isOrder) {
          active = node.id === selectedOrderId
        }

        const linkedToSelection =
          trainingPeerStep
            ? isOrder && (node.id === selectedOrderId || peerIdSet.has(node.id))
            : !!selectedOrderId &&
              (isOrder
                ? node.id === selectedOrderId
                : selectedEntrepreneurId
                  ? node.id === selectedEntrepreneurId
                  : matchStepEntIds.has(node.id))
        node.highlighted =
          highlightedOrderIds.includes(node.id) ||
          selectedOrderId === node.id ||
          linkedToSelection

        let alphaScale = (active ? 1 : 0.52) * globalDim
        if (fusionActive && fusingOrderId && fusingEntId) {
          alphaScale *= peerDim
        }
        if (trainingPeerStep) {
          if (isOrder) {
            alphaScale = (active ? 1 : 0.4) * globalDim
          } else {
            alphaScale = 0.34 * globalDim
          }
        } else if (selectedEntrepreneurId && !isOrder && node.id !== selectedEntrepreneurId) {
          alphaScale = 0.38 * globalDim
        } else if (selectedEntrepreneurId && isOrder && node.id !== selectedOrderId) {
          alphaScale = 0.42 * globalDim
        } else if (isOpcMatchStep && !isOrder) {
          const hasOpcLink = matchStepEntIds.has(node.id)
          active = hasOpcLink
          alphaScale = (hasOpcLink ? 1.0 : 0.18) * globalDim
        } else if (selectedOrderId && !selectedEntrepreneurId && active && !isOrder) {
          alphaScale = 0.74 * globalDim
        } else if (selectedOrderId && !selectedEntrepreneurId && !active) {
          alphaScale = 0.32 * globalDim
        }

        let regionFade = 0
        if (!isOrder) {
          const ent = entLookup.get(node.id)
          if (ent && !ent.isLocal) {
            regionFade = computeSupplyRegionFade(
              node.id,
              regionMode,
              timestamp,
              regionFadeStartRef.current,
            )
          }
        }
        if (regionFade >= 0.995) continue

        const selectedHighlight =
          (isOrder && node.id === selectedOrderId) ||
          (!isOrder && node.id === selectedEntrepreneurId)
        const matchGlow =
          !trainingPeerStep &&
          isOpcMatchStep &&
          !isOrder &&
          matchStepEntIds.has(node.id) &&
          !selectedHighlight
        const linkedHighlight =
          !matchGlow &&
          linkedToSelection &&
          !selectedHighlight &&
          (trainingPeerStep
            ? isOrder && peerIdSet.has(node.id)
            : isOpcMatchStep
              ? !isOrder
              : !(selectedOrderId && !selectedEntrepreneurId && !isOrder))

        let drawColor = node.color
        if (morph && fromColors && toColors) {
          const fromPal = isOrder ? fromColors.demandNode : fromColors.supplyNode
          const toPal = isOrder ? toColors.demandNode : toColors.supplyNode
          const idx = Math.abs(node.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0))
          const t = staggerMorphT(morph.progress, node.side, idx)
          drawColor = lerpHex(
            fromPal[idx % fromPal.length]!,
            toPal[idx % toPal.length]!,
            t,
          )
        }

        const shiftX = sideShiftX(node.side)
        drawNeuronParticle(
          ctx,
          {
            ...node,
            color: drawColor,
            x: node.x + shiftX,
            y: node.y,
            radius: node.radius * morphPulse,
          },
          timestamp,
          alphaScale,
          active,
          minimal,
          linkedHighlight,
          regionFade,
          selectedHighlight,
          matchGlow,
        )
      }

      if (selectedOrderId && focus.hasFocus && stageMode === 'none') {
        drawFocusLabels(
          ctx,
          graph,
          selectedOrderId,
          trainingPeerStep ? null : selectedEntrepreneurId,
          orderLookup,
          entLookup,
          matchStepEntIds,
          activeHallSystemId,
          exhibitionCatalog,
          trainingPeerStep ? peerIdSet : null,
          demandShiftX,
          trainingPeerStep ? 0 : supplyShiftX,
        )
      }

      if (activeHallSystemId === 'training') {
        for (const mark of foalMarks) drawFoalGlyph(ctx, mark.x, mark.y, timestamp, mark.hot)
        foalHitsRef.current = foalMarks.map(({ x, y, orderId, entrepreneurId }) => ({
          x,
          y,
          orderId,
          entrepreneurId,
        }))
      } else {
        foalHitsRef.current = []
      }

      if (fusionVisual?.showFusionOrb) {
        drawFusionOrb(ctx, fusionVisual.orbPos, fusionVisual.fusionRadius, fusionVisual.fusionAlpha, timestamp)
      }
      if (fusionVisual && fusionVisual.nebulaAlpha > 0.02) {
        const target = getSignedNebulaCenter(size.w, size.h)
        drawLandingNebula(
          ctx,
          { x: target.cx, y: target.cy },
          fusionVisual.nebulaRadius * 1.8,
          fusionVisual.nebulaAlpha,
          timestamp,
        )
      }

      if (
        activeHallSystemId !== 'training' &&
        signedContracts.length > 0 &&
        stageMode === 'none' &&
        !fusionRef.current
      ) {
        drawSignedNebulaCluster(
          ctx,
          size.w,
          size.h,
          signedContracts,
          activeSignedContractId,
          timestamp,
          'bottom',
          false,
        )
      }

      ctx.restore()
      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => {
      alive = false
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (fusionRef.current) return
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect || rect.width < 1 || rect.height < 1) return
    const x = ((e.clientX - rect.left) / rect.width) * size.w
    const y = ((e.clientY - rect.top) / rect.height) * size.h

    const hitSigned =
      activeHallSystemId === 'training'
        ? null
        : hitSignedNode(x, y, signedContracts, size.w, size.h, 14, 'bottom')
    if (hitSigned) {
      openSignedFulfillment(hitSigned)
      return
    }

    if (activeHallSystemId === 'training') {
      let bestFoal: (typeof foalHitsRef.current)[number] | null = null
      let bestFoalDist = 36
      for (const mark of foalHitsRef.current) {
        const dist = Math.hypot(x - mark.x, y - mark.y)
        if (dist < bestFoalDist) {
          bestFoalDist = dist
          bestFoal = mark
        }
      }
      if (bestFoal) {
        selectFoalPair(bestFoal.orderId, bestFoal.entrepreneurId)
        return
      }
    }

    if (selectedOrderId && !isTraineePeerMode) {
      const linkedIds = new Set(
        focus.visibleRelations
          .filter((link) => link.orderId === selectedOrderId && link.sharedSkills.length > 0)
          .map((link) => link.entrepreneurId),
      )
      const hitSupply = (node: (typeof graph.nodes)[number], extra: number) => {
        const dx = x - node.x
        const dy = y - node.y
        const reach = Math.max(node.radius, 8) + extra
        const inDot = dx * dx + dy * dy <= reach * reach
        const pad = Math.max(node.radius, 5) + 6
        const inOuterLabel =
          x >= node.x + pad &&
          x <= node.x + pad + 148 &&
          y >= node.y - 16 &&
          y <= node.y + 16
        if (!inDot && !inOuterLabel) return Infinity
        return Math.hypot(dx, dy)
      }
      let best: (typeof graph.nodes)[number] | null = null
      let bestDist = Infinity
      for (const node of graph.nodes) {
        if (node.side !== 'supply' || !linkedIds.has(node.id)) continue
        const dist = hitSupply(node, 18)
        if (dist < bestDist) {
          bestDist = dist
          best = node
        }
      }
      if (!best) {
        for (const node of graph.nodes) {
          if (node.side !== 'supply' || linkedIds.has(node.id)) continue
          const dist = hitSupply(node, 8)
          if (dist < bestDist) {
            bestDist = dist
            best = node
          }
        }
      }
      if (best) {
        const ent = entrepreneurs.find((en) => en.id === best.id)
        const related = Boolean(ent && linkedIds.has(ent.id))
        if (!related) {
          setSelectedEntrepreneurId(null)
          setSelectedOrderId(null)
          onOrderSelect?.(null)
          onEntrepreneurSelect?.(null)
          onBackgroundClick?.()
          return
        }
        if (ent) {
          const nextId = selectedEntrepreneurId === ent.id ? null : ent.id
          setSelectedEntrepreneurId(nextId)
          onEntrepreneurSelect?.(nextId ? ent : null)
        }
        return
      }
    }

    for (const node of graph.nodes) {
      if (node.side !== 'demand') continue
      const dx = x - node.x
      const dy = y - node.y
      if (dx * dx + dy * dy <= (Math.max(node.radius, 5) + 14) ** 2) {
        const order = orders.find((o) => o.id === node.id)
        if (order) {
          setSelectedEntrepreneurId(null)
          setSelectedOrderId(order.id)
          onOrderSelect?.(order)
          onOrderClick?.(order)
        }
        return
      }
    }
    setSelectedEntrepreneurId(null)
    setSelectedOrderId(null)
    onOrderSelect?.(null)
    onEntrepreneurSelect?.(null)
    onBackgroundClick?.()
  }

  const handleOrderSelect = (order: Order | null) => {
    setSelectedOrderId(order?.id ?? null)
    onOrderSelect?.(order)
    if (order) onOrderClick?.(order)
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-pointer"
        onClick={handleCanvasClick}
      />
      {!minimal && (
        <>
          <OrderGraphOverlay
            orders={visibleOrders}
            orderNodes={orderNodePositions}
            selectedOrderId={selectedOrderId}
            activeOrderIds={focus.activeOrderIds}
            hasFocus={focus.hasFocus}
            onSelectOrder={handleOrderSelect}
          />
          <EntrepreneurGraphOverlay
            entrepreneurs={entrepreneurs}
            entNodes={entNodePositions}
            activeEntrepreneurIds={focus.activeEntrepreneurIds}
            hasFocus={focus.hasFocus}
          />
        </>
      )}
    </div>
  )
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function computeLinkGrowProgress(timestamp: number, startAt: number, linkIndex: number): number {
  const delay = linkIndex * 65
  const duration = 780
  const t = (timestamp - startAt - delay) / duration
  return easeOutCubic(Math.min(1, Math.max(0, t)))
}

function trimCurve(points: { x: number; y: number }[], progress: number): { x: number; y: number }[] {
  if (progress >= 1 || points.length < 2) return points
  if (progress <= 0) return [points[0], points[0]]

  const endIdx = progress * (points.length - 1)
  const idx = Math.floor(endIdx)
  const local = endIdx - idx
  const result = points.slice(0, idx + 1)
  if (idx < points.length - 1) {
    const a = points[idx]
    const b = points[idx + 1]
    result.push({ x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local })
  }
  return result
}

const foalIcon: HTMLImageElement | null =
  typeof window === 'undefined' ? null : new window.Image()
if (foalIcon) foalIcon.src = '/media/horses/breeding/foal-line.png'
const foalScratch: HTMLCanvasElement | null =
  typeof document === 'undefined' ? null : document.createElement('canvas')

function drawFoalGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  hot: boolean,
) {
  const icon = foalIcon
  if (!icon || !icon.complete || icon.naturalWidth < 1 || !foalScratch) return
  const bob = Math.sin(time * 0.0034) * 2.2
  const sway = Math.sin(time * 0.0022) * 0.08
  const breathe = 1 + Math.sin(time * 0.0028) * 0.04
  const s = (hot ? 1.05 : 1) * breathe
  const w = 30
  const h = (w * icon.naturalHeight) / icon.naturalWidth
  const pad = 6
  const sw = Math.ceil(w + pad * 2)
  const sh = Math.ceil(h + pad * 2)
  if (foalScratch.width !== sw || foalScratch.height !== sh) {
    foalScratch.width = sw
    foalScratch.height = sh
  }
  const sheet = foalScratch.getContext('2d')
  if (!sheet) return
  sheet.setTransform(1, 0, 0, 1, 0, 0)
  sheet.clearRect(0, 0, sw, sh)
  sheet.drawImage(icon, pad, pad, w, h)
  const travel = ((time * 0.045) % (w + 18)) - 6
  const sheen = sheet.createLinearGradient(travel, 0, travel + 10, sh)
  sheen.addColorStop(0, 'rgba(255,255,255,0)')
  sheen.addColorStop(0.5, hot ? 'rgba(255,246,214,0.85)' : 'rgba(214,255,246,0.72)')
  sheen.addColorStop(1, 'rgba(255,255,255,0)')
  sheet.globalCompositeOperation = 'source-atop'
  sheet.fillStyle = sheen
  sheet.fillRect(0, 0, sw, sh)
  sheet.globalCompositeOperation = 'source-over'

  ctx.save()
  ctx.translate(x, y + bob)
  ctx.rotate(sway)
  ctx.scale(s, s)
  ctx.shadowColor = hot ? 'rgba(255, 214, 140, 0.85)' : 'rgba(126, 246, 234, 0.55)'
  ctx.shadowBlur = 7 + Math.sin(time * 0.004) * 2.5
  ctx.drawImage(foalScratch, -sw / 2, -sh / 2)
  ctx.restore()
}

function drawNebulaRegionGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  dim: number,
  spread = 200,
) {
  const r = Math.max(spread, 220)
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  grad.addColorStop(0, color + '32')
  grad.addColorStop(0.25, color + '1a')
  grad.addColorStop(0.5, color + '0c')
  grad.addColorStop(0.75, color + '04')
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.globalAlpha = dim
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

function drawAmbientNebula(
  ctx: CanvasRenderingContext2D,
  ambient: NebulaAmbient[],
  time: number,
  dim: number,
  staticMode: boolean,
  focusedEntId: string | null = null,
  supplyBoost = 1,
  resolveColor?: (a: NebulaAmbient, index: number) => string,
  sideShiftX?: (side: 'demand' | 'supply') => number,
) {
  const t = time * 0.001
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i]!
    if (focusedEntId && a.side === 'supply') {
      continue
    }
    const color = resolveColor?.(a, i) ?? a.color
    const sx = sideShiftX?.(a.side) ?? 0
    const ax = a.x + sx
    const ay = a.y
    const pulse = staticMode ? 1 : 0.75 + Math.sin(t * 1.6 + a.pulse) * 0.25
    const r = a.radius * (2.2 + pulse * 1.4)
    const grad = ctx.createRadialGradient(ax, ay, 0, ax, ay, r)
    grad.addColorStop(0, color)
    grad.addColorStop(0.45, color + '44')
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    const sideDim = a.side === 'supply' ? dim * supplyBoost : dim
    ctx.globalAlpha = a.opacity * pulse * sideDim * 0.55
    ctx.beginPath()
    ctx.arc(ax, ay, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawFocusLabels(
  ctx: CanvasRenderingContext2D,
  graph: ReturnType<typeof buildBipartiteGraph>,
  selectedOrderId: string,
  selectedEntrepreneurId: string | null,
  orderLookup: Map<string, Order>,
  entLookup: Map<string, Entrepreneur>,
  linkedEntrepreneurIds: Set<string>,
  hallSystemId: 'opc' | 'training',
  catalog: ExhibitionCatalog | null,
  peerOrderIds: Set<string> | null = null,
  demandShiftX = 0,
  supplyShiftX = 0,
) {
  const isTraining = hallSystemId === 'training'
  const order = orderLookup.get(selectedOrderId)
  const orderNode = graph.nodeMap.get(selectedOrderId)
  if (order && orderNode) {
    const leftText = isTraining
      ? getTraineeNodeLabel(order).slice(0, 14)
      : order.title.slice(0, 14)
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillStyle = isTraining ? 'rgba(220,240,157,0.92)' : 'rgba(246,245,233,0.88)'
    ctx.textAlign = 'right'
    ctx.fillText(
      leftText,
      orderNode.x + demandShiftX - orderNode.radius - 6,
      orderNode.y + 4,
    )
  }

  if (peerOrderIds && peerOrderIds.size > 0) {
    ctx.font = '10px system-ui, sans-serif'
    ctx.fillStyle = 'rgba(220,240,157,0.78)'
    for (const peerId of peerOrderIds) {
      const peerOrder = orderLookup.get(peerId)
      const peerNode = graph.nodeMap.get(peerId)
      if (!peerOrder || !peerNode) continue
      const label = getTraineeNodeLabel(peerOrder).slice(0, 12)
      ctx.textAlign = 'right'
      ctx.fillText(label, peerNode.x + demandShiftX - peerNode.radius - 6, peerNode.y + 3)
    }
  }

  if (peerOrderIds) {
    ctx.textAlign = 'left'
    return
  }

  const entIdsToLabel = selectedEntrepreneurId
    ? [selectedEntrepreneurId]
    : [...linkedEntrepreneurIds]

  ctx.font = '10px system-ui, sans-serif'
  ctx.fillStyle = isTraining ? 'rgba(233,231,217,0.92)' : 'rgba(220,240,157,0.9)'
  for (const entId of entIdsToLabel) {
    const node = graph.nodeMap.get(entId)
    const ent = entLookup.get(entId)
    if (!node || !ent) continue
    if (!selectedEntrepreneurId && !linkedEntrepreneurIds.has(entId)) continue
    const rightText = isTraining
      ? getProjectNodeLabel(ent, catalog).slice(0, 14)
      : ent.name
    ctx.textAlign = 'left'
    ctx.fillText(rightText, node.x + supplyShiftX + node.radius + 6, node.y + 3)
  }
  ctx.textAlign = 'left'
}

function drawPeerSynapse(
  ctx: CanvasRenderingContext2D,
  from: BipartiteNode,
  to: BipartiteNode,
  points: { x: number; y: number }[],
  score: number,
  growProgress = 1,
  complement = false,
) {
  const drawPoints = growProgress >= 1 ? points : trimCurve(points, growProgress)
  if (drawPoints.length < 2) return

  const alpha = (0.55 + score * 0.35) * Math.max(0.35, growProgress)
  const warm = complement ? 'rgba(251,146,60,0.9)' : 'rgba(251,191,36,0.95)'
  const cool = complement ? 'rgba(253,186,116,0.55)' : 'rgba(253,224,71,0.55)'

  ctx.beginPath()
  ctx.moveTo(drawPoints[0]!.x, drawPoints[0]!.y)
  for (let i = 1; i < drawPoints.length; i++) ctx.lineTo(drawPoints[i]!.x, drawPoints[i]!.y)
  ctx.strokeStyle = cool
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.globalAlpha = alpha * 0.45
  ctx.stroke()

  const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y)
  grad.addColorStop(0, from.color + 'cc')
  grad.addColorStop(0.5, warm)
  grad.addColorStop(1, to.color + 'cc')
  ctx.strokeStyle = grad
  ctx.lineWidth = 1.2 + score * 0.8
  ctx.globalAlpha = alpha
  ctx.shadowBlur = 12
  ctx.shadowColor = complement ? '#fb923c' : '#fbbf24'
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
}

function drawMatchSynapse(
  ctx: CanvasRenderingContext2D,
  from: BipartiteNode,
  to: BipartiteNode,
  link: RelationLink,
  points: { x: number; y: number }[],
  isActive: boolean,
  globalDim: number,
  staticMode: boolean,
  flow: { t: number } | undefined,
  emphasized = false,
  growProgress = 1,
) {
  const fullPoints = points
  const drawPoints = growProgress >= 1 ? fullPoints : trimCurve(fullPoints, growProgress)
  if (drawPoints.length < 2) return

  const baseAlpha = emphasized ? 0.85 : isActive ? 0.55 : 0.14
  const alpha = baseAlpha * globalDim * (emphasized ? Math.max(0.35, growProgress) : 1)

  ctx.beginPath()
  ctx.moveTo(drawPoints[0].x, drawPoints[0].y)
  for (let i = 1; i < drawPoints.length; i++) ctx.lineTo(drawPoints[i].x, drawPoints[i].y)
  ctx.strokeStyle = emphasized ? 'rgba(220,240,157,0.4)' : 'rgba(197,202,186,0.2)'
  ctx.lineWidth = emphasized ? 2.2 : 0.6 + link.intent * 0.15
  ctx.lineCap = 'round'
  ctx.globalAlpha = alpha * 0.5
  ctx.stroke()

  if (emphasized) {
    const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y)
    grad.addColorStop(0, from.color + 'cc')
    grad.addColorStop(0.45, 'rgba(246,245,233,0.72)')
    grad.addColorStop(0.55, 'rgba(220,240,157,0.9)')
    grad.addColorStop(1, to.color + 'cc')
    ctx.strokeStyle = grad
    ctx.lineWidth = 1.4 + link.intent * 0.25
    ctx.globalAlpha = alpha
    ctx.shadowBlur = 8
    ctx.shadowColor = '#dcf09d'
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  if (emphasized && growProgress > 0.05) {
    const tip = drawPoints[drawPoints.length - 1]
    const tipR = 3 + growProgress * 3
    const tipGrad = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, tipR * 2)
    tipGrad.addColorStop(0, 'rgba(255,255,255,0.95)')
    tipGrad.addColorStop(0.45, 'rgba(251,191,36,0.75)')
    tipGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = tipGrad
    ctx.globalAlpha = 0.95 * globalDim
    ctx.beginPath()
    ctx.arc(tip.x, tip.y, tipR, 0, Math.PI * 2)
    ctx.fill()
  }

  if (emphasized && growProgress >= 1) {
    const mid = pointOnCurve(fullPoints, 0.5)
    const hubGrad = ctx.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, 8)
    hubGrad.addColorStop(0, 'rgba(255,255,255,0.95)')
    hubGrad.addColorStop(0.4, 'rgba(251,191,36,0.6)')
    hubGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = hubGrad
    ctx.globalAlpha = 0.9 * globalDim
    ctx.beginPath()
    ctx.arc(mid.x, mid.y, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  if (!staticMode && isActive && growProgress >= 0.85 && flow) {
    for (const t of [flow.t, 1 - flow.t]) {
      const pt = pointOnCurve(fullPoints, Math.min(t, growProgress))
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, emphasized ? 2 : 1.4, 0, Math.PI * 2)
      ctx.fillStyle = emphasized ? '#dcf09d' : '#f6f5e9'
      ctx.globalAlpha = (emphasized ? 0.95 : 0.7) * globalDim
      if (emphasized) {
        ctx.shadowBlur = 12
        ctx.shadowColor = '#fbbf24'
      }
      ctx.fill()
      if (emphasized) ctx.shadowBlur = 0
    }
  }
  ctx.globalAlpha = 1
}

function drawFulfillmentBeam(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  height: number,
  progress: number,
  time: number,
) {
  const beamLen = height * 0.55 * progress
  const pulse = 0.85 + Math.sin(time * 0.004) * 0.15
  const grad = ctx.createLinearGradient(center.x, center.y, center.x, center.y + beamLen)
  grad.addColorStop(0, 'rgba(96,165,250,0.95)')
  grad.addColorStop(0.5, 'rgba(59,130,246,0.45)')
  grad.addColorStop(1, 'transparent')
  ctx.strokeStyle = grad
  ctx.lineWidth = 2.5 * pulse
  ctx.globalAlpha = 0.85
  ctx.shadowBlur = 22
  ctx.shadowColor = '#3b82f6'
  ctx.beginPath()
  ctx.moveTo(center.x, center.y)
  ctx.lineTo(center.x, center.y + beamLen)
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
}

function drawBlueBurst(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  radius: number,
  alpha: number,
  time: number,
) {
  const r = radius * (1 + Math.sin(time * 0.008) * 0.06)
  const grad = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, r)
  grad.addColorStop(0, 'rgba(255,255,255,0.85)')
  grad.addColorStop(0.25, 'rgba(96,165,250,0.55)')
  grad.addColorStop(0.65, 'rgba(59,130,246,0.12)')
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(center.x, center.y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

function drawLandingNebula(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  radius: number,
  alpha: number,
  time: number,
) {
  const layers = [
    { rx: radius * 1.8, ry: radius * 0.45, hue: '59,130,246', offset: 0 },
    { rx: radius * 1.4, ry: radius * 0.35, hue: '96,165,250', offset: 12 },
    { rx: radius * 1.1, ry: radius * 0.28, hue: '147,197,253', offset: -8 },
  ]
  for (const layer of layers) {
    const wobble = Math.sin(time * 0.002 + layer.offset) * 4
    ctx.save()
    ctx.translate(center.x, center.y + wobble)
    ctx.scale(1, 0.55)
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, layer.rx)
    grad.addColorStop(0, `rgba(${layer.hue},${alpha * 0.35})`)
    grad.addColorStop(0.55, `rgba(${layer.hue},${alpha * 0.12})`)
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.ellipse(0, 0, layer.rx, layer.ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function drawFusionOrb(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  radius: number,
  alpha: number,
  time: number,
) {
  const pulse = radius * (1 + Math.sin(time / 120) * 0.1)
  const grad = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, pulse)
  grad.addColorStop(0, 'rgba(255,255,255,0.95)')
  grad.addColorStop(0.3, 'rgba(96,165,250,0.9)')
  grad.addColorStop(0.65, 'rgba(59,130,246,0.25)')
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(center.x, center.y, pulse, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 35
  ctx.shadowColor = '#3b82f6'
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
}
