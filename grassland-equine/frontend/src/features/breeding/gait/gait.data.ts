/**
 * 跑姿（步态）分类与示例信号。
 *
 * 全部数值是前端演示样本，用来讲解蹄序与支撑期的关系，
 * 不对应任何一匹马的实测记录。真实接入时按个体编号、
 * 传感器位置与采样率替换。
 */

/** 蹄别。前左、前右、后左、后右。 */
export type LimbId = 'LF' | 'RF' | 'LH' | 'RH'

export type GaitId = 'walk' | 'trot' | 'canter' | 'pace' | 'gallop'

export interface LimbSupport {
  /** 蹄别 */
  limb: LimbId
  /** 支撑期在一整步周期中的区间，单位为周期比例 0–1 */
  spans: [number, number][]
}

/** 步态的原始定义。`duty` 不在这里写死，由落蹄区间派生。 */
interface GaitSpec {
  id: GaitId
  label: string
  english: string
  beats: 2 | 3 | 4
  /**
   * 落蹄按拍分组。每一拍列出这一拍同时落地的蹄别：
   * 快步与顺马每拍两蹄同落，常步与袭步每拍一蹄。
   */
  footfall: LimbId[][]
  /** 同侧步或对侧步 */
  lateral: 'lateral' | 'diagonal'
  /** 是否有领先腿。跑步与袭步有，换领先腿时落蹄序列整体镜像。 */
  leadFlip?: boolean
  /** 每蹄的支撑区间 */
  supports: LimbSupport[]
  /** 腾空带：周期里四蹄全部离地的那一段 */
  suspension?: [number, number][]
  /** 示例步频，步/秒 */
  cadence: number
  /** 示例步长，米 */
  strideLength: number
  /** 读法 */
  note: string
  /** 判定依据 */
  verdict: string
}

/**
 * 跑姿档案。
 *
 * `supports` 是唯一的落蹄真值：支撑区间决定每只蹄什么时候在地上，
 * 腾空带决定什么时候四蹄全离。`duty`（支撑期占周期的比例）由前者派生，
 * 不再单独写死 —— 早先版本把 `duty` 写死，与 `supports` 对不上，
 * 导致同一页里文字说的腾空时间和图上画的不一致。
 */
export interface Gait extends Omit<GaitSpec, 'suspension' | 'leadFlip'> {
  /** 支撑期占周期的比例，由 `supports` 派生 */
  duty: number
  /** 腾空带 */
  suspension: [number, number][]
  /** 是否有领先腿 */
  leadFlip: boolean
}

/** 蹄别在图例中的固定次序。 */
export const limbOrder: LimbId[] = ['LH', 'LF', 'RH', 'RF']

export const limbLabel: Record<LimbId, string> = {
  LH: '后左',
  LF: '前左',
  RH: '后右',
  RF: '前右',
}

/**
 * 各步态的落蹄区间。
 *
 * 数值取自步态生物力学的常用区间：袭步后肢各占 0.31、前肢各占 0.23，
 * 四蹄全离约四分之一周期；跑步中段一对角双蹄同落，腾空约六分之一周期；
 * 快步两拍各占 0.45。
 */
const SPECS: GaitSpec[] = [
  {
    id: 'walk',
    label: '常步',
    english: 'Walk',
    beats: 4,
    footfall: [['LH'], ['LF'], ['RH'], ['RF']],
    lateral: 'lateral',
    supports: [
      { limb: 'LH', spans: [[0, 0.62]] },
      { limb: 'LF', spans: [[0.25, 0.87]] },
      { limb: 'RH', spans: [[0.5, 1], [0, 0.12]] },
      { limb: 'RF', spans: [[0.75, 1], [0, 0.37]] },
    ],
    cadence: 0.95,
    strideLength: 1.75,
    note: '四拍对侧步。每一拍落下一蹄，先后肢、前肢交替，声音是四拍一循环。',
    verdict: '四拍，每拍一蹄，落蹄音数为四。',
  },
  {
    id: 'trot',
    label: '快步',
    english: 'Trot',
    beats: 2,
    footfall: [['LF', 'RH'], ['RF', 'LH']],
    lateral: 'diagonal',
    supports: [
      { limb: 'LF', spans: [[0, 0.45]] },
      { limb: 'RH', spans: [[0, 0.45]] },
      { limb: 'RF', spans: [[0.5, 0.95]] },
      { limb: 'LH', spans: [[0.5, 0.95]] },
    ],
    suspension: [[0.45, 0.5], [0.95, 1]],
    cadence: 1.85,
    strideLength: 2.4,
    note: '两拍对角步。斜对角的两蹄同时落地，前后两对角各占一拍。',
    verdict: '两拍，每拍一对角蹄同时落地。',
  },
  {
    id: 'canter',
    label: '跑步',
    english: 'Canter',
    beats: 3,
    footfall: [['RH'], ['LH', 'RF'], ['LF']],
    lateral: 'diagonal',
    leadFlip: true,
    supports: [
      { limb: 'RH', spans: [[0, 0.38]] },
      { limb: 'LH', spans: [[0.28, 0.66]] },
      { limb: 'RF', spans: [[0.28, 0.66]] },
      { limb: 'LF', spans: [[0.56, 0.84]] },
    ],
    suspension: [[0.84, 1]],
    cadence: 2.15,
    strideLength: 3.1,
    note: '三拍。中段为一对角双蹄同落，前后各一蹄单独落地。',
    verdict: '三拍，中段双蹄同落。',
  },
  {
    id: 'pace',
    label: '顺马',
    english: 'Pacing',
    beats: 2,
    footfall: [['LF', 'LH'], ['RF', 'RH']],
    lateral: 'lateral',
    supports: [
      { limb: 'LF', spans: [[0, 0.45]] },
      { limb: 'LH', spans: [[0, 0.45]] },
      { limb: 'RF', spans: [[0.5, 0.95]] },
      { limb: 'RH', spans: [[0.5, 0.95]] },
    ],
    suspension: [[0.45, 0.5], [0.95, 1]],
    cadence: 1.7,
    strideLength: 2.6,
    note: '两拍同侧步。同一侧的前后肢同时落地，与快步的对角同落正好相反。',
    verdict: '两拍，每拍同侧两蹄同时落地。',
  },
  {
    id: 'gallop',
    label: '袭步',
    english: 'Gallop',
    beats: 4,
    footfall: [['LH'], ['RH'], ['LF'], ['RF']],
    lateral: 'diagonal',
    leadFlip: true,
    supports: [
      { limb: 'LH', spans: [[0.02, 0.33]] },
      { limb: 'RH', spans: [[0.13, 0.44]] },
      { limb: 'LF', spans: [[0.4, 0.63]] },
      { limb: 'RF', spans: [[0.55, 0.78]] },
    ],
    suspension: [[0.78, 1], [0, 0.02]],
    cadence: 2.3,
    strideLength: 3.6,
    note: '四拍，前后肢依次落地，落地顺序与常步相反。',
    verdict: '四拍，先落后肢。',
  },
]

/** 一段区间在单位圆上占的长度。跨零点的一段按两段算。 */
function spanLength(spans: [number, number][]) {
  return spans.reduce(
    (total, [start, end]) => total + (end >= start ? end - start : end + 1 - start),
    0,
  )
}

/**
 * 支撑期占周期的比例：每只蹄的平均着地时间。
 *
 * 由 `supports` 派生，不单独写死。
 */
export function dutyOf(gait: Gait) {
  const total = gait.supports.reduce((sum, support) => sum + spanLength(support.spans), 0)
  return total / gait.supports.length
}

/**
 * 四蹄全部离地占周期的比例。
 *
 * 由 `suspension` 派生。没有腾空带的步态（常步）恒为 0。
 */
export function suspensionOf(gait: Gait) {
  const total = gait.suspension.reduce((sum, [start, end]) => sum + (end - start), 0)
  return Math.min(total, 1)
}

export const gaits: Gait[] = SPECS.map(spec => {
  const gait: Gait = {
    ...spec,
    suspension: spec.suspension ?? [],
    leadFlip: spec.leadFlip ?? false,
    duty: 0,
  }
  return { ...gait, duty: dutyOf(gait) }
})

export function gaitById(id: GaitId) {
  return gaits.find(gait => gait.id === id) ?? gaits[0]
}

/**
 * 某蹄在周期中的落蹄时刻。
 * 支撑期跨零点时会拆成两段：[起点, 1] 与 [0, 终点]。
 * 真正的落蹄是前一段的起点，所以取「终点不早于起点」的那一段。
 */
export function touchdownOf(gait: Gait, limb: LimbId) {
  const support = gait.supports.find(item => item.limb === limb)
  if (!support) return 0
  const primary = support.spans.find(([start, end]) => end >= start)
  return primary ? primary[0] : Math.min(...support.spans.map(([start]) => start))
}

/** 该蹄在周期中的离地时刻。跨零点的区间取其环上终点。 */
export function liftoffOf(gait: Gait, limb: LimbId) {
  const support = gait.supports.find(item => item.limb === limb)
  if (!support) return 0
  const wrapped = support.spans.find(([start, end]) => end < start)
  if (wrapped) return wrapped[1]
  return Math.max(...support.spans.map(([, end]) => end))
}

/** 每一拍的落蹄时刻，按先后排列。 */
export function beatTimes(gait: Gait) {
  return gait.footfall.map(beat => Math.min(...beat.map(limb => touchdownOf(gait, limb))))
}

/**
 * 落蹄之间的间隔，占周期的比例。
 * 同拍多蹄不重复计入，因此每一拍只算一次间隔。
 */
export function touchdownGaps(gait: Gait) {
  const times = beatTimes(gait)
  const gaps: number[] = []
  for (let index = 0; index < times.length; index++) {
    const current = times[index]
    const next = index === times.length - 1 ? times[0] + 1 : times[index + 1]
    gaps.push(next - current)
  }
  return gaps
}

/**
 * 示意惯性信号：每次落蹄给一个冲量，之后指数衰减；
 * 摆动相叠加低幅起伏，形成可以读出拍数的波形。
 */
export function gaitSignal(gait: Gait, samples = 180) {
  const points: { position: number; signal: number }[] = []
  // 每一拍给一个冲量，落蹄时刻取该拍中最早落地的那只蹄。
  const events = beatTimes(gait)
  for (let index = 0; index < samples; index++) {
    const position = index / (samples - 1)
    let value = 0
    for (const at of events) {
      const since = position >= at ? position - at : position + 1 - at
      if (since > 0.55) continue
      value += 62 * Math.exp(-since * 7.5) - 15 * Math.exp(-Math.abs(since - 0.09) * 22)
    }
    value += Math.sin(position * Math.PI * 2 * gait.beats * 2) * 2.4
    points.push({ position, signal: Math.round(value * 10) / 10 })
  }
  return points
}

/**
 * 把一只蹄的左右身份换过来。
 *
 * 袭步与跑步有领先腿。换到另一侧领先时，整匹马在画面上镜像，
 * 于是原本的前左蹄成了前右蹄，着地时序也跟着互换。
 */
export function flipLimb(limb: LimbId): LimbId {
  if (limb === 'LH') return 'RH'
  if (limb === 'RH') return 'LH'
  if (limb === 'LF') return 'RF'
  return 'LF'
}

/**
 * 某一相位上着地的蹄。
 *
 * 支撑期跨零点时按环上距离判断，因此相位接近 1 或 0 都能正确读出。
 *
 * `lead` 用来处理领先腿：影片左右翻转时，骨架坐标也跟着翻转，
 * 着地的物理蹄子随之换边，所以这里要按同样的规则交换左右蹄。
 * 没有领先腿的步态（常步、快步）不换。
 */
export function groundedLimbs(gait: Gait, phase: number, lead: 'left' | 'right' = 'right') {
  const position = ((phase % 1) + 1) % 1
  const swap = gait.leadFlip && lead === 'left'
  return gait.supports
    .filter(support =>
      support.spans.some(([start, end]) => {
        const length = end >= start ? end - start : end + 1 - start
        if (length <= 0) return false
        const offset = ((position - start) % 1 + 1) % 1
        return offset <= length
      }),
    )
    .map(support => (swap ? flipLimb(support.limb) : support.limb))
}

/**
 * 某一相位是否处于腾空期（四蹄全部离地）。
 *
 * 用支撑区间反推：一只蹄都没着地就是腾空。
 */
export function isSuspension(gait: Gait, phase: number, lead: 'left' | 'right' = 'right') {
  return groundedLimbs(gait, phase, lead).length === 0
}
