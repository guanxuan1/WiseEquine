import { media } from '../../content/home'
import { stories } from '../../content/stories'
import { illustrations, type Photograph } from '../../content/story-illustrations'
import type { StorySection, StorySource } from '../../content/stories'

/** 太阳花马专题九个章节在“篇内目录”墙上的短名与分类。 */
export interface ContentsEntry {
  id: string
  /** 卡片上的一句分类。 */
  kind: string
  /** 标签栏与卡片上的短名。 */
  label: string
  /** 卡片里的照片。 */
  photo: string
  alt: string
}

/** 详情窗口里一整章的阅读材料：章节原文与它引用的资料出处。 */
export interface ContentsChapter {
  /** 章节 id，与正文的锚点一致。 */
  id: string
  /** 卡片上的一句分类。 */
  kind: string
  /** 标签栏与卡片上的短名。 */
  label: string
  /** 章节标题，正文里的全名。 */
  title: string
  /** 章节的时间或地点标注，可空。 */
  period?: string
  /** 卡片与窗口里的照片。 */
  photo: string
  alt: string
  /** 章节正文段落。 */
  body: string[]
  /** 条目对照，可空。 */
  entries?: { term: string; detail: string }[]
  /** 该章引用的资料出处。 */
  sources: StorySource[]
}

/**
 * 窗口里第一张“整篇”页签承载的全部正文材料。
 * 九个章节按目录顺序排在一起，连同导语、插图与每章的出处，
 * 读者在窗口里不必再回到页面下方找其余内容。
 */
export interface ContentsArticle {
  /** 专题标题。 */
  title: string
  /** 专题副题。 */
  subtitle: string
  /** 导语，文章开头的整段说明。 */
  intro: string
  /** 封面照片。 */
  cover: { src: string; alt: string; caption: string; width: number; height: number }
  /** 九章正文。 */
  chapters: ContentsChapter[]
}

const entryTable: ContentsEntry[] = [
  {
    id: 'pasture-mark', kind: '名字', label: '名字来历',
    photo: media.mareFoal, alt: '草地上的母马低头，幼驹贴近它的额头',
  },
  {
    id: 'selection', kind: '选育', label: '选育目标',
    photo: media.fieldRace, alt: '草场上一列骑手向右奔跑，马与马之间留着间距',
  },
  {
    id: 'auction', kind: '交易', label: '秋拍',
    photo: media.marketCatalogue, alt: '围栏旁的买家翻看图册，被牵出的马站在一旁',
  },
  {
    id: 'race-plan', kind: '赛程', label: '赛程方案',
    photo: media.racing, alt: '草地上，两名骑手俯身前倾，马匹并行向右',
  },
  {
    id: 'research-yard', kind: '研究', label: '科技小院',
    photo: media.fieldStudy, alt: '围栏旁，两名工作人员为栗色马测量体尺',
  },
  {
    id: 'winter-herd', kind: '走访', label: '选马的人',
    photo: media.winterHerd, alt: '覆雪草地上的马群，近处一匹白马朝向镜头',
  },
  {
    id: 'breeding-partnership', kind: '合作', label: '跨场配种',
    photo: media.studYard, alt: '马场围栏旁，两名牧人陪一匹深色马走过',
  },
  {
    id: 'ten-kilometres', kind: '测试', label: '一万米',
    photo: media.hoof, alt: '低机位拍摄的落地蹄部与草籽',
  },
  {
    id: 'ancestry-study', kind: '研究', label: '祖源线索',
    photo: media.bloodline, alt: '侧光中的栗色马眼、鬃毛与皮革笼头',
  },
]

// 章节原文一律取自专题内容源，这里只做查找与出处解析，不复制正文文字。
const sunflower = stories.find(story => story.id === 'sunflower')
const sourcesById = new Map((sunflower?.sources ?? []).map(source => [source.id, source]))
// 插图按章节 id 索引，取值时按 Record 放宽，避免字面量对象拒绝任意下标。
const plates = (illustrations.sunflower?.plates ?? {}) as Record<string, Photograph | undefined>

function resolveSection(entry: ContentsEntry, section: StorySection | undefined): ContentsChapter {
  const sources = section
    ? section.sourceIds
      .map(sourceId => sourcesById.get(sourceId))
      .filter((source): source is StorySource => Boolean(source))
    : []
  const plate = plates[entry.id]
  return {
    id: entry.id,
    kind: entry.kind,
    label: entry.label,
    title: section?.title ?? entry.label,
    period: section?.period,
    // 章节自带插图时优先用插图，否则退回目录卡片上的照片。
    photo: plate?.src ?? entry.photo,
    alt: plate?.alt ?? entry.alt,
    body: section?.body ?? [],
    entries: section?.entries,
    sources,
  }
}

/** 九章的阅读材料，顺序与卡片墙一致。 */
export const contentsChapters: ContentsChapter[] = entryTable.map(entry =>
  resolveSection(entry, sunflower?.sections.find(section => section.id === entry.id)))

const cover = illustrations.sunflower?.cover

/** 窗口里“整篇”这一页要装下的全部文章内容。 */
export const contentsArticle: ContentsArticle = {
  title: sunflower?.title ?? '白音锡勒的太阳花马',
  subtitle: sunflower?.subtitle ?? '',
  intro: sunflower?.intro ?? '',
  cover: {
    src: cover?.src ?? media.running,
    alt: cover?.alt ?? '',
    caption: cover?.caption ?? '草原奔马',
    width: cover?.width ?? 1942,
    height: cover?.height ?? 809,
  },
  chapters: contentsChapters,
}
