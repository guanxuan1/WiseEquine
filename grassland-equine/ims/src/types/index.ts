export type OrderType = 'government' | 'enterprise'
export type OrderStatus =
  | 'pending'
  | 'bidding'
  | 'fulfilling'
  | 'accepted'
  | 'settled'
  | 'cancelled'

export type OrderTag =
  | '政务类'
  | '企业商业'
  | '短视频'
  | '设计'
  | '活动策划'
  | '文案服务'
  | '技术开发'

export interface Order {
  id: string
  title: string
  type: OrderType
  budget: number
  deliveryDays: number
  description: string
  publishUnit: string
  localOnly: boolean
  urgent: boolean
  isNew: boolean
  tags: OrderTag[]
  size: number
  bidEndsAt: string
  status: OrderStatus
  skills: string[]
  /** 培训系统：在培学员姓名（与 publishUnit 单位名区分） */
  traineeName?: string
}

export interface Entrepreneur {
  id: string
  name: string
  region: string
  isLocal: boolean
  skills: string[]
  orderCount: number
  rating: number
  creditScore: number
  tier: '新锐创业者' | '成熟从业者' | '金牌工匠'
  size: number
  avatar?: string
  /** 指定后，光点半径走订单公式，不再按接单量放大 */
  visualRadius?: number
}

export interface PlatformKPI {
  totalEntrepreneurs: number
  quarterlyOrders: number
  localOrderRatio: number
  totalIncome: number
  completedOrders: number
  localPriorityEndsAt: string
  fulfillmentRate: number
  disputeRate: number
  fallbackOrders: number
  avgIncomePerPerson: number
}

export interface FulfillmentItem {
  id: string
  orderTitle: string
  demandParty: string
  supplyParty: string
  stage: string
  progress: number
  matchedAt: string
}

/** 订单签订成功后落在底部星云带的合约节点 */
export interface SignedContract {
  id: string
  orderId: string
  entrepreneurId: string
  orderTitle: string
  demandParty: string
  supplyParty: string
  signedAt: string
  /** 0–1，在底部星云带上的横向位置 */
  nebulaSlot: number
}

/** 历史订单业务分析数据 */
export type HistoryOrderJourneyStep = 'submit' | 'apply' | 'meeting' | 'signed' | 'closed'

export type HistoryAmountTier = 'low' | 'mid' | 'high'

export interface HistoryOrderAnalytics {
  demandIndustry: string
  supplyIndustry: string
  dealCycleDays: number
  dealAmount: number
  amountTier: HistoryAmountTier
  outcome: 'success' | 'failed'
  failureReason?: string
  industryOrderCount: number
  industrySuccessRate: number
  merchantTotalDeals: number
  merchantFailedDeals: number
  merchantRating: number
  merchantIndustry: string
  journeySteps: HistoryOrderJourneyStep[]
  /** 订单需求描述 */
  orderDescription: string
  /** 本单交付清单 */
  deliveryItems: string[]
  /** 行业孪生：需求侧 / OPC 侧场景图 */
  demandSceneUrl: string
  supplySceneUrl: string
  demandSceneLabel: string
  supplySceneLabel: string
  /** 履约图集说明 */
  galleryCaptions: string[]
  /** 行业分析聚合分类（细粒度） */
  analysisIndustry: string
  /** 案例视频（引导线汇入的主视觉） */
  heroVideoUrl: string
  heroPosterUrl: string
  /** 交付实景图集 */
  galleryUrls: string[]
  merchantAvatarUrl: string
}

/** 平台历史已完结订单（独立于当前图谱签订流程） */
export interface CompletedHistoryOrder {
  id: string
  orderTitle: string
  demandParty: string
  supplyParty: string
  completedAt: string
  sourceOrderId?: string
  sourceEntrepreneurId?: string
  analytics: HistoryOrderAnalytics
}

/** 历史星云节点绘制所需字段 */
export type HistoryNebulaNode = Pick<
  CompletedHistoryOrder,
  'id' | 'orderTitle' | 'demandParty' | 'supplyParty'
>

export interface Bid {
  id: string
  orderId: string
  entrepreneurId: string
  name: string
  skills: string[]
  rating: number
  amount: number
  isLocal: boolean
  caseImages: string[]
  createdAt: string
}

export interface CreditRecord {
  score: number
  level: 'high' | 'medium' | 'low'
  additions: { reason: string; points: number }[]
  deductions: { reason: string; points: number }[]
}

export interface MemberProfile {
  id: string
  name: string
  region: string
  skills: string[]
  trainingRecords: { course: string; date: string; certificate: string }[]
  honors: { title: string; image: string }[]
  monthlyOrders: { month: string; count: number; amount: number }[]
  bidHistory: { orderTitle: string; status: 'won' | 'lost'; amount: number }[]
  growthData: { month: string; income: number; orders: number }[]
  recommendedOrders: { id: string; title: string; budget: number; matchScore: number }[]
}

export interface FulfillmentFlow {
  orderId: string
  orderTitle: string
  currentStep: number
  steps: FulfillmentStep[]
  warningDays?: number
  reviews?: { from: string; to: string; score: number; comment: string }[]
  dispute?: { status: string; mediator: string }
}

export interface FulfillmentStep {
  id: string
  title: string
  status: 'pending' | 'active' | 'completed'
  color?: string
  details?: {
    description?: string
    materials?: string[]
    tasks?: { label: string; done?: boolean }[]
    files?: string[]
    modifications?: string[]
    communications?: string[]
    screenshots?: string[]
  }
}

export interface UnionServices {
  registration: { steps: string[]; status: string }
  legalReview: { template: string; risks: string[]; status: string }
  taxAssist: { invoices: number; archived: number }
  priceStandards: { category: string; min: number; max: number; unit: string }[]
  coaching: { totalServices: number; problemsSolved: number; records: { date: string; content: string }[] }
  subsidy: { status: string; progress: number; amount: number }
}

export interface DashboardData {
  regionHeatmap: { name: string; value: number }[]
  industryOrders: { name: string; value: number }[]
  monthlyTrend: { month: string; orders: number; revenue: number }[]
  creditDistribution: { name: string; value: number }[]
  successCases: { name: string; title: string; income: number; image: string }[]
  depositFlow: { stage: string; amount: number; status: string }[]
  roles: { role: string; permissions: string[] }[]
}

export interface AuditEntry {
  id: string
  action: string
  target?: string
  timestamp: string
  page: string
}

export interface MatchEvent {
  orderId: string
  entrepreneurId: string
  progress: number
}

export type ViewMode = 'flat' | 'curved'
export type RegionMode = 'local' | 'national'
