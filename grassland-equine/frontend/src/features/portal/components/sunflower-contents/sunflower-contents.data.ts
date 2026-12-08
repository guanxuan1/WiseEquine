import { media } from '../../content/home'
import { stories } from '../../content/stories'
import { illustrations, type Photograph } from '../../content/story-illustrations'
import type { StorySection, StorySource } from '../../content/stories'

/** 太阳花马专题各章节在“篇内目录”墙上的短名与分类。 */
export interface ContentsEntry {
  id: string
  /** 卡片上的一句分类。 */
  kind: string
  /** 标签栏与卡片上的短名。 */
  label: string
  /** 巨型标题的前半句。 */
  lead: string
  /** 巨型标题里用渐变强调的后半句。 */
  accent: string
  /** 大字下面的一句注解，可空。 */
  note?: string
  /** 仅第一章有英文名。 */
  english?: string
  /** 卡片里的照片。 */
  photo: string
  alt: string
  /** 照片取景焦点，背景铺开时按此取景。 */
  focus: string
}

/** 详情窗口里一整章的阅读材料：章节原文与它引用的资料出处。 */
export interface ContentsChapter {
  /** 章节 id，与正文的锚点一致。 */
  id: string
  /** 卡片上的一句分类。 */
  kind: string
  /** 标签栏与卡片上的短名。 */
  label: string
  /** 巨型标题的前半句。 */
  lead: string
  /** 巨型标题里用渐变强调的后半句。 */
  accent: string
  /** 大字下面的一句注解，可空。 */
  note?: string
  /** 仅第一章有英文名。 */
  english?: string
  /** 章节标题，正文里的全名。 */
  title: string
  /** 章节的时间或地点标注，可空。 */
  period?: string
  /** 卡片与窗口里的照片。 */
  photo: string
  alt: string
  /** 照片取景焦点，背景铺开时按此取景。 */
  focus: string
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
  /** 各章正文。 */
  chapters: ContentsChapter[]
}

const entryTable: ContentsEntry[] = [
  {
    id: 'pasture-mark', kind: '名字', label: '名字来历',
    lead: '白音锡勒的', accent: '太阳花马',
    english: 'Sunflower Horses',
    note: '从一枚太阳花印记，到一万米草场测试',
    photo: media.mareFoal, alt: '草地上的母马低头，幼驹贴近它的额头',
    focus: '50% 45%',
  },
  {
    id: 'selection', kind: '选育', label: '选育目标',
    lead: '既要适应草场生活，', accent: '又要跑得远',
    photo: media.fieldRace, alt: '草场上一列骑手向右奔跑，马与马之间留着间距',
    focus: '55% 45%',
  },
  {
    id: 'auction', kind: '交易', label: '秋拍',
    lead: '142匹上拍，', accent: '50匹成交',
    photo: media.marketCatalogue, alt: '围栏旁的买家翻看图册，被牵出的马站在一旁',
    focus: '52% 50%',
  },
  {
    id: 'race-plan', kind: '赛程', label: '赛程方案',
    lead: '三岁马跑3400米；', accent: '一万米另有项目',
    photo: media.racing, alt: '草地上，两名骑手俯身前倾，马匹并行向右',
    focus: '55% 45%',
  },
  {
    id: 'research-yard', kind: '研究', label: '科技小院',
    lead: '2025年，锡林郭勒', accent: '太阳花马科技小院',
    photo: media.fieldStudy, alt: '围栏旁，两名工作人员为栗色马测量体尺',
    focus: '55% 48%',
  },
  {
    id: 'winter-herd', kind: '走访', label: '选马的人',
    lead: '雪地里近百匹马，', accent: '来买马驹的人',
    photo: media.winterHerd, alt: '覆雪草地上的马群，近处一匹白马朝向镜头',
    focus: '52% 46%',
  },
  {
    id: 'breeding-partnership', kind: '合作', label: '跨场配种',
    lead: '种公马连接', accent: '两处牧场',
    photo: media.studYard, alt: '马场围栏旁，两名牧人陪一匹深色马走过',
    focus: '54% 45%',
  },
  {
    id: 'ten-kilometres', kind: '测试', label: '一万米',
    lead: '在阿巴嘎旗，', accent: '跑完一万米',
    photo: media.hoof, alt: '低机位拍摄的落地蹄部与草籽',
    focus: '50% 50%',
  },
  {
    id: 'ancestry-study', kind: '研究', label: '祖源线索',
    lead: '31匹太阳花马留下的', accent: '祖源线索',
    photo: media.bloodline, alt: '侧光中的栗色马眼、鬃毛与皮革笼头',
    focus: '52% 46%',
  },
  {
    id: 'khan-registry', kind: '登记', label: '幼驹登记',
    lead: '可汗御马苑', accent: '登记26匹',
    note: '25匹幼驹与1匹种母马',
    photo: media.studYard, alt: '马场围栏旁，两名牧人陪一匹深色马走过',
    focus: '54% 45%',
  },
  {
    id: 'khan-trade', kind: '交易', label: '并列入市',
    lead: '两家种马场合计', accent: '成交127匹',
    note: '可汗御马苑与太阳花马场同场转让',
    photo: media.pastureHandover, alt: '草场交接处，牵马人把马匹交给对方',
    focus: '52% 48%',
  },
  {
    id: 'khan-award', kind: '表彰', label: '优秀育马者',
    lead: '2020年度', accent: '优秀育马者',
    photo: media.fieldStudy, alt: '围栏旁，两名工作人员为栗色马测量体尺',
    focus: '55% 48%',
  },
  {
    id: 'khan-breeds', kind: '样本', label: '品种采样',
    lead: '论文表里写下的', accent: '采样地',
    note: '设特兰与克莱斯戴尔各5匹',
    photo: media.bloodline, alt: '侧光中的栗色马眼、鬃毛与皮革笼头',
    focus: '52% 46%',
  },
  {
    id: 'khan-farrier', kind: '认证', label: '钉蹄考核',
    lead: '现场考核，', accent: '7人通过',
    photo: media.hoof, alt: '低机位拍摄的落地蹄部与草籽',
    focus: '50% 50%',
  },
  {
    id: 'khan-progeny', kind: '赛绩', label: '后代赛绩',
    lead: '旭日噶的后代', accent: '赢下1800米',
    note: 'Whip Rule · 东风快递',
    photo: media.racing, alt: '草地上，两名骑手俯身前倾，马匹并行向右',
    focus: '55% 45%',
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
    lead: entry.lead,
    accent: entry.accent,
    note: entry.note,
    english: entry.english,
    title: section?.title ?? entry.label,
    period: section?.period,
    // 章节自带插图时优先用插图，否则退回目录卡片上的照片。
    photo: plate?.src ?? entry.photo,
    alt: plate?.alt ?? entry.alt,
    focus: entry.focus,
    body: section?.body ?? [],
    entries: section?.entries,
    sources,
  }
}

/** 各章的阅读材料，顺序与卡片墙一致。 */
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
