/** 再补一层前台实点：每匹马都是档案节点，不是背景星尘。 */

type Sex = '公马' | '母马'
type Group =
  | 'short'
  | 'mid'
  | 'barrel'
  | 'trad'
  | 'endurance'
  | 'gait'
  | 'jump'
  | 'utility'
  | 'milk'
  | 'show'

export interface WaveSpec {
  id: string
  name: string
  sex: Sex
  group: Group
  breed: string
  discipline: string
  category: string
  coat: string
  age: number
  height: number
  origin: string
  stud: string
  place: string
  genes: string[]
}

export interface Band {
  group: Group
  discipline: string
  category: string
  stallions: string[]
  mares: string[]
  anchors: string[]
  pack: string[]
  take: number
}

const CROSS = [
  'g-cat',
  'g-gpx',
  'g-hsp',
  'g-myf',
  'g-mef',
  'g-six',
  'g-igfbp',
  'g-fgf2',
  'g-angpt',
  'g-prk',
  'g-adcy',
  'g-col3',
  'g-eln',
  'g-bgn',
  'g-tnmd',
  'g-esr',
]

const MILK_EXTRA = ['g-csn2', 'g-lpl', 'g-fasn', 'g-prl', 'g-stat5']

const PLACES: [string, string, string][] = [
  ['呼和浩特市', '呼和浩特赛马场', '呼和浩特'],
  ['包头市', '包头黄河马术园', '包头'],
  ['鄂尔多斯市', '康巴什马术园', '鄂尔多斯'],
  ['锡林郭勒盟', '锡林浩特赛马训练点', '锡林浩特'],
  ['呼伦贝尔市', '陈巴尔虎旗牧户马群', '陈旗'],
  ['兴安盟', '科右前旗牧户马群', '科右前旗'],
  ['赤峰市', '赤峰马术俱乐部', '赤峰'],
  ['通辽市', '通辽马术训练中心', '通辽'],
  ['巴彦淖尔市', '河套速度马场', '巴彦淖尔'],
  ['阿拉善盟', '阿拉善左旗牧户马群', '阿左旗'],
  ['乌兰察布市', '四子王旗牧户马群', '四子王旗'],
  ['呼和浩特市', '敕勒川马术俱乐部', '呼和浩特'],
]

const COATS = ['骝毛', '栗毛', '青毛', '黑毛', '黑骝', '兔褐', '青白', '白青']

const BANDS: Band[] = [
  {
    group: 'short',
    discipline: '平地短途',
    category: '赛马',
    stallions: ['飞羽', '破阵', '电光', '疾影', '白驹', '赤焰', '流火', '星芒'],
    mares: ['飞霜', '电掣', '白练', '赤练', '流星', '星桥', '羽光', '阵雨'],
    anchors: ['g-sprint', 'g-fiber'],
    pack: ['g-atp2', 'g-tnnt', 'g-tnni', 'g-tpm', 'g-myh2', 'g-actn2', 'g-des', 'g-myom'],
    take: 2,
  },
  {
    group: 'mid',
    discipline: '平地中距离',
    category: '赛马',
    stallions: ['望川', '承露', '行云', '沐风', '归途', '远征'],
    mares: ['川流', '露华', '云帆', '风信', '途中', '征尘'],
    anchors: ['g-mstnt', 'g-pdk4'],
    pack: ['g-cpt', 'g-pdha', 'g-csyn', 'g-atp5', 'g-tfam', 'g-ace'],
    take: 2,
  },
  {
    group: 'barrel',
    discipline: '绕桶速度赛',
    category: '赛马',
    stallions: ['转灯', '旋风', '急弯', '回身'],
    mares: ['灯花', '风旋', '弯月', '回栏'],
    anchors: ['g-sprint', 'g-tnnc'],
    pack: ['g-capn', 'g-myoz', 'g-casq', 'g-stim'],
    take: 2,
  },
  {
    group: 'trad',
    discipline: '传统赛马',
    category: '赛马',
    stallions: ['牧歌', '原上', '青城', '黑水', '赤坂', '白音', '呼兰', '扎木'],
    mares: ['歌谣', '草原', '城南', '水湄', '坂上', '音素', '兰舟', '木兰'],
    anchors: ['g-o2', 'g-heart'],
    pack: ['g-il10', 'g-ifng', 'g-defb', 'g-cd14', 'g-bdnf', 'g-maoa', 'g-htr', 'g-grid'],
    take: 2,
  },
  {
    group: 'endurance',
    discipline: '草原耐力',
    category: '赛马',
    stallions: ['长河', '大漠', '风沙', '雪路', '晨牧', '夜路', '北风', '南泉'],
    mares: ['河湾', '漠北', '沙梁', '路远', '牧归', '路灯', '风口', '泉眼'],
    anchors: ['g-ppara', 'g-hif'],
    pack: ['g-ucp', 'g-nrf', 'g-sirt', 'g-pparg', 'g-adrb', 'g-myh7', 'g-edn', 'g-il6'],
    take: 2,
  },
  {
    group: 'gait',
    discipline: '传统走马',
    category: '赛马',
    stallions: ['碎步', '安步', '行板', '慢板', '踏雪', '铃音'],
    mares: ['步摇', '缓行', '匀步', '雪踏', '音铃', '板桥'],
    anchors: ['g-gait', 'g-mind'],
    pack: ['g-chrn', 'g-kcn', 'g-scn', 'g-reln', 'g-dab', 'g-grid'],
    take: 2,
  },
  {
    group: 'jump',
    discipline: '场地障碍',
    category: '赛马',
    stallions: ['过障', '腾跃', '飞栏', '越涧', '抬膝', '展肩'],
    mares: ['障外', '跃马', '栏影', '涧声', '膝行', '肩平'],
    anchors: ['g-frame', 'g-tendon'],
    pack: ['g-ncapg', 'g-igf1', 'g-col2', 'g-dcn', 'g-scx', 'g-sox9'],
    take: 2,
  },
  {
    group: 'utility',
    discipline: '挽乘兼用',
    category: '役用马',
    stallions: ['驾辕', '挽具', '车辕', '套犁', '耕云'],
    mares: [],
    anchors: ['g-frame', 'g-ghr'],
    pack: ['g-gh1', 'g-acan'],
    take: 2,
  },
  {
    group: 'milk',
    discipline: '乳用性能',
    category: '乳用马',
    stallions: [],
    mares: ['乳香', '酪白', '酥酪', '奶花', '浆果'],
    anchors: ['g-milk', 'g-frame'],
    pack: MILK_EXTRA,
    take: 5,
  },
  {
    group: 'show',
    discipline: '盛装展示',
    category: '礼仪马',
    stallions: ['礼宾', '绶带', '金冠', '银饰', '华盖'],
    mares: ['宾礼', '带绶', '冠玉', '饰金', '盖华'],
    anchors: ['g-sheen', 'g-frame'],
    pack: ['g-dun', 'g-silver', 'g-champ', 'g-mitf', 'g-pax3'],
    take: 2,
  },
]

function coatOf(group: Group, index: number): string {
  if (group === 'show' && index % 5 === 0) return '金银棕'
  if (group === 'show' && index % 5 === 1) return '银骢'
  if (group === 'gait' && index % 3 === 0) return '青白'
  return COATS[index % COATS.length]!
}

function bodyOf(group: Group, index: number): { breed: string; height: number } {
  const pick = (breed: string, lo: number, hi: number) => ({
    breed,
    height: lo + ((index * 3) % (hi - lo + 1)),
  })
  if (group === 'short') return index % 2 === 0 ? pick('纯血马', 158, 168) : pick('阿拉伯马', 148, 154)
  if (group === 'mid') return pick('纯血马', 162, 170)
  if (group === 'barrel') return pick('夸特马', 150, 158)
  if (group === 'gait') return index % 2 === 0 ? pick('乌珠穆沁走马', 141, 150) : pick('百岔铁蹄马', 142, 152)
  if (group === 'jump') return pick('温血马', 164, 172)
  if (group === 'utility') return pick('三河马', 150, 158)
  if (group === 'milk') return index % 2 === 0 ? pick('蒙古马', 136, 144) : pick('三河马', 150, 156)
  if (group === 'show') return index % 2 === 0 ? pick('阿哈尔捷金马', 152, 160) : pick('阿拉伯马', 148, 154)
  return pick('蒙古马', 136, 146)
}

function genesOf(band: Band, index: number, globalIndex: number): string[] {
  const genes = [...band.anchors]
  for (let k = 0; k < band.take; k++) genes.push(band.pack[(index + k) % band.pack.length]!)
  genes.push(CROSS[globalIndex % CROSS.length]!)
  if (band.group === 'show') genes.push(index % 2 === 0 ? 'g-tyrp' : 'g-kitlg')
  return [...new Set(genes)]
}

export function buildNamedWave(
  idPrefix: string,
  bands: Band[],
): { specs: WaveSpec[]; pairs: [string, string][] } {
  const specs: WaveSpec[] = []
  const pairs: [string, string][] = []
  let globalIndex = 0

  for (const band of bands) {
    const made: { id: string; sex: Sex }[] = []
    const names: [Sex, string][] = [
      ...band.stallions.map((name) => ['公马', name] as [Sex, string]),
      ...band.mares.map((name) => ['母马', name] as [Sex, string]),
    ]
    names.forEach(([sex, name], index) => {
      const place = PLACES[(globalIndex + index) % PLACES.length]!
      const body = bodyOf(band.group, index)
      const id = `${idPrefix}-${band.group}-${sex === '公马' ? 's' : 'm'}${index}`
      specs.push({
        id,
        name,
        sex,
        group: band.group,
        breed: body.breed,
        discipline: band.discipline,
        category: band.category,
        coat: coatOf(band.group, index),
        age: 5 + (index % 8),
        height: body.height,
        origin: place[0],
        stud: place[1],
        place: place[2],
        genes: genesOf(band, index, globalIndex),
      })
      made.push({ id, sex })
      globalIndex += 1
    })
    const sires = made.filter((h) => h.sex === '公马')
    const dams = made.filter((h) => h.sex === '母马')
    if (sires.length === 0 || dams.length === 0 || sires.length !== dams.length) continue
    sires.forEach((sire, i) => {
      pairs.push([sire.id, dams[i]!.id])
      pairs.push([sire.id, dams[(i + 1) % dams.length]!.id])
    })
  }

  const utilitySires = specs.filter((s) => s.group === 'utility')
  const milkDams = specs.filter((s) => s.group === 'milk')
  utilitySires.forEach((sire, i) => {
    pairs.push([sire.id, milkDams[i]!.id])
    pairs.push([sire.id, milkDams[(i + 1) % milkDams.length]!.id])
  })

  return { specs, pairs }
}

export function buildDenseWave(): { specs: WaveSpec[]; pairs: [string, string][] } {
  return buildNamedWave('h4', BANDS)
}
