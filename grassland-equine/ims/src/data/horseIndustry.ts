import type { Entrepreneur, Order } from '@/types'
import type { HallSystemId } from '@/config/hallSystems'
import { createExtraFoals, createExtraHorses } from './horseRoster'
import { GENES } from './horseGenes'
import { orderVisualRadius } from '@/utils/graphRelations'

/** 演示版马业数据：档案、基因与后裔推演均为写死样例。 */

export interface GeneProfile {
  id: string
  name: string
  locus: string
  alias: string
  summary: string
  effect: string
}

export interface HorseProfile {
  id: string
  name: string
  sex: '公马' | '母马'
  category: string
  breed: string
  discipline: string
  coat: string
  age: string
  height: string
  origin: string
  stud: string
  geneIds: string[]
  geneNotes: Record<string, string>
  competitions: { event: string; result: string }[]
  achievements: string[]
  summary: string
}

export interface FoalForecast {
  stallionId: string
  mareId: string
  score: number
  title: string
  coat: string
  aptitude: string
  qualities: string[]
  genes: string[]
  narrative: string
}

const geneById = new Map(GENES.map((g) => [g.id, g]))

export function getGene(id: string): GeneProfile | null {
  return geneById.get(id) ?? null
}

export function geneName(id: string): string {
  return geneById.get(id)?.name ?? id
}

function horse(
  partial: Omit<HorseProfile, 'geneNotes'> & { geneNotes: Record<string, string> },
): HorseProfile {
  return partial
}

export const HORSES: HorseProfile[] = [
  horse({
    id: 'h-canglang',
    name: '苍狼',
    sex: '公马',
    category: '赛马',
    breed: '纯血马',
    discipline: '平地短途',
    coat: '骝毛',
    age: '6岁',
    height: '163 cm',
    origin: '锡林郭勒盟',
    stud: '锡林郭勒万马苑',
    geneIds: ['g-sprint', 'g-fiber', 'g-mind', 'g-recover', 'g-mylk2', 'g-g6pc'],
    geneNotes: {
      'g-sprint': '末段二百米仍能二次加速，金秋杯最后直道连超两匹，靠的就是这段爆发。',
      'g-fiber': '闸门开启的前三步极快，绕桩热身时变向也不拖沓。',
      'g-mind': '那达慕锣鼓声里不炸群，入闸后低头等发令，很少抢跑。',
      'g-recover': '一日两赛后第二天清晨步态仍然弹性足，肌肉不发硬。',
    },
    competitions: [
      { event: '呼和浩特金秋杯 1200米', result: '冠军 · 1:11.4' },
      { event: '锡林郭勒速度赛 1000米', result: '亚军' },
      { event: '内蒙古纯血马短途经典赛', result: '冠军' },
    ],
    achievements: ['连续两个赛季短途积分榜前三', '万马苑速度系核心种公马', '发令零抢跑记录保持者'],
    summary: '短途纯血公马，爆发干净，赛场气质稳，是速度系选配里最常被点名的父本。',
  }),
  horse({
    id: 'h-tieyuan',
    name: '铁原',
    sex: '公马',
    category: '赛马',
    breed: '三河马',
    discipline: '那达慕速度赛',
    coat: '黑骝',
    age: '8岁',
    height: '158 cm',
    origin: '呼伦贝尔市',
    stud: '呼伦贝尔三河马保种场',
    geneIds: ['g-sprint', 'g-bone', 'g-heart', 'g-guard', 'g-pdk4'],
    geneNotes: {
      'g-sprint': '传统赛道的土路冲刺不发软，最后一里仍能把步频顶上去。',
      'g-bone': '多石草场连续比赛，蹄匣几乎不裂，落地很沉。',
      'g-heart': '海拉尔高纬度赛场呼吸节奏稳，冲线后恢复心跳快。',
      'g-guard': '从保种场长途转场到赛会，食欲和被毛都没有明显掉状态。',
    },
    competitions: [
      { event: '呼伦贝尔那达慕速度赛', result: '冠军' },
      { event: '三河马性能测定 1600米', result: '第一等级' },
      { event: '兴安盟传统赛马邀请赛', result: '季军' },
    ],
    achievements: ['三河马速度性能测定特级', '保种场对外配种首选公马', '硬地赛道零跛行赛季'],
    summary: '地方良种里的速度公马，骨相硬、心肺好，能适应草原赛会的土路和转场。',
  }),
  horse({
    id: 'h-hanhai',
    name: '瀚海',
    sex: '公马',
    category: '耐力马',
    breed: '蒙古马',
    discipline: '草原耐力',
    coat: '青毛',
    age: '9岁',
    height: '142 cm',
    origin: '锡林郭勒盟',
    stud: '锡林浩特苏勒德马场',
    geneIds: ['g-o2', 'g-heart', 'g-guard', 'g-recover', 'g-mstnt', 'g-winter', 'g-pdk4', 'g-foxo'],
    geneNotes: {
      'g-o2': '八十公里分段配速几乎不掉，后程仍能维持同侧节奏。',
      'g-heart': '海拔较高的赛段呼吸深、不发飘，骑手反馈“气很长”。',
      'g-guard': '风雪转场后第二天就能上赛，很少出现应激性掉膘。',
      'g-recover': '耐力赛次日就能轻快走马，肌肉酸胀消退得快。',
    },
    competitions: [
      { event: '锡林郭勒草原耐力 80公里', result: '冠军' },
      { event: '中蒙边境耐力挑战', result: '完赛前五' },
      { event: '那达慕长途组', result: '冠军' },
    ],
    achievements: ['盟级耐力赛最佳状态奖', '蒙古马耐力系标识公马', '连续三年完赛率百分之百'],
    summary: '典型草原耐力公马，有氧能力强，转场和连赛都不掉状态。',
  }),
  horse({
    id: 'h-chidian',
    name: '赤电',
    sex: '公马',
    category: '赛马',
    breed: '夸特马',
    discipline: '绕桶速度赛',
    coat: '栗毛',
    age: '5岁',
    height: '152 cm',
    origin: '鄂尔多斯市',
    stud: '鄂尔多斯草原马业中心',
    geneIds: ['g-sprint', 'g-fiber', 'g-tendon', 'g-mind', 'g-mylk2', 'g-g6pc'],
    geneNotes: {
      'g-sprint': '桶间加速极短，出桶后两步就能把速度拉起来。',
      'g-fiber': '急转时后肢蹬地干脆，很少在桶侧失去平衡。',
      'g-tendon': '小半径转向落地软，腱部负担小，适合密集场次。',
      'g-mind': '观众席很近也不抬头找人，眼睛始终盯着下一个桶。',
    },
    competitions: [
      { event: '鄂尔多斯绕桶公开赛', result: '冠军 · 15.82秒' },
      { event: '西部速度表演赛', result: '冠军' },
      { event: '呼和浩特少年骑手配对赛', result: '最佳马匹' },
    ],
    achievements: ['绕桶赛会纪录保持者', '速度障碍双项受训完成', '低失误率示范马'],
    summary: '转向爆发型赛马，快肌和肌腱弹性都突出，桶间路线很干净。',
  }),
  horse({
    id: 'h-shuangti',
    name: '霜蹄',
    sex: '公马',
    category: '赛马',
    breed: '温血马',
    discipline: '场地障碍',
    coat: '青毛',
    age: '7岁',
    height: '168 cm',
    origin: '呼和浩特市',
    stud: '呼和浩特天驷马术园',
    geneIds: ['g-tendon', 'g-bone', 'g-frame', 'g-mind', 'g-thsd', 'g-zfat'],
    geneNotes: {
      'g-tendon': '腾空抛物线圆，落地前肢几乎不打滑。',
      'g-bone': '组合障碍连续落地，管骨压力测试保持优良。',
      'g-frame': '体高打开后覆盖距离大，大组合里不需要多余步数。',
      'g-mind': '起跳点判断稳，拒绝率低，入场仪式也不紧张。',
    },
    competitions: [
      { event: '华北场地障碍 1.30米', result: '冠军' },
      { event: '天驷马术园公开赛', result: '双零罚分' },
      { event: '全国温血马性能赛', result: '障碍项前三' },
    ],
    achievements: ['1.30米级别双零完赛', '马术园障碍种公马', '腾空幅度测定优秀'],
    summary: '障碍温血公马，步幅、骨相和胆量配套，适合做场地障碍父本。',
  }),
  horse({
    id: 'h-heian',
    name: '黑鞍',
    sex: '公马',
    category: '走马',
    breed: '乌珠穆沁马',
    discipline: '传统走马',
    coat: '黑毛',
    age: '7岁',
    height: '146 cm',
    origin: '锡林郭勒盟东乌旗',
    stud: '东乌珠穆沁走马场',
    geneIds: ['g-gait', 'g-mind', 'g-tendon', 'g-bone', 'g-cntn'],
    geneNotes: {
      'g-gait': '对侧步可以维持很长一段，不容易被锣鼓声打乱成跑步。',
      'g-mind': '走马赛道两侧旗阵晃动时，头颈依然放得低。',
      'g-tendon': '步幅轻，骑手说“像坐在铺平的毡上”。',
      'g-bone': '沙地长距离走马后蹄踵不开裂。',
    },
    competitions: [
      { event: '东乌旗走马大赛', result: '冠军' },
      { event: '锡林郭勒传统走马邀请赛', result: '冠军' },
      { event: '那达慕走马组', result: '亚军' },
    ],
    achievements: ['走马步态纯度评定特级', '对侧步持续距离盟级第一', '走马系保留种公马'],
    summary: '走马血统很纯，步态稳、脾气静，是传统走马选配的父本。',
  }),
  horse({
    id: 'h-suled',
    name: '苏勒德',
    sex: '公马',
    category: '耐力马',
    breed: '蒙古马',
    discipline: '长途耐力',
    coat: '兔褐',
    age: '10岁',
    height: '144 cm',
    origin: '锡林郭勒盟',
    stud: '锡林浩特苏勒德马场',
    geneIds: ['g-o2', 'g-heart', 'g-guard', 'g-bone', 'g-mstnt', 'g-winter', 'g-foxo'],
    geneNotes: {
      'g-o2': '百公里后程仍能吃草、喝水，恢复配速很快。',
      'g-heart': '连续爬坡赛段心率曲线平，没有明显见顶。',
      'g-guard': '夏季暴晒和秋季早雪都完成过完赛，适应性很宽。',
      'g-bone': '长途卵石路后肢蹄角度保持正常，没有累积性跛行。',
    },
    competitions: [
      { event: '草原百公里耐力赛', result: '冠军' },
      { event: '中蒙耐力接力', result: '分段最快' },
      { event: '锡林浩特长途组', result: '冠军' },
    ],
    achievements: ['百公里最佳完赛状态', '耐力系旗舰种公马', '十年役龄仍在配种高峰'],
    summary: '长途蒙古马的标杆，有氧、心肺和肢蹄一起扛住超长赛段。',
  }),
  horse({
    id: 'h-leize',
    name: '雷泽',
    sex: '公马',
    category: '赛马',
    breed: '纯血马',
    discipline: '障碍追逐赛',
    coat: '骝毛',
    age: '6岁',
    height: '166 cm',
    origin: '包头市',
    stud: '包头雷泽马术基地',
    geneIds: ['g-sprint', 'g-tendon', 'g-bone', 'g-mind', 'g-thsd'],
    geneNotes: {
      'g-sprint': '追逐赛最后两个障碍之后还能加速，而不是只剩步伐。',
      'g-tendon': '追跳连接紧，空中收前肢利落。',
      'g-bone': '软硬混合地面连续落障，第二天照常快步。',
      'g-mind': '并排争先时不别马，听骑手外脚辅助。',
    },
    competitions: [
      { event: '华北障碍追逐赛', result: '冠军' },
      { event: '纯血马越野障碍公开赛', result: '亚军' },
      { event: '包头速度障碍连赛', result: '冠军' },
    ],
    achievements: ['追逐赛零拒跳赛季', '速度与越野双项种公马', '年轻父本里完赛速度第一'],
    summary: '纯血障碍追逐公马，冲刺和腾空兼备，争先时仍然服从。',
  }),
  horse({
    id: 'h-jinzhe',
    name: '金辙',
    sex: '公马',
    category: '役用马',
    breed: '三河马',
    discipline: '挽乘兼用',
    coat: '骝毛',
    age: '9岁',
    height: '156 cm',
    origin: '呼伦贝尔市',
    stud: '呼伦贝尔三河马保种场',
    geneIds: ['g-bone', 'g-frame', 'g-guard', 'g-heart', 'g-thsd', 'g-zfat'],
    geneNotes: {
      'g-bone': '挽曳测力时后肢推进稳，蹄踵承受得住反复发力。',
      'g-frame': '胸深和管围都在三河马测定的上游，套车不显小。',
      'g-guard': '林区与草甸两边转场，呼吸道和皮肤都干净。',
      'g-heart': '长距离挽曳不气促，适合牧区实际使役。',
    },
    competitions: [
      { event: '三河马挽力性能测定', result: '特级' },
      { event: '呼伦贝尔役马展示', result: '最佳结构奖' },
      { event: '乘挽综合能力赛', result: '冠军' },
    ],
    achievements: ['挽力测定特级', '乘挽兼用保留种公马', '体尺连续三年稳定遗传'],
    summary: '役用三河马里骨架和心肺都好，既能测定挽力，也能稳健遗传体尺。',
  }),
  horse({
    id: 'h-eerduo',
    name: '鄂尔多',
    sex: '公马',
    category: '赛马',
    breed: '蒙古马',
    discipline: '传统赛马',
    coat: '栗毛',
    age: '7岁',
    height: '145 cm',
    origin: '鄂尔多斯市',
    stud: '鄂尔多斯草原马业中心',
    geneIds: ['g-sprint', 'g-o2', 'g-heart', 'g-guard', 'g-mstnt', 'g-winter'],
    geneNotes: {
      'g-sprint': '传统五公里赛的末段不空，仍有一次明显提速。',
      'g-o2': '中段能稳住，不会为了抢前而在三公里处掉速。',
      'g-heart': '沙地高温场次里呼吸不乱，冲线后很快低头吃草。',
      'g-guard': '从鄂尔多斯转到锡林赛会，没有出现水土不服。',
    },
    competitions: [
      { event: '鄂尔多斯那达慕传统赛马', result: '冠军' },
      { event: '库布齐边缘耐力速度赛', result: '亚军' },
      { event: '盟市传统赛马联赛', result: '冠军' },
    ],
    achievements: ['传统赛马双料冠军', '地方蒙古马速度耐力结合型', '跨盟转场状态稳定'],
    summary: '传统赛马公马，短途爆发和中长程有氧叠在一起，适合草原赛制。',
  }),
  horse({
    id: 'h-xuexian',
    name: '雪线',
    sex: '母马',
    category: '赛马',
    breed: '阿拉伯马',
    discipline: '耐力赛',
    coat: '青白',
    age: '7岁',
    height: '150 cm',
    origin: '阿拉善盟',
    stud: '阿拉善汗血马苑',
    geneIds: ['g-o2', 'g-heart', 'g-recover', 'g-sheen', 'g-mstnt', 'g-lactate', 'g-acss', 'g-slc25'],
    geneNotes: {
      'g-o2': '沙漠边缘耐力赛后程配速几乎是一条直线。',
      'g-heart': '干热环境里恢复心跳快，鼻孔张合有节奏。',
      'g-recover': '两日赛第二天评分更高，疲劳消得干净。',
      'g-sheen': '长距离出汗后被毛仍亮，没有常见的枯干。',
    },
    competitions: [
      { event: '阿拉善耐力公开赛', result: '冠军' },
      { event: '阿拉伯马耐力经典赛', result: '亚军' },
      { event: '西北女骑手耐力赛', result: '最佳母马' },
    ],
    achievements: ['耐力母马评分第一', '被毛与代谢状态双优', '马苑耐力系基础母马'],
    summary: '阿拉伯耐力母马，有氧和恢复都好，皮相也适合做展示系母本。',
  }),
  horse({
    id: 'h-qingdeng',
    name: '青镫',
    sex: '母马',
    category: '走马',
    breed: '乌珠穆沁马',
    discipline: '传统走马',
    coat: '青毛',
    age: '6岁',
    height: '144 cm',
    origin: '锡林郭勒盟东乌旗',
    stud: '东乌珠穆沁走马场',
    geneIds: ['g-gait', 'g-mind', 'g-tendon', 'g-cntn'],
    geneNotes: {
      'g-gait': '对侧步节奏细、频率匀，裁判给过步态纯度高分。',
      'g-mind': '赛前备鞍很安静，少年骑手也能骑。',
      'g-tendon': '走起来几乎听不见重蹄声，弹性很好。',
    },
    competitions: [
      { event: '东乌旗女骑手走马赛', result: '冠军' },
      { event: '传统走马青年组', result: '冠军' },
      { event: '步态鉴定展示', result: '特级' },
    ],
    achievements: ['走马母本步态特级', '适于少年骑乘的安静母马', '对侧步遗传稳定'],
    summary: '安静的走马母马，步态纯、弹性好，适合把走韵传给后代。',
  }),
  horse({
    id: 'h-yuebai',
    name: '月白',
    sex: '母马',
    category: '礼仪马',
    breed: '阿哈尔捷金马',
    discipline: '盛装展示',
    coat: '金银棕',
    age: '6岁',
    height: '158 cm',
    origin: '呼和浩特市',
    stud: '呼和浩特天驷马术园',
    geneIds: ['g-sheen', 'g-frame', 'g-mind', 'g-tendon', 'g-zfat'],
    geneNotes: {
      'g-sheen': '金属光泽在灯光下很稳，盛装出场经常被单独留影。',
      'g-frame': '颈脊和体尺线条长，礼仪队列里覆盖步伐好看。',
      'g-mind': '典礼音乐和闪光灯下不惊，能站定超过两分钟。',
      'g-tendon': '盛装慢步弹性足，膝部伸展清楚。',
    },
    competitions: [
      { event: '天驷盛装展示赛', result: '最佳印象奖' },
      { event: '内蒙古马文化节礼仪组', result: '冠军' },
      { event: '马术园盛装舞步入门赛', result: '前三' },
    ],
    achievements: ['礼仪指定出场母马', '被毛光泽连续两年第一', '展示系基础母马'],
    summary: '礼仪展示母马，光泽、体尺和脾气都适合典礼与盛装。',
  }),
  horse({
    id: 'h-changfeng',
    name: '长风',
    sex: '母马',
    category: '耐力马',
    breed: '锡林郭勒马',
    discipline: '草原耐力',
    coat: '骝毛',
    age: '8岁',
    height: '143 cm',
    origin: '锡林郭勒盟',
    stud: '锡林郭勒万马苑',
    geneIds: ['g-o2', 'g-guard', 'g-heart', 'g-recover', 'g-mstnt', 'g-winter', 'g-lactate', 'g-prkg', 'g-slc25'],
    geneNotes: {
      'g-o2': '分段计时非常平，很少出现前快后慢。',
      'g-guard': '春季转场和秋季赛会都保持食欲。',
      'g-heart': '逆风赛段不张嘴换气，节奏稳。',
      'g-recover': '产驹后复出的第一场耐力赛就完成配速。',
    },
    competitions: [
      { event: '锡林郭勒耐力公开赛', result: '母马组冠军' },
      { event: '草原家马耐力赛', result: '冠军' },
      { event: '万马苑性能测定', result: '耐力特级' },
    ],
    achievements: ['产驹后成功复出', '耐力母马组积分第一', '状态管理示范母马'],
    summary: '锡林郭勒耐力母马，配速平、恢复快，产驹后仍能回到赛场。',
  }),
  horse({
    id: 'h-xinghe',
    name: '星河',
    sex: '母马',
    category: '赛马',
    breed: '纯血马',
    discipline: '平地中距离',
    coat: '黑骝',
    age: '5岁',
    height: '161 cm',
    origin: '呼和浩特市',
    stud: '呼和浩特天驷马术园',
    geneIds: ['g-sprint', 'g-fiber', 'g-mind', 'g-recover', 'g-pdk4', 'g-mstnt'],
    geneNotes: {
      'g-sprint': '1600米末段仍有冲刺，不是只会匀速。',
      'g-fiber': '弯道出弯的加速干脆，前肢伸展清楚。',
      'g-mind': '首次上大闸就没有紧张出汗。',
      'g-recover': '一周双赛后血液指标回落快。',
    },
    competitions: [
      { event: '华北纯血马 1600米', result: '冠军' },
      { event: '金秋杯中距离', result: '亚军' },
      { event: '马术园新星赛', result: '冠军' },
    ],
    achievements: ['五岁龄速度新星', '中距离母马评分最高', '闸前气质优秀'],
    summary: '年轻纯血母马，中距离里兼有末段速度，性格也适合做基础母马。',
  }),
  horse({
    id: 'h-yinzhan',
    name: '银盏',
    sex: '母马',
    category: '赛马',
    breed: '阿拉伯马',
    discipline: '平地短途',
    coat: '银骢',
    age: '6岁',
    height: '149 cm',
    origin: '巴彦淖尔市',
    stud: '巴彦淖尔银盏马场',
    geneIds: ['g-sprint', 'g-sheen', 'g-mind', 'g-tendon', 'g-lactate'],
    geneNotes: {
      'g-sprint': '1000米出发就占位，不是后发制人型。',
      'g-sheen': '银骢毛在阳光下辨识度很高，颁奖镜头里很醒目。',
      'g-mind': '和速度更快的公马并排时不畏缩。',
      'g-tendon': '步幅相对体高偏大，短途里覆盖效率好。',
    },
    competitions: [
      { event: '巴彦淖尔速度赛 1000米', result: '冠军' },
      { event: '阿拉伯马短途邀请赛', result: '冠军' },
      { event: '河套马文化节', result: '最佳风采' },
    ],
    achievements: ['短途母马双冠', '风采与速度双奖', '银盏马场头马'],
    summary: '短途阿拉伯母马，出发快、步幅好，被毛也有很强的展示性。',
  }),
  horse({
    id: 'h-yechi',
    name: '夜驰',
    sex: '母马',
    category: '走马',
    breed: '百岔铁蹄马',
    discipline: '传统走马',
    coat: '黑毛',
    age: '7岁',
    height: '147 cm',
    origin: '赤峰市克什克腾旗',
    stud: '克什克腾百岔马场',
    geneIds: ['g-gait', 'g-bone', 'g-mind', 'g-cntn'],
    geneNotes: {
      'g-gait': '铁蹄走马的对侧步很“钉”，节奏一听就能认出来。',
      'g-bone': '蹄质硬，石板和沙地换着走也不易磨损。',
      'g-mind': '夜赛灯光下不惊，适合晚会表演走马。',
    },
    competitions: [
      { event: '克什克腾百岔走马赛', result: '冠军' },
      { event: '赤峰传统马赛走马组', result: '亚军' },
      { event: '铁蹄鉴定', result: '蹄质特级' },
    ],
    achievements: ['百岔铁蹄代表母马', '蹄质鉴定特级', '夜场表演零惊群'],
    summary: '铁蹄走马母马，步态清楚、蹄质硬，夜间表演也很稳。',
  }),
  horse({
    id: 'h-bailu',
    name: '白露',
    sex: '母马',
    category: '乳用马',
    breed: '蒙古马',
    discipline: '乳用性能',
    coat: '白青',
    age: '8岁',
    height: '140 cm',
    origin: '锡林郭勒盟',
    stud: '锡林郭勒万马苑',
    geneIds: ['g-guard', 'g-frame', 'g-o2', 'g-heart', 'g-milk', 'g-dam', 'g-csn', 'g-ltf'],
    geneNotes: {
      'g-guard': '泌乳期转场很少掉奶，对环境变化不敏感。',
      'g-frame': '体躯宽深，泌乳体况评分连续两年优良。',
      'g-o2': '放牧行走半径大，仍能维持乳量。',
      'g-heart': '带驹跟群时不气短，母性安静。',
    },
    competitions: [
      { event: '马奶性能测定', result: '高产组第一' },
      { event: '牧户乳用马展示', result: '最佳母性' },
      { event: '体况与抗逆评定', result: '优良' },
    ],
    achievements: ['泌乳期高产记录', '带驹抗逆示范母马', '体躯结构遗传稳定'],
    summary: '乳用蒙古母马，体躯宽、抗逆好，带驹和泌乳都能稳住。',
  }),
  horse({
    id: 'h-hupo',
    name: '琥珀',
    sex: '母马',
    category: '赛马',
    breed: '温血马',
    discipline: '场地障碍',
    coat: '栗毛',
    age: '7岁',
    height: '166 cm',
    origin: '通辽市',
    stud: '通辽琥珀马术基地',
    geneIds: ['g-tendon', 'g-bone', 'g-frame', 'g-mind', 'g-thsd', 'g-sgcd'],
    geneNotes: {
      'g-tendon': '起跳弹性好，骑手觉得“自己会找起跳点”。',
      'g-bone': '一季障碍下来没有腱骨问题。',
      'g-frame': '大范围线路不缺步，体尺够用。',
      'g-mind': '新障碍物第一次见到也不拒跳。',
    },
    competitions: [
      { event: '东北场地障碍 1.20米', result: '冠军' },
      { event: '通辽马术公开赛', result: '双零罚分' },
      { event: '温血母马性能赛', result: '障碍第一' },
    ],
    achievements: ['母马障碍双零', '勇敢且弹性好', '基地障碍系主母马'],
    summary: '障碍温血母马，弹性、骨相和胆量齐全，是场地障碍母本。',
  }),
  horse({
    id: 'h-yuncong',
    name: '云骢',
    sex: '母马',
    category: '耐力马',
    breed: '蒙古马',
    discipline: '草原耐力',
    coat: '青毛',
    age: '7岁',
    height: '141 cm',
    origin: '兴安盟',
    stud: '兴安盟云骢牧场',
    geneIds: ['g-o2', 'g-heart', 'g-guard', 'g-bone', 'g-mstnt', 'g-mir', 'g-prkg'],
    geneNotes: {
      'g-o2': '林缘赛道上坡不换气乱，配速能守住。',
      'g-heart': '湿度大的赛段也不张嘴，心肺余量足。',
      'g-guard': '从兴安转到锡林，被毛和食欲一周内恢复。',
      'g-bone': '泥地长途后蹄匣完整。',
    },
    competitions: [
      { event: '兴安盟耐力赛', result: '冠军' },
      { event: '林缘草原耐力挑战', result: '亚军' },
      { event: '跨盟耐力联赛', result: '完赛奖' },
    ],
    achievements: ['林缘耐力母马代表', '跨盟适应快', '肢蹄完赛零损伤'],
    summary: '兴安盟耐力母马，上坡有氧好，换地方也能很快进入状态。',
  }),
]

HORSES.push(...createExtraHorses())

function applySunflowerHorses() {
  for (const profile of HORSES) {
    profile.breed = '太阳花马'
    profile.origin = '锡林郭勒盟白音锡勒牧场'
    profile.stud = '太阳花马场'
    profile.category = '耐力型锡林郭勒马'
    profile.discipline = '中长距离耐力'
    profile.summary = `白音锡勒牧场的太阳花马，以臀上花形印记得名，选育关注耐力。${profile.name}是演示个体，不是登记原件。`
    profile.competitions = [
      { event: '2023年10月白音锡勒运动性能测试', result: '耐力型锡林郭勒马“太阳花”' },
      { event: '2026年7月阿巴嘎旗一万米测试', result: '太阳花马项目' },
    ]
    profile.achievements = ['花形印记', '耐力选育', '演示档案']
  }
  const lead = HORSES.find((profile) => profile.id === 'h-canglang')
  if (lead) {
    lead.name = '吉祥如意'
    lead.sex = '公马'
    lead.summary = '2026年3月，图木奈额河马业与太阳花马场围绕种公马吉祥如意开展跨场配种。这是公开报道中的种公马。'
    lead.achievements = ['跨场种公马', '太阳花马场', '公开报道']
  }
}

applySunflowerHorses()

const horseById = new Map(HORSES.map((h) => [h.id, h]))

export function getHorse(id: string): HorseProfile | null {
  return horseById.get(id) ?? null
}

export function genesOf(horseProfile: HorseProfile): GeneProfile[] {
  return horseProfile.geneIds.map((id) => geneById.get(id)).filter((g): g is GeneProfile => !!g)
}

export const FOALS: FoalForecast[] = [
  {
    stallionId: 'h-canglang',
    mareId: 'h-xinghe',
    score: 96,
    title: '短途纯血驹',
    coat: '黑骝或骝毛',
    aptitude: '平地短途 / 中距离末段',
    qualities: ['闸前冷静', '前三步爆发', '1600米内仍有末速', '连赛恢复快', '步频清晰'],
    genes: ['疾风肌核', '雷霆快肌', '静岳神经', '回春酶盾'],
    narrative:
      '父母都是纯血速度系，疾风肌核和雷霆快肌叠在一起，小马很可能在短途和中距离末段同时占优。静岳神经来自双方，闸前不容易紧张；回春酶盾则让它更适合一周双赛。预期是一匹听口令、冲得动的赛驹，而不是只会猛冲的烈马。',
  },
  {
    stallionId: 'h-canglang',
    mareId: 'h-yinzhan',
    score: 91,
    title: '银骢速度驹',
    coat: '银骢或栗骝',
    aptitude: '平地短途',
    qualities: ['出发占位快', '步幅覆盖好', '被毛辨识度高', '并排不畏缩', '展示与比赛兼顾'],
    genes: ['疾风肌核', '流云腱弹', '静岳神经', '汗血金辉'],
    narrative:
      '苍狼给末段爆发，银盏给出发速度和更大的步幅。汗血金辉会让驹毛更亮，适合既上场又出场。气质位点两边都有，并排争先时不容易缩。它更偏1000到1200米，而不是长途耐力。',
  },
  {
    stallionId: 'h-tieyuan',
    mareId: 'h-hupo',
    score: 93,
    title: '硬地障碍驹',
    coat: '栗骝',
    aptitude: '场地障碍 / 草原速度',
    qualities: ['落地稳', '蹄质耐硬地', '起跳弹性', '胆量足', '体尺盖得住组合'],
    genes: ['铁蹄骨相', '流云腱弹', '轩昂体尺', '静岳神经'],
    narrative:
      '铁原的骨相和琥珀的弹性叠合后，小马适合又要速度、又要落障的路线。体尺来自母本，不会显得矮；胆量来自琥珀，新障碍不太容易拒。它可能不是纯短途马，但在土路转障碍的综合赛里会很能打。',
  },
  {
    stallionId: 'h-tieyuan',
    mareId: 'h-changfeng',
    score: 88,
    title: '草原速度耐力驹',
    coat: '骝毛',
    aptitude: '那达慕中距离',
    qualities: ['末段还能提速', '配速平', '转场不掉状态', '心肺余量足', '肢蹄偏硬'],
    genes: ['疾风肌核', '瀚海氧脉', '天驷心泵', '草原卫戍'],
    narrative:
      '父本偏那达慕速度，母本偏耐力配速。后代大概率是中距离草原赛马：不会一开始就冲垮自己，最后仍有一次加速。两边的心肺和抗逆叠在一起，转场和连赛比较扛得住。',
  },
  {
    stallionId: 'h-hanhai',
    mareId: 'h-changfeng',
    score: 97,
    title: '长途耐力驹',
    coat: '青毛或骝毛',
    aptitude: '草原耐力',
    qualities: ['后程不掉速', '恢复快', '风雪转场适应', '配速极平', '母性或役用都省心'],
    genes: ['瀚海氧脉', '天驷心泵', '草原卫戍', '回春酶盾'],
    narrative:
      '这是耐力系里最整齐的一对。氧脉、心泵和抗逆高度重合，小马会非常适合八十公里一级的草原耐力。回春酶盾来自双方附近的恢复能力，赛后第二天仍能走起来。它不是短途马，但作为耐力父系或母系的延续非常干净。',
  },
  {
    stallionId: 'h-hanhai',
    mareId: 'h-yuncong',
    score: 94,
    title: '林缘耐力驹',
    coat: '青毛',
    aptitude: '上坡耐力',
    qualities: ['爬坡呼吸稳', '泥地肢蹄完整', '跨盟适应快', '有氧后程强', '性格不燥'],
    genes: ['瀚海氧脉', '天驷心泵', '草原卫戍', '铁蹄骨相'],
    narrative:
      '瀚海给长途有氧，云骢给林缘上坡和泥地肢蹄。后代会比纯草原马更适应有坡、有湿地的赛道。骨相来自母本，长途不容易把蹄磨坏。预期是稳而能爬坡的耐力驹。',
  },
  {
    stallionId: 'h-hanhai',
    mareId: 'h-bailu',
    score: 86,
    title: '抗逆牧用驹',
    coat: '青白',
    aptitude: '耐力兼乳用体况',
    qualities: ['带驹不气短', '泌乳体况宽深', '转场掉状态少', '行走半径大', '恢复安静'],
    genes: ['瀚海氧脉', '天驷心泵', '草原卫戍', '轩昂体尺'],
    narrative:
      '这一对不是冲着赛场冠军，而是牧场景里真正好用的马。白露的宽深体躯加上瀚海的有氧和抗逆，小马会更适合跟群、带驹和长距离放牧。如果走性能赛，它更偏耐力完赛，而不是争先。',
  },
  {
    stallionId: 'h-chidian',
    mareId: 'h-yinzhan',
    score: 92,
    title: '绕桶速度驹',
    coat: '栗银',
    aptitude: '绕桶 / 短途',
    qualities: ['转向不丢平衡', '出发即占位', '桶间加速短', '观众近处不抬头', '步幅效率高'],
    genes: ['疾风肌核', '雷霆快肌', '流云腱弹', '静岳神经'],
    narrative:
      '赤电的快肌和转向，加上银盏的出发速度，后代会非常适合绕桶和短直道。肌腱弹性让小半径落地更软，静岳神经让它在围栏很近的赛场也不找人。皮相也可能偏亮，表演赛里好看。',
  },
  {
    stallionId: 'h-chidian',
    mareId: 'h-xuexian',
    score: 87,
    title: '速耐结合驹',
    coat: '青栗',
    aptitude: '短途转入中距离',
    qualities: ['变向利落', '后程有氧不塌', '恢复快', '被毛干净', '热天下仍能完赛'],
    genes: ['雷霆快肌', '瀚海氧脉', '天驷心泵', '回春酶盾'],
    narrative:
      '父本极快、母本极能跑长。小马多半不会变成纯绕桶马，而是“前段灵活、后段不掉”的中短距离马。雪线的恢复和心肺能把赤电的爆发接住，避免它只会冲一百米。',
  },
  {
    stallionId: 'h-shuangti',
    mareId: 'h-hupo',
    score: 96,
    title: '场地障碍驹',
    coat: '青栗',
    aptitude: '场地障碍',
    qualities: ['腾空圆', '拒绝率低', '组合不缺步', '落地不打滑', '新障碍也敢跳'],
    genes: ['流云腱弹', '铁蹄骨相', '轩昂体尺', '静岳神经'],
    narrative:
      '父母都是障碍温血，弹性、骨相、体尺和胆量四项对齐。小马有很大机会走1.20米以上的场地障碍路线，腾空和步伐都会比较完整。这是繁育厅里障碍方向最优先的一对。',
  },
  {
    stallionId: 'h-shuangti',
    mareId: 'h-yuebai',
    score: 90,
    title: '盛装障碍驹',
    coat: '金银青',
    aptitude: '盛装展示 / 入门障碍',
    qualities: ['颈脊线条长', '慢步弹性', '灯光下不惊', '被毛金属光', '腾空幅度够'],
    genes: ['汗血金辉', '轩昂体尺', '流云腱弹', '静岳神经'],
    narrative:
      '霜蹄给腾空和步幅，月白给光泽、仪式感和线条。后代会比纯障碍马更适合典礼和盛装，同时保留一定跳跃能力。如果走竞技，更适合入门到中级障碍，而不是最高级别追逐。',
  },
  {
    stallionId: 'h-heian',
    mareId: 'h-qingdeng',
    score: 97,
    title: '纯走马驹',
    coat: '青黑',
    aptitude: '传统走马',
    qualities: ['对侧步很纯', '骑乘像平毡', '锣鼓不崩步', '少年可骑', '步态遗传稳定'],
    genes: ['对侧走韵', '静岳神经', '流云腱弹'],
    narrative:
      '双方走马位点对齐，这是最可能生出“一步都不崩”的走马驹的组合。弹性来自腱弹，安静来自静岳神经，少年骑手也能骑。它不适合改成速度赛马，应继续留在走马系。',
  },
  {
    stallionId: 'h-heian',
    mareId: 'h-yechi',
    score: 93,
    title: '铁蹄走马驹',
    coat: '黑毛',
    aptitude: '传统走马',
    qualities: ['蹄质硬', '对侧步清楚', '夜场不惊', '沙石地耐磨', '节奏可辨认'],
    genes: ['对侧走韵', '铁蹄骨相', '静岳神经'],
    narrative:
      '黑鞍的步态纯度加上夜驰的铁蹄，后代会更适合多石、夜间和长距离走马。骨相补上了黑鞍系相对不强调的蹄质。步态仍然是第一优点，速度赛不是它的方向。',
  },
  {
    stallionId: 'h-suled',
    mareId: 'h-yuncong',
    score: 95,
    title: '百公里耐力驹',
    coat: '兔褐或青毛',
    aptitude: '长途耐力',
    qualities: ['百公里后程能吃能喝', '上坡不乱', '泥地蹄匣完整', '跨地域适应', '性格耐久'],
    genes: ['瀚海氧脉', '天驷心泵', '草原卫戍', '铁蹄骨相'],
    narrative:
      '苏勒德是百公里标杆，云骢补上坡和湿地。四项关键基因高度重合，小马会是耐力厅里最能“走完全程还剩下状态”的一类。它的优势在后程和恢复，不在起跑。',
  },
  {
    stallionId: 'h-suled',
    mareId: 'h-changfeng',
    score: 92,
    title: '配速耐力驹',
    coat: '骝褐',
    aptitude: '草原耐力',
    qualities: ['分段计时平', '逆风不乱', '产系恢复基因在', '肢蹄扛长途', '完赛取向明确'],
    genes: ['瀚海氧脉', '天驷心泵', '草原卫戍', '回春酶盾'],
    narrative:
      '长风的平配速和苏勒德的超长完赛能力合在一起，后代会非常“省”，不轻易前快后慢。恢复基因让连日赛更有希望。适合作为耐力系的稳定母系或父系延续。',
  },
  {
    stallionId: 'h-leize',
    mareId: 'h-xinghe',
    score: 94,
    title: '追逐赛驹',
    coat: '黑骝',
    aptitude: '障碍追逐 / 平地',
    qualities: ['落障后还能加速', '弯道出弯快', '争先不别马', '闸前冷静', '软硬地面都扛'],
    genes: ['疾风肌核', '流云腱弹', '雷霆快肌', '静岳神经'],
    narrative:
      '雷泽负责追逐赛的落障加速，星河负责平地末速和闸前气质。小马有机会走“能跳也能跑直道”的路线。服从性来自双方的静岳神经，并排时不太会别马。',
  },
  {
    stallionId: 'h-leize',
    mareId: 'h-hupo',
    score: 89,
    title: '越野障碍驹',
    coat: '栗骝',
    aptitude: '障碍追逐',
    qualities: ['收前肢利落', '新障碍不拒', '连续落地不跛', '体尺够大组合', '服从辅助'],
    genes: ['流云腱弹', '铁蹄骨相', '轩昂体尺', '静岳神经'],
    narrative:
      '父本有追逐速度，母本有障碍弹性和胆量。后代会比纯平地马更愿意跳，也比纯障碍马多一段冲刺。适合越野障碍和追逐，而不是走马或乳用。',
  },
  {
    stallionId: 'h-jinzhe',
    mareId: 'h-bailu',
    score: 90,
    title: '宽躯牧用驹',
    coat: '白骝',
    aptitude: '挽乘兼用 / 乳用体况',
    qualities: ['胸深管围好', '挽力后肢稳', '带驹安静', '转场不掉奶潜质', '心肺够使役'],
    genes: ['铁蹄骨相', '轩昂体尺', '草原卫戍', '天驷心泵'],
    narrative:
      '金辙的骨架和挽力，配上白露的宽深体躯与母性，小马会是牧区真正想留的役用驹。它可能出不了短途冠军，但体尺、蹄质和抗逆会很好遗传，也适合作为乳用或乘挽兼用的底盘。',
  },
  {
    stallionId: 'h-jinzhe',
    mareId: 'h-yuncong',
    score: 86,
    title: '林草兼用驹',
    coat: '青骝',
    aptitude: '役用兼耐力',
    qualities: ['结构结实', '上坡不气促', '泥地蹄质好', '跨盟适应', '使役恢复快'],
    genes: ['轩昂体尺', '瀚海氧脉', '铁蹄骨相', '天驷心泵'],
    narrative:
      '役用父本加上林缘耐力母本，后代更像能干活的耐力马，而不是赛场短途马。体尺和骨相让它套车、走远路都有底子。适合牧户和耐力完赛之间的中间型。',
  },
  {
    stallionId: 'h-eerduo',
    mareId: 'h-xuexian',
    score: 91,
    title: '传统耐力速度驹',
    coat: '青栗',
    aptitude: '传统赛马 / 耐力',
    qualities: ['五公里末段能提速', '热天心肺稳', '被毛出汗后仍亮', '转场适应', '后程配速平'],
    genes: ['疾风肌核', '瀚海氧脉', '天驷心泵', '回春酶盾'],
    narrative:
      '鄂尔多的传统赛马末速，加上雪线的沙漠耐力，小马会适合五到二十公里这种“比短途长、比百公里短”的草原赛。恢复和心肺能撑住沙地高温。外观也可能比较亮。',
  },
  {
    stallionId: 'h-eerduo',
    mareId: 'h-changfeng',
    score: 93,
    title: '那达慕全能驹',
    coat: '骝毛',
    aptitude: '传统赛马',
    qualities: ['中段不掉', '末段有一次加速', '转场状态稳', '配速可教', '地方马适应性强'],
    genes: ['疾风肌核', '瀚海氧脉', '天驷心泵', '草原卫戍'],
    narrative:
      '两位都是草原赛场出来的马，一个会抢末段，一个会守配速。后代很适合那达慕传统赛马：不会盲目领先，最后还有速度。抗逆基因让它换盟市参赛也不容易掉状态。',
  },
]

FOALS.push(...createExtraFoals(HORSES))

for (const foal of FOALS) {
  const sire = HORSES.find((profile) => profile.id === foal.stallionId)
  const dam = HORSES.find((profile) => profile.id === foal.mareId)
  foal.title = '太阳花马幼驹'
  foal.aptitude = '中长距离耐力'
  foal.coat = '花形印记待核对'
  foal.qualities = ['父母记在太阳花马演示名册', '耐力选育方向', '印记待现场核对', '不是遗传预测']
  foal.genes = ['万米耐力', '花形印记']
  foal.narrative = `${sire?.name ?? '种公马'} × ${dam?.name ?? '母马'}。两匹都记在白音锡勒太阳花马演示名册里。这里只对照已录入资料，不给出遗传预测。`
}

const foalKey = (stallionId: string, mareId: string) => `${stallionId}::${mareId}`
const foalByPair = new Map(FOALS.map((f) => [foalKey(f.stallionId, f.mareId), f]))

export function getFoal(stallionId: string, mareId: string): FoalForecast | null {
  return foalByPair.get(foalKey(stallionId, mareId)) ?? null
}

export function maresForStallion(stallionId: string): FoalForecast[] {
  return FOALS.filter((f) => f.stallionId === stallionId)
}

const STALLION_IDS = [
  'h-canglang',
  'h-tieyuan',
  'h-hanhai',
  'h-chidian',
  'h-shuangti',
  'h-heian',
  'h-suled',
  'h-leize',
  'h-jinzhe',
  'h-eerduo',
]

function toOrder(profile: HorseProfile, skills: string[], size: number, budgetScale = 1): Order {
  return {
    id: profile.id,
    title: profile.name,
    traineeName: profile.name,
    type: 'enterprise',
    budget: Math.round((68000 + profile.geneIds.length * 14000 + profile.competitions.length * 4000) * budgetScale),
    deliveryDays: 30,
    description: profile.summary,
    publishUnit: `${profile.sex} · ${profile.breed}`,
    localOnly: false,
    urgent: profile.category === '赛马',
    isNew: false,
    tags: ['企业商业'],
    size,
    bidEndsAt: '2026-12-31T00:00:00.000Z',
    status: 'pending',
    skills,
  }
}

function toSupply(profile: { id: string; name: string; region: string }, skills: string[], holders: number): Entrepreneur {
  return {
    id: profile.id,
    name: profile.name,
    region: profile.region,
    isLocal: true,
    skills,
    orderCount: 10 + holders * 2,
    rating: 4.6 + Math.min(0.3, holders * 0.03),
    creditScore: 92,
    tier: '金牌工匠',
    size: 1.2 + Math.min(0.4, holders * 0.04),
  }
}

function horseDot(index: number): { size: number; budgetScale: number } {
  const featured = index >= 0 && index < 20
  return {
    size: featured ? 1.05 + (index % 5) * 0.06 : 0.78 + (Math.max(index, 0) % 4) * 0.04,
    budgetScale: featured ? 1 : 0.7,
  }
}

function breedingDot(profile: HorseProfile, index: number): { size: number; budgetScale: number } {
  const dot = horseDot(index)
  const geneCount = profile.geneIds.length
  const spread = geneCount >= 8 ? 0.24 : geneCount <= 5 ? -0.08 : 0.08
  return {
    size: Math.min(1.42, Math.max(0.7, dot.size + spread)),
    budgetScale: dot.budgetScale,
  }
}

export function buildGeneHallData(): { orders: Order[]; entrepreneurs: Entrepreneur[] } {
  const orders = HORSES.map((h, i) => {
    const dot = horseDot(i)
    return toOrder(h, h.geneIds, dot.size, dot.budgetScale)
  })
  const traits = ['万米耐力', '花形印记', '纯血祖源', '蒙古马片段', '中长途程', '体高体尺', '赛后恢复', '蹄质', '配速', '母系来历', '公马性能', '幼驹体况']
  const entrepreneurs = GENES.map((g, index) => {
    const holders = HORSES.filter((h) => h.geneIds.includes(g.id)).length
    const name = index < traits.length ? traits[index]! : `选育记录${index - traits.length + 1}`
    return toSupply({ id: g.id, name, region: '白音锡勒' }, [g.id], holders)
  })
  return { orders, entrepreneurs }
}

export function buildBreedingHallData(): { orders: Order[]; entrepreneurs: Entrepreneur[] } {
  const mares = HORSES.filter((h) => h.sex === '母马')
  const core = new Set(STALLION_IDS)
  const stallions = [
    ...STALLION_IDS.map((id) => horseById.get(id)!),
    ...HORSES.filter((h) => h.sex === '公马' && !core.has(h.id) && maresForStallion(h.id).length > 0),
  ]
  const rosterIndex = new Map(HORSES.map((h, i) => [h.id, i]))
  const orders = stallions.map((profile) => {
    const mareIds = maresForStallion(profile.id).map((f) => f.mareId)
    const dot = breedingDot(profile, rosterIndex.get(profile.id) ?? -1)
    return toOrder(profile, mareIds, dot.size, dot.budgetScale)
  })
  const entrepreneurs = mares.map((m) => {
    const dot = breedingDot(m, rosterIndex.get(m.id) ?? -1)
    const matchCount = FOALS.filter((f) => f.mareId === m.id).length
    const sizedLikeStallion = toOrder(m, [m.id], dot.size, dot.budgetScale)
    const ent = toSupply({ id: m.id, name: m.name, region: m.origin }, [m.id], Math.max(matchCount, 1))
    ent.size = dot.size
    ent.visualRadius = orderVisualRadius(sizedLikeStallion, Math.max(matchCount, 1))
    return ent
  })
  return { orders, entrepreneurs }
}

export function buildHorseHallData(systemId: HallSystemId): { orders: Order[]; entrepreneurs: Entrepreneur[] } {
  return systemId === 'training' ? buildBreedingHallData() : buildGeneHallData()
}
