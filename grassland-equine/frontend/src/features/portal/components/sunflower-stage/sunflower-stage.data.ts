import { media } from '../../content/home'

/**
 * 开场舞台的素材与文案，逐字照参考站首页的同一处。
 *
 * 参考站首页用的照片是 `film-white.webp`（1264 × 469，白马与远山），
 * 这里改用本项目媒体交付单已登记的 `media.running`
 * （`hero.webp`，1942 × 809，登记身份「草原奔马」）。
 * 两者同为超宽幅横幅，收框时都收成一条横向画幅；
 * 参考站那张白马照在本项目不复用，避免同一张图在门户里出现两次。
 */

/** 场记画面所取用的照片。 */
export interface SunflowerStageImage {
  src: string
  alt: string
  /** 图注主句，写照片里实际有什么。 */
  title: string
  /** 原图尺寸，换算取景框里的裁切比例。 */
  width: number
  height: number
}

export interface SunflowerStageData {
  /** 眉题，英文一行。 */
  kicker: string
  /** 主标题的第一行。 */
  titleLead: string
  /** 主标题的第二行。 */
  titleRest: string
  /** 主标题里着色的那个词。 */
  titleAccent: string
  /** 副题。 */
  deck: string
  /** 居中一行字，标出这一章是什么。 */
  message: string
  /** 漂移大字的第一行，重复八次。 */
  hanRow: string
  /** 漂移大字的第二行，重复八次。 */
  latinRow: string
  /** 落地取景框里的裁切比例，与素材原图一致。 */
  ratio: number
  image: SunflowerStageImage
}

/**
 * 开场舞台：复现参考站首页的贴顶舞台。
 * 一张横幅照片铺满，两行大字在其下漂移，取景框随滚动收成一条横向画幅，
 * 指针划过画面时笔迹把彩色底片一点点带出来。
 */
export const sunflowerStage: SunflowerStageData = {
  kicker: 'SUNFLOWER HORSE',
  titleLead: '让每一匹马，',
  titleRest: '都拥有自己的',
  titleAccent: '数字身份。',
  deck: '以太阳花马为核心，连接品种资源、科学育种、智慧赛事与产业服务。',
  message: '草原场记',
  hanRow: '太阳花马　',
  latinRow: 'SUNFLOWER HORSE　',
  ratio: 1942 / 809,
  image: {
    src: media.running,
    alt: '暮云下的草原上，一匹栗色马侧身腾跃，黑鬃随风向后扬起',
    title: '草原奔马',
    width: 1942,
    height: 809,
  },
}

/** 眉题下的行动按钮：一个进品牌页，一个进数据图谱。 */
export const sunflowerStageActions = [
  {
    label: '了解太阳花马',
    to: '/breeding',
    variant: 'primary' as const,
    arrow: '↗',
  },
  {
    label: '探索马场数据图谱',
    to: '/breeding/pedigree',
    variant: 'secondary' as const,
    arrow: '→',
  },
]
