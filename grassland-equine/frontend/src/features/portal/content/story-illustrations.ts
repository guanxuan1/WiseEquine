import { media } from './home'
import type { StoryId } from './stories'

export interface Photograph {
  src: string
  alt: string
  caption: string
  credit?: string
  width: number
  height: number
}

export interface ArtDirection {
  homeId: string
  homeLabel: string
  cover: Photograph
  plates: Record<string, Photograph>
}

export const illustrations = {
  bloodlines: {
    homeId: 'bloodline',
    homeLabel: '种源与血统',
    cover: { src: media.mareFoal, alt: '草原上，母马低头与幼驹轻触额头', caption: '母马与幼驹', width: 1200, height: 800 },
    plates: {
      ujimchin: { src: media.bloodline, alt: '侧光中的栗色马眼、鬃毛与皮革笼头', caption: '毛色、鬃毛与头部细节', width: 1200, height: 675 },
    },
  },
  sunflower: {
    homeId: 'sunflower',
    homeLabel: '太阳花马',
    cover: { src: media.running, alt: '暮云下的草原上，一匹栗色马侧身腾跃', caption: '草原奔马', width: 1942, height: 809 },
    plates: {
      selection: { src: media.fieldRace, alt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前', caption: '草场上的长途骑乘', width: 1200, height: 800 },
      auction: { src: media.marketCatalogue, alt: '围栏内的马和买家手中翻开的图册', caption: '拍卖场的选马环节', width: 1600, height: 900 },
      'research-yard': { src: media.fieldStudy, alt: '两名工作人员在围栏旁为栗色马测量体尺', caption: '育种场的体尺记录', width: 1520, height: 856 },
      'breeding-partnership': { src: media.studYard, alt: '一名牵马人从草原围栏旁带出一匹戴笼头的马', caption: '育种场牵马出栏', width: 1520, height: 856 },
    },
  },
} satisfies Record<StoryId, ArtDirection>
