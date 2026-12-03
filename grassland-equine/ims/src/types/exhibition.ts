export type DemandSceneType =
  | 'photo_space'
  | 'courtyard_sculpture'
  | 'plaza_sculpture'
  | 'conference_backdrop'
  | 'brand_showroom'
  | 'gltf_model'
  | 'generic_space'

export type DemandTemplateKey =
  | 'brand_studio'
  | 'event_hall'
  | 'courtyard'
  | 'plaza_sculpture'
  | 'gov_promo'
  | 'tech_office'
  | 'media_studio'
  | 'commercial_space'

export type StageMode = 'none' | 'demand' | 'supply' | 'case'
export type PreviewPanel = 'none' | 'order' | 'opc'
export type TwinPresentationKind = '3d' | 'photo'
export type TwinTypeFilter = 'all' | TwinPresentationKind

export type OrderLegendCategory =
  | 'plaza_3d'
  | 'courtyard_3d'
  | 'showroom_3d'
  | 'gov_photo'
  | 'photo_other'
  | 'supply'

export type LegendCategoryFilter = 'all' | OrderLegendCategory

export interface TwinHotspot {
  x: number
  y: number
  z: number
  size: number
}

export interface PhotoHotspot {
  x: number
  y: number
}

export interface ExplosionLayer {
  id: string
  title: string
  body: string
  offsetX: number
  offsetY: number
}

export interface DemandTwinScene {
  sceneType: DemandSceneType
  title: string
  narrative: string
  templateKey?: DemandTemplateKey
  modelUrl?: string
  heroImageUrl?: string
  photoHotspot?: PhotoHotspot
  hotspot: TwinHotspot
  explosionLayers: ExplosionLayer[]
}

export interface DemandTemplate {
  sceneType: DemandSceneType
  narrative: string
  heroImageUrl: string
  photoHotspot: PhotoHotspot
  hotspot: TwinHotspot
}

export interface ServiceMapNode {
  id: string
  /** 百分比坐标（无 lng/lat 时使用） */
  x?: number
  y?: number
  /** GCJ-02 经度 */
  lng?: number
  /** GCJ-02 纬度 */
  lat?: number
  /** 预设落点 key，见 changchunGeoMap.CHANGCHUN_POI */
  poiKey?: string
  label: string
  caseId: string
  projectTitle?: string
}

export type CaseMediaType = 'video' | 'image' | 'gallery' | 'link'

export interface CaseGalleryItem {
  url: string
  caption?: string
}

export interface InterviewCue {
  atSeconds: number
  speakerLine: string
}

export interface PortfolioCase {
  id: string
  title: string
  subtitle?: string
  cover: string
  /** 展示形式，缺省时按字段自动推断 */
  mediaType?: CaseMediaType
  videoUrl?: string
  imageUrl?: string
  gallery?: string[]
  galleryItems?: CaseGalleryItem[]
  linkUrl?: string
  linkLabel?: string
  longImage?: string
  posterUrl?: string
  interviewCue?: InterviewCue
}

export interface OpcPortfolio {
  avatar?: string
  tagline: string
  mapUrl?: string
  mapRegion?: string
  serviceMap: ServiceMapNode[]
  cases: PortfolioCase[]
}

export interface ExhibitionCatalog {
  demandTwins: Record<string, DemandTwinScene>
  demandTemplates: Record<string, DemandTemplate>
  defaultDemandTwin: DemandTwinScene
  opcPortfolios: Record<string, OpcPortfolio>
  defaultOpcPortfolio: OpcPortfolio
}
