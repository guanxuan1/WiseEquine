import { gaitById, touchdownGaps } from '../../breeding/gait/gait.data'
import type { GaitId } from '../../breeding/gait/gait.data'

/**
 * 赛事成绩里附带的跑姿分析。
 *
 * 每匹马在某一场的表现，可以从落蹄节奏上读出来：
 * 拍数、同落方式、支撑期占周期的比例、步频与步长。
 *
 * 这里给的是**演示样本** —— 数值按下面的表生成，
 * 不对应任何一匹马的实测传感记录。真实接入时按个体编号、
 * 传感器位置与采样率替换即可。
 */

/** 跑姿分析档案。 */
export interface SmartGaitProfile {
  /** 跑姿分类，对应 features/breeding/gait/gait.data */
  gaitId: GaitId
  /** 这匹马在这场比赛里的跑姿读法 */
  stance: string
  /** 步频，步/秒 */
  cadence: number
  /** 步长，米 */
  strideLength: number
  /** 落蹄间隔，毫秒；每一拍之间的间隔 */
  touchdownGapMs: number[]
  /** 判定依据 */
  verdict: string
  /** 读法 */
  note: string
  /** 技术要点：结合本场赛段说 */
  coaching: string[]
}

/** 马名 → 跑姿档案。 */
const PROFILES: Record<string, Omit<SmartGaitProfile, 'touchdownGapMs'>> = {
  东北虎: {
    gaitId: 'gallop',
    stance: '全程袭步。起闸后三拍即进入四拍袭步节奏，最后一个弯道外侧超车时步频仍在提。',
    cadence: 2.34,
    strideLength: 3.72,
    verdict: '四拍袭步，先落后肢；支撑期占周期约 40%。',
    note: '前后肢依次落地，落地顺序与常步相反 —— 这是短距离冲刺马的典型节奏。',
    coaching: [
      '最后 200 米的步频提升明显，落蹄点前移，可以判定为冲刺段加速成功。',
      '过弯时外侧马蹄落地偏晚，属于典型的绕远失速；内侧超车正是靠这一拍差抢出来的。',
    ],
  },
  恩希格: {
    gaitId: 'gallop',
    stance: '四拍袭步，但起步阶段保留了半拍快步，速度建立比冠军晚。',
    cadence: 2.28,
    strideLength: 3.58,
    verdict: '四拍袭步，后肢先落；与冠军的差值集中在起闸后第一个赛段。',
    note: '同样是四拍，节奏本身没有问题，差距出在起步的那一段。',
    coaching: [
      '进入最后一段仍在追赶，说明冲刺段的上步频率没有掉 —— 这是追赶马该有的样子。',
      '若要追平成绩，先要练的是出闸后的加速段，而不是终点段。',
    ],
  },
  爆克斯: {
    gaitId: 'canter',
    stance: '中段三拍跑步，终点直道转入四拍袭步。',
    cadence: 2.19,
    strideLength: 3.22,
    verdict: '三拍跑步，中段一对角双蹄同落。',
    note: '三拍节奏的支撑期比重低，落蹄间隔比四拍均匀，速度损失小但上限也低。',
    coaching: [
      '在第七场守住领先，靠的是中段节奏不掉速，而不是末段加速。',
      '直道切换到袭步的那一下有短暂失速，切换更早一档会更稳。',
    ],
  },
  坦克300: {
    gaitId: 'canter',
    stance: '全程三拍跑步，尾段才尝试提到四拍。',
    cadence: 2.12,
    strideLength: 3.05,
    verdict: '三拍跑步，中段双蹄同落。',
    note: '节奏平稳，支撑期稳定，落蹄间隔的方差最小 —— 代价是最高速度上不去。',
    coaching: [
      '最后一段未能超过对手，属于步长不够而不是掉速。',
      '提高步长比提高步频更划算：加速后蹄要越过更远的落地点，而不是踩得更快。',
    ],
  },
  阿木尔: {
    gaitId: 'trot',
    stance: '两拍快步，保持到终点。',
    cadence: 1.88,
    strideLength: 2.46,
    verdict: '两拍快步，对角双蹄同落。',
    note: '快步的同落方式是斜对角两蹄，与顺马的正相反 —— 这是判定跑姿的第一道关口。',
    coaching: [
      '体高组内以快步参赛且保持全程，节奏控制干净。',
      '若要提速，只能在出闸后段允许单蹄落地的时间窗里加四拍，不是全程都改。',
    ],
  },
  格日乐: {
    gaitId: 'trot',
    stance: '两拍快步，中段降过一轮步频再回到终点。',
    cadence: 1.82,
    strideLength: 2.38,
    verdict: '两拍快步，对角双蹄同落。',
    note: '落蹄间隔在中段被拉长约 8%，说明节奏掉了一次。',
    coaching: [
      '中段降速的那一段正好对应体高组的后半程，体力分配还有余地。',
      '保持同样的对角同落方式，只要把步频拉回 1.85 以上，名次就能前移。',
    ],
  },
  敖包: {
    gaitId: 'walk',
    stance: '维持四拍常步，未进入奔跑。',
    cadence: 0.97,
    strideLength: 1.78,
    verdict: '四拍常步，每拍一蹄。',
    note: '常步是四拍对侧步，落地音数是四 —— 与四拍袭步拍数相同，但落地顺序相反。',
    coaching: [
      '常步参赛的判定要点是「全程未改为奔跑」，这一点是成立的。',
      '落蹄音每拍一记，节奏规整，支撑期占周期约六成，蹄子落地时间充裕。',
    ],
  },
  赛罕: {
    gaitId: 'walk',
    stance: '四拍常步，全程保持。',
    cadence: 0.93,
    strideLength: 1.72,
    verdict: '四拍常步，每拍一蹄。',
    note: '与常步的标准序列一致：后左 → 前左 → 后右 → 前右。',
    coaching: [
      '步频略低于阿木尔组内水平，落蹄间隔偏长，属于慢一拍的状态。',
      '要提一档节奏，先提步频、再提步长，顺序反了容易伤蹄。',
    ],
  },
  乌兰: {
    gaitId: 'trot',
    stance: '两拍快步，起闸后转为常步再回到快步。',
    cadence: 1.79,
    strideLength: 2.31,
    verdict: '两拍快步，对角双蹄同落。',
    note: '起闸的一次降拍是骑手控速的结果，不是掉速。',
    coaching: [
      '这一场是本组体高更小的一档，四拍门槛更低，快步已经足够。',
      '但起步的降拍让后面要多追 12 米，得不偿失。',
    ],
  },
  巴特尔: {
    gaitId: 'walk',
    stance: '四拍常步，后段短暂提速为快步再收。',
    cadence: 1.02,
    strideLength: 1.84,
    verdict: '四拍常步，每拍一蹄。',
    note: '常步的落蹄顺序是后肢先、前肢后，与袭步完全相反。',
    coaching: [
      '后段的一次提速属于越步动作，收回常步后判定依旧成立。',
      '走马规则要求全程保持走姿，任何一次越步都要单独记一笔 —— 这条记录已留。',
    ],
  },
  莫日根: {
    gaitId: 'trot',
    stance: '全程两拍快步。',
    cadence: 1.85,
    strideLength: 2.44,
    verdict: '两拍快步，对角双蹄同落。',
    note: '节律均匀，支撑期占比稳定在 45% 左右。',
    coaching: [
      '节奏是本场几匹里最干净的，落蹄间隔的抖动最小。',
      '速度上限由步长决定，提频的空间已经不大。',
    ],
  },
  那日图: {
    gaitId: 'pace',
    stance: '两拍顺马，同侧前后肢同时落地。',
    cadence: 1.72,
    strideLength: 2.62,
    verdict: '两拍顺马，每拍同侧两蹄同时落地。',
    note: '顺马与快步拍数相同，区别在同一拍里落地的是哪两蹄 —— 顺马是同侧，快步是对角。',
    coaching: [
      '同侧步的步长比快步更大，但支撑期重心转移更难控制。',
      '记录时必须同时写下拍数、同落方式与落蹄间隔，只写「跑得快」是不够的。',
    ],
  },
  追风: {
    gaitId: 'gallop',
    stance: '四个赛段各自独立计时：起跑与末段为四拍袭步，中段巡航降为两拍快步。',
    cadence: 2.36,
    strideLength: 3.84,
    verdict: '四拍袭步（冲刺段），两拍快步（巡航段）。',
    note: '同场四个赛段用了两种节奏 —— 巡航段省力，冲刺段把步频提到最高。',
    coaching: [
      '直道冲刺是本场最快的一段：步频 2.36 步/秒，步长 3.84 米，是全场最高的一组。',
      '最后两个赛段的均速都超过 56 千米/小时，说明速度是压在末段才放出来的，不是开场就冲。',
      '这种「巡航—冲刺」的分配要靠节律读数才看得出来，只看终点时间会误判成全程高速。',
    ],
  },
}

/**
 * 取某匹马的跑姿档案。
 *
 * 落蹄间隔由跑姿分类算出：间隔（毫秒）= 周期占比 ÷ 步频。
 */
export function gaitProfileOf(horse: string): SmartGaitProfile | null {
  const raw = PROFILES[horse]
  if (!raw) return null
  const gait = gaitById(raw.gaitId)
  const gaps = touchdownGaps(gait).map(gap => Math.round((gap / raw.cadence) * 1000))
  return { ...raw, touchdownGapMs: gaps }
}

/** 跑姿档案的展示顺序，与成绩档案的出场顺序一致。 */
export const smartGaitProfiles = Object.keys(PROFILES).map(horse => ({
  horse,
  profile: gaitProfileOf(horse)!,
}))
