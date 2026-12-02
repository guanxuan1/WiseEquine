/** 一格影像。 */
export interface SunflowerGalleryPlate {
  /** 图片键，同时用于取文件与查图注。 */
  key: string
  /** 图注主句。 */
  title: string
  /** 图注时间码，对应门户影片中的位置。 */
  time: string
  /** 替代文字，写画面里实际有的内容。 */
  alt: string
  /** 该格在照片带里的排布序号，决定宽度与高低错落。 */
  variant: 0 | 1 | 2 | 3
}

/**
 * 草原影像手记的一组照片。
 * 图注时间码对应门户影片 `media.film`（`grassland-film.mp4`）中的位置，
 * 顺序按影片推进：牧群、侧脸、白马、疾驰、现场记录、牵马、采食、梳理、落蹄。
 */
export const sunflowerGalleryPlates: SunflowerGalleryPlate[] = [
  { key: 'meadow', title: '林间牧群', time: '00:00.55', alt: '山坡与林带间散布的马群', variant: 0 },
  { key: 'bridle', title: '马的侧脸', time: '00:03.65', alt: '棕色马的眼睛与笼头近景', variant: 1 },
  { key: 'white-herd', title: '草原白马', time: '00:06.25', alt: '白马回望，远处有低头吃草的同伴', variant: 2 },
  { key: 'gallop', title: '旷野疾驰', time: '00:13.70', alt: '扬起鬃毛的马向前奔跑', variant: 3 },
  { key: 'field-check', title: '现场记录', time: '00:17.65', alt: '工作人员用量尺记录马匹体貌', variant: 0 },
  { key: 'paddock', title: '牵马入场', time: '00:19.80', alt: '工作人员牵着马走过围栏', variant: 1 },
  { key: 'grazing', title: '水草间', time: '00:22.45', alt: '几匹马在开满小花的草场上低头采食', variant: 2 },
  { key: 'mare-foal', title: '母马与幼驹', time: '00:24.95', alt: '一匹成年马与幼驹相互靠近', variant: 3 },
  { key: 'grooming', title: '梳理被毛', time: '00:26.65', alt: '手持刷具顺着马背梳理被毛', variant: 0 },
  { key: 'hooves', title: '落蹄', time: '00:40.15', alt: '逆光中马蹄踏过草尖', variant: 1 },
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

/** 取景焦点：不同格的主体落点，避免裁切后只剩空景。 */
const focus: Record<string, string> = {
  meadow: 'center 46%',
  bridle: 'center 42%',
  'white-herd': 'center 40%',
  gallop: 'center 45%',
  'field-check': 'center 44%',
  paddock: 'center 46%',
  grazing: 'center 52%',
  'mare-foal': 'center 44%',
  grooming: 'center 46%',
  hooves: 'center 50%',
}

/**
 * 照片带用的图片地址。
 * 图片放在 public/media 下，文件名与影片时间码一致。
 */
export function galleryPhoto(key: string) {
  return `/media/${key}.webp`
}

/** 该格的取景焦点。 */
export function galleryFocus(key: string) {
  return focus[key] ?? 'center'
}
