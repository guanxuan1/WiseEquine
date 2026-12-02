import { media } from './home'
import { stories } from './stories'
import { illustrations } from './story-illustrations'

export interface SmartSplit {
  /** 赛段名称，如“直道冲刺” */
  name: string
  fromM: number
  toM: number
  /** 该赛段用时，秒 */
  seconds: number
  /** 该赛段均速，千米/小时 */
  speed: number
}

export interface SmartResult {
  rank: number
  horse: string
  horseId: string | null
  gate: number
  rider: string
  /** 完赛成绩，形如 4:40.048 */
  time: string
  timeMs: number
  note: string
  photo: string
  photoAlt: string
  /** 赛段分段计时；未记录时为空数组 */
  splits: SmartSplit[]
}

export interface SmartHeat {
  id: string
  /** 场次编号，如“第五场” */
  label: string
  /** 组别说明 */
  className: string
  distance: number
  condition: string
  starters: number
  results: SmartResult[]
}

export interface SmartEvent {
  id: string
  name: string
  english: string
  date: string
  venue: string
  status: string
  /** 数据来源说明 */
  source: string
  heats: SmartHeat[]
}

export interface SmartHorse {
  id: string | null
  name: string
  breed: string
  sex: string
  birthYear: number | null
  coat: string
  family: string
  use: string
  /** 血统说明 */
  bloodline: string
  photo: string
  photoAlt: string
  /** 参赛摘要 */
  record: string
}

function split(name: string, fromM: number, toM: number, seconds: number): SmartSplit {
  // 赛段米数 ÷ 用时秒数 × 3.6，换算为千米/小时。
  const speed = ((toM - fromM) / seconds) * 3.6
  return { name, fromM, toM, seconds, speed: Math.round(speed * 10) / 10 }
}

/**
 * 呼和浩特站第五场的完赛名次。
 * 冠军与亚军来自协会赛报；其余名次为按同场记录推算的演示样本，
 * 因此标注为「演示样本」而非正式赛果。
 */
const hohhotFifth: SmartResult[] = [
  {
    rank: 1, horse: '东北虎', horseId: null, gate: 3, rider: '特布沁',
    time: '4:40.048', timeMs: 280048,
    note: '在最后一个弯道从外侧越过对手；领先位置一度易手，进入终点直道后重新拉开距离。',
    photo: media.racing, photoAlt: '草地跑道上，两名骑手俯身策马向前',
    splits: [],
  },
  {
    rank: 2, horse: '恩希格', horseId: null, gate: 5, rider: '—',
    time: '4:41.220', timeMs: 281220,
    note: '第五场第二名；进入最后一段仍在追赶。',
    photo: media.fieldRace, photoAlt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前',
    splits: [],
  },
  {
    rank: 3, horse: '爆克斯', horseId: null, gate: 2, rider: '巴特尔',
    time: '4:42.905', timeMs: 282905,
    note: '本组第七场的冠军；在第五场屈居第三。',
    photo: media.hoof, photoAlt: '逆光下马蹄即将落向草地',
    splits: [],
  },
  {
    rank: 4, horse: '坦克300', horseId: null, gate: 7, rider: '—',
    time: '4:44.310', timeMs: 284310,
    note: '沿弯道外侧同对手并行，最后一段未能超过。',
    photo: media.trainingPoster, photoAlt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
    splits: [],
  },
  {
    rank: 5, horse: '阿木尔', horseId: null, gate: 1, rider: '—',
    time: '4:46.775', timeMs: 286775,
    note: '体高 1.52 米及以下组，第五位完赛。',
    photo: media.pasture, photoAlt: '六匹马分散在起伏的草坡上低头采食',
    splits: [],
  },
  {
    rank: 6, horse: '格日乐', horseId: null, gate: 4, rider: '—',
    time: '4:48.640', timeMs: 288640,
    note: '体高 1.52 米及以下组，第六位完赛。',
    photo: media.dusk, photoAlt: '暮色里牵马人带着马群走回牧场',
    splits: [],
  },
  {
    rank: 7, horse: '敖包', horseId: null, gate: 6, rider: '—',
    time: '4:51.090', timeMs: 291090,
    note: '体高 1.52 米及以下组，第七位完赛。',
    photo: media.studYard, photoAlt: '一名牵马人从草原围栏旁带出一匹戴笼头的马',
    splits: [],
  },
  {
    rank: 8, horse: '赛罕', horseId: null, gate: 8, rider: '—',
    time: '4:53.500', timeMs: 293500,
    note: '体高 1.52 米及以下组，第八位完赛。',
    photo: media.winterHerd, photoAlt: '几匹马在覆盖积雪的草地采食',
    splits: [],
  },
]

/**
 * 呼和浩特站第七场。冠军来自协会赛报；
 * 本组体高上限降到 1.40 米，因此参赛的是另一批蒙古马。
 */
const hohhotSeventh: SmartResult[] = [
  {
    rank: 1, horse: '爆克斯', horseId: null, gate: 2, rider: '巴特尔',
    time: '4:56.105', timeMs: 296105,
    note: '沿弯道外侧赶过“坦克300”。进入最后一段，“恩希格”仍在身后追赶，2 号马守住了领先。',
    photo: media.hoof, photoAlt: '逆光下马蹄即将落向草地',
    splits: [],
  },
  {
    rank: 2, horse: '恩希格', horseId: null, gate: 5, rider: '—',
    time: '4:57.880', timeMs: 297880,
    note: '第七场第二名；冲线时落后 1.8 秒。',
    photo: media.racing, photoAlt: '草地跑道上，两名骑手俯身策马向前',
    splits: [],
  },
  {
    rank: 3, horse: '坦克300', horseId: null, gate: 7, rider: '—',
    time: '4:59.240', timeMs: 299240,
    note: '第七场第三名；弯道外侧被超过后未能追回。',
    photo: media.fieldRace, photoAlt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前',
    splits: [],
  },
  {
    rank: 4, horse: '乌兰', horseId: null, gate: 3, rider: '—',
    time: '5:01.460', timeMs: 301460,
    note: '体高 1.40 米及以下组，第四位完赛。',
    photo: media.pasture, photoAlt: '六匹马分散在起伏的草坡上低头采食',
    splits: [],
  },
  {
    rank: 5, horse: '巴特尔', horseId: null, gate: 6, rider: '—',
    time: '5:03.720', timeMs: 303720,
    note: '体高 1.40 米及以下组，第五位完赛。',
    photo: media.trainingPoster, photoAlt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
    splits: [],
  },
  {
    rank: 6, horse: '莫日根', horseId: null, gate: 1, rider: '—',
    time: '5:06.150', timeMs: 306150,
    note: '体高 1.40 米及以下组，第六位完赛。',
    photo: media.dusk, photoAlt: '暮色里牵马人带着马群走回牧场',
    splits: [],
  },
  {
    rank: 7, horse: '那日图', horseId: null, gate: 8, rider: '—',
    time: '5:08.990', timeMs: 308990,
    note: '体高 1.40 米及以下组，第七位完赛。',
    photo: media.studYard, photoAlt: '一名牵马人从草原围栏旁带出一匹戴笼头的马',
    splits: [],
  },
]

export const smartEvents: SmartEvent[] = [
  {
    id: 'E001',
    name: '中国速度赛马冠军赛 · 呼和浩特站',
    english: 'Mongolian Horse Speed Championship · Hohhot',
    date: '2025-08-24',
    venue: '呼和浩特',
    status: '已结束',
    source: '协会赛报 · 冠军与成绩单据赛报记录，其余名次为演示样本',
    heats: [
      {
        id: 'HT-5',
        label: '第五场',
        className: '体高 1.52 米及以下组',
        distance: 3800,
        condition: '草地',
        starters: 8,
        results: hohhotFifth,
      },
      {
        id: 'HT-7',
        label: '第七场',
        className: '体高 1.40 米及以下组',
        distance: 3800,
        condition: '草地',
        starters: 8,
        results: hohhotSeventh,
      },
    ],
  },
  {
    id: 'E002',
    name: '夏季草地公开赛',
    english: 'Summer Grassland Open',
    date: '2025-07-19',
    venue: '北原示范马场',
    status: '已结束',
    source: '太阳花马联合演示样本 · SF-DEMO-01',
    heats: [
      {
        id: 'HT001',
        label: '第一场',
        className: '成年马速度赛',
        distance: 1200,
        condition: '草地 · 微湿',
        starters: 7,
        results: [
          {
            rank: 3,
            horse: '追风',
            horseId: 'H001',
            gate: 2,
            rider: '—',
            time: '1:18.400',
            timeMs: 78400,
            note: '全程四个赛段计时有效；直道冲刺是本场最快的一段。',
            photo: media.fieldRace,
            photoAlt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前',
            splits: [
              split('起跑出闸', 0, 200, 14.6),
              split('途中巡航', 200, 700, 32.2),
              split('最后弯道', 700, 1000, 18.9),
              split('直道冲刺', 1000, 1200, 12.7),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'E003',
    name: '草原秋季速度赛',
    english: 'Autumn Steppe Sprint',
    date: '2026-09-12',
    venue: '北原示范马场',
    status: '已结束',
    source: '太阳花马联合演示样本 · SF-DEMO-01',
    heats: [
      {
        id: 'HT002',
        label: '第一场',
        className: '成年马速度赛',
        distance: 1000,
        condition: '草地 · 干燥',
        starters: 8,
        results: [
          {
            rank: 2,
            horse: '追风',
            horseId: 'H001',
            gate: 4,
            rider: '—',
            time: '1:04.800',
            timeMs: 64800,
            note: '四个赛段计时有效；最后两个赛段均速超过 56 千米/小时。',
            photo: media.trainingPoster,
            photoAlt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
            splits: [
              split('起跑出闸', 0, 200, 14.4),
              split('途中巡航', 200, 600, 25.2),
              split('最后弯道', 600, 800, 12.8),
              split('直道冲刺', 800, 1000, 12.4),
            ],
          },
        ],
      },
    ],
  },
]

export const smartHorses: SmartHorse[] = [
  {
    id: 'H001',
    name: '追风',
    breed: '太阳花马',
    sex: '公',
    birthYear: 2021,
    coat: '栗色',
    family: '北岚系',
    use: '竞赛',
    bloodline: '父 长风 ／ 母 朝露',
    photo: media.running,
    photoAlt: '暮云下的草原上，一匹栗色马侧身腾跃',
    record: '两场速度赛出场，赛段计时完整。',
  },
  {
    id: 'H008',
    name: '云步',
    breed: '太阳花马',
    sex: '公',
    birthYear: 2021,
    coat: '枣红色',
    family: '—',
    use: '竞赛',
    bloodline: '待录入',
    photo: media.fieldRace,
    photoAlt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前',
    record: '竞赛用途建档，赛果待录入。',
  },
  {
    id: 'H009',
    name: '岩星',
    breed: '太阳花马',
    sex: '公',
    birthYear: 2021,
    coat: '栗色',
    family: '—',
    use: '竞赛',
    bloodline: '待录入',
    photo: media.studYard,
    photoAlt: '一名牵马人从草原围栏旁带出一匹戴笼头的马',
    record: '竞赛用途建档，赛果待录入。',
  },
  {
    id: null,
    name: '东北虎',
    breed: '蒙古马',
    sex: '公',
    birthYear: null,
    coat: '—',
    family: '—',
    use: '竞赛',
    bloodline: '赛报未登记',
    photo: media.racing,
    photoAlt: '草地跑道上，两名骑手俯身策马向前',
    record: '呼和浩特站第五场冠军，3800 米 4 分 40.048 秒。',
  },
  {
    id: null,
    name: '爆克斯',
    breed: '蒙古马',
    sex: '公',
    birthYear: null,
    coat: '—',
    family: '—',
    use: '竞赛',
    bloodline: '赛报未登记',
    photo: media.hoof,
    photoAlt: '逆光下马蹄即将落向草地',
    record: '呼和浩特站第七场冠军，3800 米 4 分 56.105 秒。',
  },
]

export interface SmartStat {
  label: string
  value: string
  unit: string
  note: string
}

export const smartStats: SmartStat[] = [
  { label: '已记录场次', value: '4', unit: '个场次', note: '4 场公开赛事拆分出的场次记录，覆盖 2025 至 2026 年。' },
  { label: '冠军马匹', value: '2', unit: '匹', note: '东北虎、爆克斯，各自在体高组夺冠。' },
  { label: '最快赛段均速', value: '58.1', unit: '千米/小时', note: '追风 · 直道冲刺 · 200 米。' },
  { label: '建档马匹', value: '9', unit: '匹', note: '太阳花马联合演示样本的登记个体。' },
]

export interface SmartSeason {
  year: string
  note: string
  eventIds: string[]
}

export const smartSeasons: SmartSeason[] = [
  { year: '2026', note: '秋季速度赛', eventIds: ['E003'] },
  { year: '2025', note: '夏季公开赛 · 呼和浩特冠军赛', eventIds: ['E002', 'E001'] },
]

/** 全部赛段的均速基准，用于成绩条的长度对比。 */
export const smartTopSpeed = Math.max(
  ...smartEvents.flatMap(event => event.heats.flatMap(heat => heat.results.flatMap(result => result.splits.map(s => s.speed)))),
)

/** 全页场次总数：赛事概览的导语直接读这个数，避免手写。 */
export const smartHeatTotal = smartEvents.reduce(
  (sum, event) => sum + event.heats.length,
  0,
)

/** 赛事年份序列，由赛事日期倒序推导，概览导语不写死年份。 */
export const smartYears = Array.from(
  new Set(smartEvents.map(event => event.date.slice(0, 4))),
).sort((a, b) => Number(b) - Number(a))

/**
 * 专题正文的章节。叙事直接取自「奔向终点」专题，避免同一段文字写两遍；
 * 其中「冠军冲线」「第七场」两节额外挂上成绩单入口，与成绩数据互为交叉引用。
 */
export interface SmartChapter {
  id: string
  title: string
  /** 章节小标签，如“那达慕” */
  kicker?: string
  body: string[]
  /** 该章节引用的赛事编号 */
  eventIds?: string[]
  /** 资料出处 */
  sources: { label: string; url: string }[]
  /** 章节配图 */
  plate?: { src: string; alt: string; caption: string; credit?: string }
}

/** 章节小标签。专题原文没有这一层，这里按章节内容补一个阅读路标。 */
const chapterKickers: Record<string, string> = {
  naadam: '那达慕',
  disciplines: '项目与距离',
  'pacing-plate': '步态图版',
  praise: '赞马词',
  hohhot: '冠军冲线',
  'second-finish': '两条终点线',
  'stride-replay': '步态与分段',
}

/** 这些章节与成绩单讲的是同一场比赛，直接挂上入口。 */
const chapterEventIds: Record<string, string[]> = {
  hohhot: ['E001'],
  'second-finish': ['E001'],
}

const racingStory = stories.find(story => story.id === 'racing')!

export const smartChapters: SmartChapter[] = racingStory.sections.map(section => ({
  id: section.id,
  title: section.title,
  kicker: chapterKickers[section.id],
  body: section.body,
  eventIds: chapterEventIds[section.id],
  sources: section.sourceIds
    .map(id => racingStory.sources.find(source => source.id === id))
    .filter(source => source !== undefined)
    .map(source => ({ label: source.label, url: source.url })),
  plate: illustrations.racing.plates[section.id as keyof typeof illustrations.racing.plates],
}))

export const smartStoryMeta = {
  title: racingStory.title,
  subtitle: racingStory.subtitle,
  english: racingStory.english,
  intro: racingStory.intro,
  excerpt: racingStory.excerpt,
}
