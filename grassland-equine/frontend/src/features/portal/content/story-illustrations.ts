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
} satisfies Record<StoryId, ArtDirection>
