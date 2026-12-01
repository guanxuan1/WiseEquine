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
  pasture: {
    homeId: 'pasture',
    homeLabel: '草原牧养',
    cover: { src: media.pasture, alt: '六匹马分散在起伏的草坡上低头采食', caption: '草坡上的马群', width: 1200, height: 675 },
    plates: {
      'shared-herds': { src: media.dailyCare, alt: '牧人手握木刷，沿着栗色马颈梳理鬃毛', caption: '用木刷梳理马鬃', width: 1200, height: 800 },
      'hay-reserve': { src: media.winterHerd, alt: '几匹马在覆盖积雪的草地采食', caption: '入冬后的放牧环境', width: 1600, height: 900 },
      'mare-dairy': { src: media.mareDairy, alt: '牧场门口，工人将鲜奶汇入收奶罐', caption: '牧场收奶', width: 1600, height: 900 },
      'milk-products': { src: media.dairyProducts, alt: '加工台上的瓶装乳品和装着乳粉的浅盘', caption: '液体乳品与冻干乳粉', width: 1600, height: 900 },
      'auction-ring': { src: media.marketCatalogue, alt: '买家一面看图册，一面观察围栏中的马', caption: '马匹展示与图册核对', width: 1600, height: 900 },
    },
  },
  racing: {
    homeId: 'racing',
    homeLabel: '草原赛场',
    cover: { src: media.fieldRace, alt: '骑手在辽阔的草原上列成一线，策马向右奔跑', caption: '草地上的竞速队伍', width: 1200, height: 800 },
    plates: {
      disciplines: { src: media.raceTack, alt: '木架上放着有使用痕迹的棕色皮鞍与金属马镫', caption: '骑乘鞍具的皮革与马镫', width: 1200, height: 800 },
      'pacing-plate': { src: '/media/pacing-study-1887.webp', alt: '四排连续侧影，一匹带鞍的马从迈步到落蹄，骑手始终居于画面中央', caption: '迈布里奇摄，Pronto 的步态，1887年', credit: '美国国家美术馆藏 · 第591号图版局部', width: 2460, height: 1536 },
      hohhot: { src: media.racing, alt: '草地跑道上，两名骑手俯身策马向前', caption: '骑手与马的冲刺姿态', width: 1200, height: 675 },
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
