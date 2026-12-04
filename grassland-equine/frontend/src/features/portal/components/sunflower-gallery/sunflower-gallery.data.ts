import { media } from '../../content/home'

/** 一格影像。 */
export interface SunflowerGalleryPlate {
  /** 图片键，同时用于取文件与查图注。 */
  key: string
  /** 图注主句。 */
  title: string
  /** 替代文字，写画面里实际有的内容。 */
  alt: string
  /** 该格在照片带里的排布序号，决定宽度与高低错落。 */
  variant: 0 | 1 | 2 | 3
}

/**
 * 草原影像手记的一组照片。
 *
 * 这一节原先用参考站的同一批草原素材讲通用画面，与太阳花马专题自身的内容脱节。
 * 改为就地取材本专题已有的画面与主题：每一格都对应专题里真实的一章或一段实践，
 * 读者顺带看过去就能知道这匹马从哪来、经过什么、去了哪里。
 *
 * 图注只写画面里的动作，不加时间码。
 * 画面为创作图的地方按项目惯例标为「场景示意」，不作个体身份的凭据。
 */
export const sunflowerGalleryPlates: SunflowerGalleryPlate[] = [
  {
    key: 'pasture-mark',
    title: '太阳花印记',
    alt: '草地上的母马低头，幼驹贴近它的额头',
    variant: 0,
  },
  {
    key: 'ancestry-study',
    title: '鬃毛与毛色',
    alt: '侧光中的栗色马眼、鬃毛与皮革笼头',
    variant: 1,
  },
  {
    key: 'research-yard',
    title: '体尺记录',
    alt: '围栏旁，两名工作人员为栗色马测量体尺',
    variant: 2,
  },
  {
    key: 'selection',
    title: '草场上的骑乘',
    alt: '草场上一列骑手向右奔跑，马与马之间留着间距',
    variant: 3,
  },
  {
    key: 'breeding-partnership',
    title: '牵马出栏',
    alt: '马场围栏旁，两名牧人陪一匹深色马走过',
    variant: 0,
  },
  {
    key: 'race-plan',
    title: '两马并行',
    alt: '草地上，两名骑手俯身前倾，马匹并行向右',
    variant: 1,
  },
  {
    key: 'winter-herd',
    title: '雪地里的马群',
    alt: '覆雪草地上的马群，近处一匹白马朝向镜头',
    variant: 2,
  },
  {
    key: 'daily-care',
    title: '梳鬃',
    alt: '牧人手握木刷，沿着栗色马颈梳理鬃毛',
    variant: 3,
  },
  {
    key: 'auction',
    title: '围栏边看马',
    alt: '围栏内的马和买家手中翻开的图册',
    variant: 0,
  },
  {
    key: 'ten-kilometres',
    title: '落地的一蹄',
    alt: '低机位拍摄的落地蹄部与草籽',
    variant: 1,
  },
]

/** 照片带里插在第三格前的通栏标题。 */
export const sunflowerGalleryNote = {
  first: '草原',
  second: '影像手记',
}

/**
 * 宣言区的背景照片。
 * 这一张原先作影像档案的封面，档案一节撤下后转作宣言的背景，
 * 满幅铺开并压暗，标题仍落在上半幅的净空里。
 */
export const sunflowerGalleryCover = {
  src: '/media/dusk.webp',
  alt: '落日下牧人与马群的剪影',
}

/** 背景照片的取景焦点，主体压在画面下缘，给标题让出上半幅。 */
export const sunflowerGalleryCoverFocus = 'center 62%'

/**
 * 每一格用的图片。
 * 全部取自本专题已在使用的公开素材，不新增图片文件。
 */
const photo: Record<string, string> = {
  'pasture-mark': media.mareFoal,
  'ancestry-study': media.bloodline,
  'research-yard': media.fieldStudy,
  selection: media.fieldRace,
  'breeding-partnership': media.studYard,
  'race-plan': media.racing,
  'winter-herd': media.winterHerd,
  'daily-care': media.dailyCare,
  auction: media.marketCatalogue,
  'ten-kilometres': media.hoof,
}

/**
 * 取景焦点：不同格的主体落点，避免裁切后只剩空景。
 * 数值沿用该图在本专题其他位置的取景登记。
 */
const focus: Record<string, string> = {
  'pasture-mark': '50% 45%',
  'ancestry-study': '52% 46%',
  'research-yard': '55% 48%',
  selection: '55% 45%',
  'breeding-partnership': '54% 45%',
  'race-plan': '55% 45%',
  'winter-herd': '52% 46%',
  'daily-care': 'center 50%',
  auction: '52% 50%',
  'ten-kilometres': '50% 50%',
}

/** 该格用的图片地址。 */
export function galleryPhoto(key: string) {
  return photo[key] ?? '/media/dusk.webp'
}

/** 该格的取景焦点。 */
export function galleryFocus(key: string) {
  return focus[key] ?? 'center'
}
