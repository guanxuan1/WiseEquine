import { create } from 'zustand'
import type {
  AuditEntry,
  DashboardData,
  Entrepreneur,
  FulfillmentFlow,
  FulfillmentItem,
  MemberProfile,
  Order,
  OrderTag,
  PlatformKPI,
  RegionMode,
  SignedContract,
  CompletedHistoryOrder,
  UnionServices,
  ViewMode,
} from '@/types'
import type { ExhibitionCatalog, LegendCategoryFilter, OrderLegendCategory, PreviewPanel, StageMode, TwinTypeFilter } from '@/types/exhibition'
import type { HallSystemId } from '@/config/hallSystems'
import type { TrainingCoursesBySkill } from '@/utils/trainingSkillMatch'
import type { TraineePeerMode } from '@/utils/traineePeerMatch'
import {
  buildProjectBreakdown,
  idleBreakdown,
  type OrderProjectBreakdown,
} from '@/utils/opcProjectBreakdown'
import { orderMatchesDiscoverySearch } from '@/utils/demandTwinResolver'

interface AppState {
  staticMode: boolean
  autoPlay: boolean
  viewMode: ViewMode
  regionMode: RegionMode
  searchQuery: string
  activeTags: OrderTag[]
  twinTypeFilter: TwinTypeFilter
  legendCategoryFilter: LegendCategoryFilter
  spectrumHoverTag: OrderTag | null
  selectedOrderId: string | null
  selectedEntrepreneurId: string | null
  /** 繁育厅：点中连线中部的小马 */
  foalFocus: boolean
  stageMode: StageMode
  previewPanel: PreviewPanel
  activeCaseId: string | null
  highlightedOrderIds: string[]
  controlPanelOpen: boolean
  miniProgramOpen: boolean
  activeHallSystemId: HallSystemId
  /** 培训：学员队友寻找模式 */
  traineePeerMode: TraineePeerMode
  /** OPC：订单 AI 项目拆解（按 orderId） */
  orderBreakdowns: Record<string, OrderProjectBreakdown>

  platform: PlatformKPI | null
  orders: Order[]
  entrepreneurs: Entrepreneur[]
  fulfillments: FulfillmentItem[]
  memberProfile: MemberProfile | null
  fulfillmentFlow: FulfillmentFlow | null
  unionServices: UnionServices | null
  dashboard: DashboardData | null
  auditEntries: AuditEntry[]
  tempHiddenOrderIds: string[]
  tempHiddenEntrepreneurIds: string[]
  signedContracts: SignedContract[]
  activeSignedContractId: string | null
  completedHistoryOrders: CompletedHistoryOrder[]
  exhibitionCatalog: ExhibitionCatalog | null
  trainingCourses: TrainingCoursesBySkill | null
  enrolledTrainingCourseIds: string[]
  hallGuideAnchors: {
    demand: { x: number; y: number } | null
    supply: { x: number; y: number } | null
  }

  setStaticMode: (v: boolean) => void
  setAutoPlay: (v: boolean) => void
  setViewMode: (v: ViewMode) => void
  setRegionMode: (v: RegionMode) => void
  setSearchQuery: (q: string) => void
  setTwinTypeFilter: (f: TwinTypeFilter) => void
  setLegendCategoryFilter: (f: LegendCategoryFilter) => void
  applyLegendCategory: (category: LegendCategoryFilter) => void
  toggleTag: (tag: OrderTag) => void
  setSpectrumHoverTag: (tag: OrderTag | null) => void
  setSelectedOrderId: (id: string | null) => void
  setSelectedEntrepreneurId: (id: string | null) => void
  selectFoalPair: (orderId: string, entrepreneurId: string) => void
  setStageMode: (mode: StageMode) => void
  expandDemandStage: () => void
  expandSupplyStage: () => void
  collapseStage: () => void
  clearHallSelection: () => void
  setActiveCaseId: (id: string | null) => void
  setControlPanelOpen: (v: boolean) => void
  setMiniProgramOpen: (v: boolean) => void
  setHallGuideAnchors: (anchors: AppState['hallGuideAnchors']) => void
  setActiveHallSystemId: (id: HallSystemId) => void
  setTraineePeerMode: (mode: TraineePeerMode) => void
  startOrderBreakdown: (orderId: string) => void
  publishOrderBreakdown: (orderId: string) => void
  resetOrderBreakdown: (orderId: string) => void
  resetHallForSystemSwitch: () => void

  setPlatform: (d: PlatformKPI) => void
  setOrders: (d: Order[]) => void
  setEntrepreneurs: (d: Entrepreneur[]) => void
  setFulfillments: (d: FulfillmentItem[]) => void
  setMemberProfile: (d: MemberProfile) => void
  setFulfillmentFlow: (d: FulfillmentFlow) => void
  setUnionServices: (d: UnionServices) => void
  setDashboard: (d: DashboardData) => void
  setExhibitionCatalog: (d: ExhibitionCatalog) => void
  setTrainingCourses: (d: TrainingCoursesBySkill) => void
  enrollTrainingCourse: (courseId: string) => void
  addAuditEntry: (entry: Omit<AuditEntry, 'id' | 'timestamp'>) => void
  addFulfillment: (item: FulfillmentItem) => void
  hideOrderTemporarily: (orderId: string) => void
  hideEntrepreneurTemporarily: (entrepreneurId: string) => void
  clearTempHiddenOrders: () => void
  addSignedContract: (contract: SignedContract) => void
  seedSignedContracts: (contracts: SignedContract[]) => void
  seedCompletedHistoryOrders: (orders: CompletedHistoryOrder[]) => void
  openSignedFulfillment: (contractId: string) => void
  closeSignedFulfillment: () => void

  /** 大厅无选中、无弹窗、无履约面板时可播放自动撮合动画 */
  isHallIdle: () => boolean
}

export const useAppStore = create<AppState>((set, get) => ({
  staticMode: false,
  autoPlay: true,
  viewMode: 'curved',
  regionMode: 'national',
  searchQuery: '',
  activeTags: [],
  twinTypeFilter: 'all',
  legendCategoryFilter: 'all',
  spectrumHoverTag: null,
  selectedOrderId: null,
  selectedEntrepreneurId: null,
  foalFocus: false,
  stageMode: 'none',
  previewPanel: 'none',
  activeCaseId: null,
  highlightedOrderIds: [],
  controlPanelOpen: false,
  miniProgramOpen: false,
  activeHallSystemId: 'opc',
  traineePeerMode: 'off',
  orderBreakdowns: {},

  platform: null,
  orders: [],
  entrepreneurs: [],
  fulfillments: [],
  memberProfile: null,
  fulfillmentFlow: null,
  unionServices: null,
  dashboard: null,
  auditEntries: [],
  tempHiddenOrderIds: [],
  tempHiddenEntrepreneurIds: [],
  signedContracts: [],
  activeSignedContractId: null,
  completedHistoryOrders: [],
  exhibitionCatalog: null,
  trainingCourses: null,
  enrolledTrainingCourseIds: [],
  hallGuideAnchors: { demand: null, supply: null },

  setStaticMode: (v) => set({ staticMode: v }),
  setAutoPlay: (v) => set({ autoPlay: v }),
  setViewMode: (v) => set({ viewMode: v }),
  setRegionMode: (v) => set({ regionMode: v }),
  setSearchQuery: (q) => {
    const orders = get().orders
    const catalog = get().exhibitionCatalog
    const highlighted = q.trim()
      ? orders.filter((o) => orderMatchesDiscoverySearch(o, catalog, q)).map((o) => o.id)
      : []
    set({ searchQuery: q, highlightedOrderIds: highlighted })
  },
  setTwinTypeFilter: (f) =>
    set({
      twinTypeFilter: f,
      legendCategoryFilter: 'all',
    }),
  setLegendCategoryFilter: (f) => set({ legendCategoryFilter: f }),
  applyLegendCategory: (category) => {
    if (category === 'all') {
      set({ legendCategoryFilter: 'all', twinTypeFilter: 'all' })
      return
    }
    const twinByCategory: Record<OrderLegendCategory, TwinTypeFilter> = {
      plaza_3d: '3d',
      courtyard_3d: '3d',
      showroom_3d: '3d',
      gov_photo: 'photo',
      photo_other: 'photo',
      supply: 'all',
    }
    set({ legendCategoryFilter: category, twinTypeFilter: twinByCategory[category] })
  },
  toggleTag: (tag) =>
    set((s) => ({
      activeTags: s.activeTags.includes(tag)
        ? s.activeTags.filter((t) => t !== tag)
        : [...s.activeTags, tag],
    })),
  setSpectrumHoverTag: (tag) => set({ spectrumHoverTag: tag }),
  setSelectedOrderId: (id) =>
    set((s) => ({
      selectedOrderId: id,
      selectedEntrepreneurId: null,
      foalFocus: false,
      activeCaseId: null,
      previewPanel: id ? 'order' : 'none',
      stageMode: 'none',
      // 取消选中时退出队友模式；切换学员时保留 mode 以便重算 peers
      traineePeerMode: id ? s.traineePeerMode : 'off',
    })),
  setSelectedEntrepreneurId: (id) =>
    set((s) => ({
      selectedEntrepreneurId: id,
      foalFocus: false,
      activeCaseId: null,
      previewPanel: id ? 'opc' : s.selectedOrderId ? 'order' : 'none',
      stageMode: 'none',
      traineePeerMode: id ? 'off' : s.traineePeerMode,
    })),
  selectFoalPair: (orderId, entrepreneurId) =>
    set({
      selectedOrderId: orderId,
      selectedEntrepreneurId: entrepreneurId,
      foalFocus: true,
      activeCaseId: null,
      previewPanel: 'opc',
      stageMode: 'none',
      traineePeerMode: 'off',
    }),
  setStageMode: (mode) => set({ stageMode: mode }),
  expandDemandStage: () => set({ stageMode: 'demand' }),
  expandSupplyStage: () => set({ stageMode: 'supply' }),
  collapseStage: () => set({ stageMode: 'none', activeCaseId: null }),
  clearHallSelection: () =>
    set({
      selectedOrderId: null,
      selectedEntrepreneurId: null,
      foalFocus: false,
      previewPanel: 'none',
      stageMode: 'none',
      activeCaseId: null,
      traineePeerMode: 'off',
    }),
  setActiveCaseId: (id) =>
    set({
      activeCaseId: id,
      stageMode: id ? 'case' : get().selectedEntrepreneurId ? 'supply' : get().selectedOrderId ? 'demand' : 'none',
    }),
  setControlPanelOpen: (v) => set({ controlPanelOpen: v }),
  setMiniProgramOpen: (v) => set({ miniProgramOpen: v }),
  setHallGuideAnchors: (anchors) => set({ hallGuideAnchors: anchors }),
  setActiveHallSystemId: (id) => set({ activeHallSystemId: id }),
  setTraineePeerMode: (mode) => set({ traineePeerMode: mode }),
  startOrderBreakdown: (orderId) => {
    const order = get().orders.find((o) => o.id === orderId)
    if (!order) return
    set((s) => ({
      orderBreakdowns: {
        ...s.orderBreakdowns,
        [orderId]: {
          ...(s.orderBreakdowns[orderId] ?? idleBreakdown(orderId)),
          status: 'generating',
          summary: '',
          subtasks: [],
          publishedAt: undefined,
        },
      },
    }))
    window.setTimeout(() => {
      const built = buildProjectBreakdown(order)
      set((s) => ({
        orderBreakdowns: {
          ...s.orderBreakdowns,
          [orderId]: built,
        },
      }))
    }, 800)
  },
  publishOrderBreakdown: (orderId) =>
    set((s) => {
      const current = s.orderBreakdowns[orderId]
      if (!current || current.status !== 'review' || current.subtasks.length === 0) return s
      return {
        orderBreakdowns: {
          ...s.orderBreakdowns,
          [orderId]: {
            ...current,
            status: 'published',
            publishedAt: new Date().toISOString(),
          },
        },
      }
    }),
  resetOrderBreakdown: (orderId) =>
    set((s) => ({
      orderBreakdowns: {
        ...s.orderBreakdowns,
        [orderId]: idleBreakdown(orderId),
      },
    })),
  resetHallForSystemSwitch: () =>
    set({
      selectedOrderId: null,
      selectedEntrepreneurId: null,
      foalFocus: false,
      previewPanel: 'none',
      stageMode: 'none',
      activeCaseId: null,
      searchQuery: '',
      highlightedOrderIds: [],
      activeTags: [],
      spectrumHoverTag: null,
      twinTypeFilter: 'all',
      legendCategoryFilter: 'all',
      tempHiddenOrderIds: [],
      tempHiddenEntrepreneurIds: [],
      activeSignedContractId: null,
      enrolledTrainingCourseIds: [],
      traineePeerMode: 'off',
      hallGuideAnchors: { demand: null, supply: null },
    }),

  setPlatform: (d) => set({ platform: d }),
  setOrders: (d) => set({ orders: d }),
  setEntrepreneurs: (d) => set({ entrepreneurs: d }),
  setFulfillments: (d) => set({ fulfillments: d }),
  setMemberProfile: (d) => set({ memberProfile: d }),
  setFulfillmentFlow: (d) => set({ fulfillmentFlow: d }),
  setUnionServices: (d) => set({ unionServices: d }),
  setDashboard: (d) => set({ dashboard: d }),
  setExhibitionCatalog: (d) => set({ exhibitionCatalog: d }),
  setTrainingCourses: (d) => set({ trainingCourses: d }),
  enrollTrainingCourse: (courseId) =>
    set((s) => ({
      enrolledTrainingCourseIds: s.enrolledTrainingCourseIds.includes(courseId)
        ? s.enrolledTrainingCourseIds
        : [...s.enrolledTrainingCourseIds, courseId],
    })),
  addAuditEntry: (entry) =>
    set((s) => ({
      auditEntries: [
        {
          ...entry,
          id: `audit-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...s.auditEntries,
      ].slice(0, 200),
    })),
  addFulfillment: (item) =>
    set((s) => ({
      fulfillments: [item, ...s.fulfillments].slice(0, 20),
    })),
  hideOrderTemporarily: (orderId) =>
    set((s) => ({
      tempHiddenOrderIds: s.tempHiddenOrderIds.includes(orderId)
        ? s.tempHiddenOrderIds
        : [...s.tempHiddenOrderIds, orderId],
    })),
  hideEntrepreneurTemporarily: (entrepreneurId) =>
    set((s) => ({
      tempHiddenEntrepreneurIds: s.tempHiddenEntrepreneurIds.includes(entrepreneurId)
        ? s.tempHiddenEntrepreneurIds
        : [...s.tempHiddenEntrepreneurIds, entrepreneurId],
    })),
  clearTempHiddenOrders: () => set({ tempHiddenOrderIds: [], tempHiddenEntrepreneurIds: [] }),
  addSignedContract: (contract) =>
    set((s) => ({
      signedContracts: [...s.signedContracts, { ...contract, nebulaSlot: 0.5 }].slice(0, 12),
    })),
  seedSignedContracts: (contracts) =>
    set({
      signedContracts: contracts.slice(0, 12),
    }),
  seedCompletedHistoryOrders: (orders) =>
    set({
      completedHistoryOrders: orders,
    }),
  openSignedFulfillment: (contractId) =>
    set({
      activeSignedContractId: contractId,
      stageMode: 'none',
      previewPanel: 'none',
    }),
  closeSignedFulfillment: () => set({ activeSignedContractId: null }),

  isHallIdle: () => {
    const s = get()
    return (
      s.stageMode === 'none' &&
      !s.selectedOrderId &&
      !s.selectedEntrepreneurId &&
      !s.activeCaseId &&
      !s.activeSignedContractId
    )
  },
}))
