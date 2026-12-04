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
            note: '全程四个赛段计时有效；最后弯道是本场最快的一段。',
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
    id: 'E004',
    name: '呼伦贝尔金秋速度赛',
    english: 'Hulunbuir Autumn Speed Race',
    date: '2025-09-06',
    venue: '海拉尔',
    status: '已结束',
    source: '演示样本 · 不对应协会赛报',
    heats: [
      {
        id: 'HT-HL-2',
        label: '第二场',
        className: '体高 1.52 米及以下组',
        distance: 1600,
        condition: '草地 · 干',
        starters: 5,
        results: [
          {
            rank: 1, horse: '恩希格', horseId: null, gate: 3, rider: '—',
            time: '1:56.800', timeMs: 116800,
            note: '演示样本。出闸后沿内栏领跑，不是协会赛报记录。',
            photo: media.racing, photoAlt: '草地跑道上，两名骑手俯身策马向前',
            splits: [],
          },
          {
            rank: 2, horse: '坦克300', horseId: null, gate: 5, rider: '—',
            time: '1:58.240', timeMs: 118240,
            note: '演示样本。最后 200 米仍在追，未能超过。',
            photo: media.trainingPoster, photoAlt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
            splits: [],
          },
          {
            rank: 3, horse: '阿木尔', horseId: null, gate: 1, rider: '—',
            time: '1:59.910', timeMs: 119910,
            note: '演示样本。体高 1.52 米及以下组第三位完赛。',
            photo: media.pasture, photoAlt: '六匹马分散在起伏的草坡上低头采食',
            splits: [],
          },
          {
            rank: 4, horse: '格日乐', horseId: null, gate: 6, rider: '—',
            time: '2:01.450', timeMs: 121450,
            note: '演示样本。体高 1.52 米及以下组第四位完赛。',
            photo: media.dusk, photoAlt: '暮色里牵马人带着马群走回牧场',
            splits: [],
          },
          {
            rank: 5, horse: '赛罕', horseId: null, gate: 2, rider: '—',
            time: '2:03.180', timeMs: 123180,
            note: '演示样本。体高 1.52 米及以下组第五位完赛。',
            photo: media.winterHerd, photoAlt: '几匹马在覆盖积雪的草地采食',
            splits: [],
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
    record: '一场速度赛出场，赛段计时完整。',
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

/** 全页场次总数：赛事概览的导语直接读这个数，避免手写。 */
export const smartHeatTotal = smartEvents.reduce(
  (sum, event) => sum + event.heats.length,
  0,
)

/** 赛事年份序列，由已录入成绩的赛事日期倒序推导。 */
export const smartYears = Array.from(
  new Set(smartEvents.map(event => event.date.slice(0, 4))),
).sort((a, b) => Number(b) - Number(a))

/**
 * 概览导语里的年份跨度。
 * 只有一个年份时直接写「2025 年」，写成「2025 至 2025 年」读起来很别扭。
 */
export const smartYearSpan = smartYears.length > 1
  ? `${smartYears[smartYears.length - 1]} 至 ${smartYears[0]} 年`
  : `${smartYears[0]} 年`

/** 呼和浩特站整场来自协会赛报；出处里的「演示样本」只指同场未公布的名次。 */
const officialEvent = (event: SmartEvent) => event.source.startsWith('协会赛报')

const officialHeatTotal = smartEvents
  .filter(officialEvent)
  .reduce((sum, event) => sum + event.heats.length, 0)

function championNames(sample: boolean) {
  const names: string[] = []
  for (const event of smartEvents) {
    if (officialEvent(event) === sample) continue
    for (const heat of event.heats) {
      const winner = heat.results.find(result => result.rank === 1)
      if (winner && !names.includes(winner.horse)) names.push(winner.horse)
    }
  }
  return names
}

const officialChampions = championNames(false)
const sampleChampions = championNames(true)

function fastestSplit() {
  let best: { speed: number, horse: string, name: string, meters: number } | null = null
  for (const event of smartEvents) {
    for (const heat of event.heats) {
      for (const result of heat.results) {
        for (const piece of result.splits) {
          if (best && piece.speed <= best.speed) continue
          best = {
            speed: piece.speed,
            horse: result.horse,
            name: piece.name,
            meters: piece.toM - piece.fromM,
          }
        }
      }
    }
  }
  return best
}

const fastest = fastestSplit()

export const smartStats: SmartStat[] = [
  {
    label: '已记录场次',
    value: String(smartHeatTotal),
    unit: '个场次',
    note: `${smartHeatTotal} 个场次，拆自 ${smartEvents.length} 场。其中 ${officialHeatTotal} 个场次来自协会赛报，其余为演示样本。`,
  },
  {
    label: '冠军马匹',
    value: String(new Set([...officialChampions, ...sampleChampions]).size),
    unit: '匹',
    note: `赛报：${officialChampions.join('、')}。演示：${sampleChampions.join('、')}。`,
  },
  {
    label: '最快赛段均速',
    value: fastest ? fastest.speed.toFixed(1) : '—',
    unit: '千米/小时',
    note: fastest ? `${fastest.horse} · ${fastest.name} · ${fastest.meters} 米。` : '尚无赛段计时。',
  },
  { label: '建档马匹', value: '9', unit: '匹', note: '太阳花马联合演示样本的登记个体。' },
]

export interface SmartFixture {
  id: string
  date: string
  /** 跨日赛程的结束日，形如 2026-07-06 */
  endDate?: string
  name: string
  venue: string
  status: '已结束' | '待赛' | '报名中'
  /** 已写入成绩档案时指向赛事，日程行可以点进跑姿 */
  eventId?: string
  /** 赛报为可核对的协会记录；报道为公开活动日但本页未录入成绩；演示为模拟日程 */
  origin: '赛报' | '报道' | '演示'
}

/**
 * 赛事日程。已结束且带 eventId 的行与成绩档案是同一场；
 * 其余日期只排日程，不补造名次。
 */
export const smartFixtures: SmartFixture[] = [
  { id: 'F2025-0706', date: '2025-07-06', name: '四子王旗草地邀请赛', venue: '乌兰花', status: '已结束', origin: '演示' },
  { id: 'F2025-0719', date: '2025-07-19', name: '夏季草地公开赛', venue: '北原示范马场', status: '已结束', eventId: 'E002', origin: '演示' },
  { id: 'F2025-0809', date: '2025-08-09', name: '鄂尔多斯草原速度赛', venue: '伊金霍洛', status: '已结束', origin: '演示' },
  { id: 'F2025-0824', date: '2025-08-24', name: '中国速度赛马冠军赛 · 呼和浩特站', venue: '呼和浩特', status: '已结束', eventId: 'E001', origin: '赛报' },
  { id: 'F2025-0906', date: '2025-09-06', name: '呼伦贝尔金秋速度赛', venue: '海拉尔', status: '已结束', eventId: 'E004', origin: '演示' },
  { id: 'F2026-0613', date: '2026-06-13', name: '锡林郭勒那达慕速度赛', venue: '锡林浩特', status: '已结束', origin: '演示' },
  { id: 'F2026-0705', date: '2026-07-05', endDate: '2026-07-06', name: '阿巴嘎旗太阳花马一万米性能测试', venue: '阿巴嘎旗', status: '已结束', origin: '报道' },
  { id: 'F2026-0718', date: '2026-07-18', name: '夏季草地公开赛', venue: '北原示范马场', status: '已结束', origin: '演示' },
  { id: 'F2026-0816', date: '2026-08-16', name: '呼和浩特金秋速度赛', venue: '呼和浩特', status: '已结束', origin: '演示' },
  { id: 'F2027-0612', date: '2027-06-12', name: '锡林郭勒那达慕速度赛', venue: '锡林浩特', status: '报名中', origin: '演示' },
  { id: 'F2027-0717', date: '2027-07-17', name: '夏季草地公开赛', venue: '北原示范马场', status: '待赛', origin: '演示' },
  { id: 'F2027-0821', date: '2027-08-21', name: '呼和浩特速度赛', venue: '呼和浩特', status: '待赛', origin: '演示' },
]

/** 全部赛段的均速基准，用于成绩条的长度对比。 */
export const smartTopSpeed = Math.max(
  ...smartEvents.flatMap(event => event.heats.flatMap(heat => heat.results.flatMap(result => result.splits.map(s => s.speed)))),
)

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
