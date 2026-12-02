/** 一组影像对照：两个场景并列，打开后逐张比对。 */
export interface SunflowerArchiveRecord {
  /** 组名。 */
  name: string
  /** 分类。 */
  type: string
  /** 第一张图的键。 */
  first: string
  /** 第二张图的键。 */
  second: string
}

/** 影像档案里的八组对照，顺序按场景从日常到产业。 */
export const sunflowerArchiveRecords: SunflowerArchiveRecord[] = [
  { name: '马群观察', type: '放牧', first: 'white-herd', second: 'grazing' },
  { name: '母马与幼驹', type: '繁育', first: 'mare-foal', second: 'meadow' },
  { name: '现场体尺', type: '记录', first: 'field-check', second: 'measuring' },
  { name: '日常照护', type: '养护', first: 'grooming', second: 'paddock' },
  { name: '运动步态', type: '运动', first: 'gallop', second: 'hooves' },
  { name: '草原竞跑', type: '赛事', first: 'riders', second: 'race-close' },
  { name: '展示与交接', type: '流通', first: 'presentation', second: 'handover' },
  { name: '产业场景', type: '产业', first: 'milk', second: 'market' },
]

/** 每张图的图注：主句、时间码与替代文字。 */
export interface SunflowerArchiveShot {
  title: string
  time: string
  alt: string
}

/** 影像档案用到的全部图注。 */
export const sunflowerArchiveShots: Record<string, SunflowerArchiveShot> = {
  meadow: { title: '林间牧群', time: '00:00.55', alt: '山坡与林带间散布的马群' },
  bridle: { title: '马的侧脸', time: '00:03.65', alt: '棕色马的眼睛与笼头近景' },
  'white-herd': { title: '草原白马', time: '00:06.25', alt: '白马回望，远处有低头吃草的同伴' },
  gallop: { title: '旷野疾驰', time: '00:13.70', alt: '扬起鬃毛的马向前奔跑' },
  'field-check': { title: '现场记录', time: '00:17.65', alt: '工作人员用量尺记录马匹体貌' },
  paddock: { title: '牵马入场', time: '00:19.80', alt: '工作人员牵着马走过围栏' },
  grazing: { title: '水草间', time: '00:22.45', alt: '几匹马在开满小花的草场上低头采食' },
  'mare-foal': { title: '母马与幼驹', time: '00:24.95', alt: '一匹成年马与幼驹相互靠近' },
  grooming: { title: '梳理被毛', time: '00:26.65', alt: '手持刷具顺着马背梳理被毛' },
  measuring: { title: '测量体尺', time: '00:29.45', alt: '工作人员用木质量尺比对马匹身高' },
  handover: { title: '交接记录', time: '00:30.45', alt: '两人在马匹旁交接纸质资料' },
  riders: { title: '草原骑行', time: '00:31.55', alt: '数名骑手并行穿过草原' },
  'race-close': { title: '骑手近景', time: '00:33.65', alt: '骑手俯身跟随马匹疾驰' },
  hooves: { title: '落蹄', time: '00:40.15', alt: '逆光中马蹄踏过草尖' },
  dusk: { title: '暮归', time: '00:43.75', alt: '落日下牧人与马群的剪影' },
  presentation: { title: '牵引展示', time: '00:49.65', alt: '牵马人在围栏内展示马匹站姿' },
  milk: { title: '马奶加工', time: '00:53.95', alt: '奶液倒入金属容器的加工画面' },
  market: { title: '马场展示', time: '00:55.85', alt: '站立的马匹与牵马人' },
}

/** 档案章节的引言。 */
export const sunflowerArchiveLede = '打开一组影像，对照不同场景。每张图注标出了该画面在门户影片中的时间。'

/** 档案章节的封面标题。 */
export const sunflowerArchiveTitle = { first: '草原', second: '影像档案' }

/** 档案章节的封面图。 */
export const sunflowerArchiveCover = {
  src: '/media/dusk.webp',
  alt: '落日下牧人与马群的剪影',
}

/**
 * 影像档案用的图片地址。
 * 图片放在 public/media 下，与草原影像手记共用同一份文件。
 */
export function archivePhoto(key: string) {
  return `/media/${key}.webp`
}
