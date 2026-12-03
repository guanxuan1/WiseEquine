/** OPC 展厅主题素材（public/media/scenes/themes） */

const U = '/media/scenes/themes/urban-design'
const E = '/media/scenes/themes/exhibition'
const V = '/media/scenes/themes/event-promo'
const S = '/media/scenes/themes/sculpture'

/** 按业务主题分类的素材池 */
export const THEME_MEDIA = {
  urbanDesign: {
    label: '城市设计',
    images: [
      `${U}/city-plan-01.jpg`,
      `${U}/city-plan-02.jpg`,
      `${U}/city-plan-competition.jpg`,
    ],
  },
  exhibition: {
    label: '展厅设计',
    images: [
      `${E}/culture-wall.jpg`,
      `${E}/exhibition-booth.jpg`,
      `${E}/exhibition-stand-01.jpg`,
    ],
  },
  eventPromo: {
    label: '活动宣传',
    images: [
      `${V}/event-promo-01.jpg`,
      `${V}/event-promo-02.jpg`,
      `${V}/event-promo-03.jpg`,
    ],
  },
  sculpture: {
    label: '雕塑设计',
    images: [
      `${S}/sculpture-01.png`,
      `${S}/sculpture-02.png`,
      `${S}/sculpture-03.png`,
    ],
  },
} as const

/** 语义化场景键 → 主题素材（供订单孪生 / 历史订单 / OPC 案例复用） */
export const OPC_SCENES = {
  // 雕塑设计
  courtyard: `${S}/sculpture-01.png`,
  plaza: `${S}/sculpture-02.png`,
  sculptureConcept: `${S}/sculpture-03.png`,

  // 活动宣传
  govBuilding: `${V}/event-promo-01.jpg`,
  governmentHall: `${V}/event-promo-02.jpg`,
  videoCamera: `${V}/event-promo-03.jpg`,
  eventLive: `${V}/event-promo-01.jpg`,
  mediaStudio: `${V}/event-promo-02.jpg`,
  conventionCenter: `${V}/event-promo-03.jpg`,
  eventStage: `${V}/event-promo-01.jpg`,
  teamMeeting: `${V}/event-promo-02.jpg`,
  meetingRoom: `${V}/event-promo-03.jpg`,

  // 展厅设计
  brandWorkshop: `${E}/culture-wall.jpg`,
  brandStudio: `${E}/exhibition-booth.jpg`,
  exhibitionBooth: `${E}/exhibition-booth.jpg`,
  brandMinimal: `${E}/exhibition-stand-01.jpg`,
  mallAtrium: `${E}/exhibition-stand-01.jpg`,
  signageFacade: `${E}/culture-wall.jpg`,
  mallLobby: `${E}/exhibition-booth.jpg`,

  // 城市设计
  civicPlaza: `${U}/city-plan-01.jpg`,
  urbanPlaza: `${U}/city-plan-02.jpg`,
  citySkyline: `${U}/city-plan-competition.jpg`,
  techOffice: `${U}/city-plan-02.jpg`,
  skyscraperFacade: `${U}/city-plan-competition.jpg`,
  officeModern: `${U}/city-plan-01.jpg`,
  analyticsDesk: `${U}/city-plan-02.jpg`,
  clientProposal: `${U}/city-plan-competition.jpg`,
  brandColors: `${U}/city-plan-01.jpg`,
  brandLogo: `${U}/city-plan-02.jpg`,
  brandNotes: `${U}/city-plan-competition.jpg`,
  brandOffice: `${U}/city-plan-01.jpg`,
  brandDigital: `${U}/city-plan-competition.jpg`,
  cityNight: `${U}/city-plan-competition.jpg`,
  conferenceHall: `${V}/event-promo-01.jpg`,
} as const

export const ALL_THEME_IMAGES = [
  ...THEME_MEDIA.urbanDesign.images,
  ...THEME_MEDIA.exhibition.images,
  ...THEME_MEDIA.eventPromo.images,
  ...THEME_MEDIA.sculpture.images,
] as const

const CV = '/media/cases/themes/city-promo'
const HV = '/media/cases/themes/heritage-promo'

/** 按主题分类的案例视频 */
export const THEME_VIDEOS = {
  cityPromo: {
    label: '城市宣传',
    videos: [
      `${CV}/city-promo-01.mp4`,
      `${CV}/city-promo-02.mp4`,
      `${CV}/city-promo-03.mp4`,
    ],
  },
  heritagePromo: {
    label: '古建宣传片',
    videos: [`${HV}/heritage-promo-01.mp4`],
  },
} as const

export type CaseVideoTheme = keyof typeof THEME_VIDEOS

/** @deprecated use THEME_VIDEOS */
export const OPC_CASE_VIDEOS = [
  ...THEME_VIDEOS.cityPromo.videos,
  ...THEME_VIDEOS.heritagePromo.videos,
] as const

export const OPC_AVATARS = [
  '/media/avatars/avatar-01.png',
  '/media/avatars/avatar-02.png',
  '/media/avatars/avatar-03.png',
  '/media/avatars/avatar-04.png',
  '/media/avatars/avatar-05.png',
  '/media/avatars/avatar-06.png',
  '/media/avatars/avatar-07.png',
  '/media/avatars/avatar-08.png',
  '/media/avatars/avatar-09.png',
  '/media/avatars/avatar-10.png',
] as const

/** ent-001 → 0，ent-010 → 9；其它 ID 稳定哈希 */
export function parseEntrepreneurIndex(entrepreneurId: string): number {
  const m = entrepreneurId.match(/^ent-(\d+)$/)
  if (m) return Math.max(0, parseInt(m[1], 10) - 1)
  return entrepreneurId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 997
}

export function getOpcCaseVideo(
  entrepreneurId: string,
  caseSlot = 0,
  theme: CaseVideoTheme = 'cityPromo',
): string {
  const pool = THEME_VIDEOS[theme].videos
  const idx = (parseEntrepreneurIndex(entrepreneurId) + caseSlot) % pool.length
  return pool[idx]!
}

/** 按主题取视频（轮询） */
export function pickThemeVideo(theme: CaseVideoTheme, index = 0): string {
  const pool = THEME_VIDEOS[theme].videos
  return pool[index % pool.length]!
}

/** 按主题取图（轮询） */
export function pickThemeImage(
  theme: keyof typeof THEME_MEDIA,
  index = 0,
): string {
  const pool = THEME_MEDIA[theme].images
  return pool[index % pool.length]!
}
