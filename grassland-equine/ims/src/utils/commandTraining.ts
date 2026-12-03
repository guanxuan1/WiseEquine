import type { CommandPerson, CommandTrainingRecord } from '@/types/command'

type CourseTpl = { course: string; hours: number; mode: string; org: string; venue: string; instructor: string }

const CATALOG: Record<string, CourseTpl[]> = {
  焊接: [
    { course: '焊接工艺跟岗实训', hours: 48, mode: '线下跟岗', org: '世界工厂实训基地', venue: '世界工厂A栋焊工房', instructor: '韩师傅' },
    { course: '氩弧焊质量控制课', hours: 24, mode: '线上+实操', org: '魏县人社技能中心', venue: '人社技能中心二楼', instructor: '刘工' },
    { course: '压力容器焊缝探伤入门', hours: 20, mode: '线下', org: 'OPC技能学院', venue: '东部产业实训工场', instructor: '赵工' },
    { course: '焊接安全与劳动防护', hours: 12, mode: '线上', org: '魏县应急实训中心', venue: '线上直播教室', instructor: '孙教员' },
  ],
  装配: [
    { course: '产线装配节拍实训', hours: 32, mode: '线下跟岗', org: '世界工厂实训基地', venue: '世界工厂装配线', instructor: '周班长' },
    { course: '工装夹具规范课', hours: 16, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '陈讲师' },
    { course: '精密装配公差配合', hours: 20, mode: '线下', org: '东部产业实训工场', venue: '东部产业钳工间', instructor: '马工' },
  ],
  数控: [
    { course: '数控编程与对刀实训', hours: 40, mode: '线下', org: '东部产业实训工场', venue: '东部数控车间', instructor: '石工' },
    { course: 'CNC异常处置课', hours: 18, mode: '线上+实操', org: 'OPC技能学院', venue: '世界工厂实训基地', instructor: '冯工' },
    { course: '数控加工工艺卡编制', hours: 16, mode: '线上', org: '魏县人社技能中心', venue: '线上直播教室', instructor: '高讲师' },
  ],
  电气: [
    { course: '电气柜接线实操', hours: 36, mode: '线下', org: '世界工厂实训基地', venue: '世界工厂电气实训室', instructor: '王工' },
    { course: '低压配电巡检课', hours: 20, mode: '线上', org: '魏县人社技能中心', venue: '线上直播教室', instructor: '冯教员' },
    { course: 'PLC基础与点动调试', hours: 28, mode: '线下+实操', org: 'OPC技能学院', venue: '东部产业实训工场', instructor: '周工' },
  ],
  设备维护: [
    { course: '设备点检与润滑实训', hours: 28, mode: '线下跟岗', org: '园区运维实训点', venue: '世界工厂运维间', instructor: '曹师傅' },
    { course: '故障诊断案例课', hours: 16, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '黄讲师' },
    { course: '备件更换与停机规范', hours: 14, mode: '线下', org: '东部产业实训工场', venue: '东部维修工位', instructor: '石工' },
  ],
  消防设施: [
    { course: '消防设施维保认证班', hours: 24, mode: '线下', org: '魏县应急实训中心', venue: '应急实训中心操场', instructor: '冯教员' },
    { course: '消火栓与喷淋巡检', hours: 12, mode: '线下跟岗', org: '园区运维实训点', venue: '世界工厂消防泵房', instructor: '王工' },
  ],
  质检: [
    { course: '来料与成品质检实训', hours: 24, mode: '线下', org: '东部产业实训工场', venue: '东部质检室', instructor: '陈工' },
    { course: '三坐标测量入门', hours: 18, mode: '线下', org: 'OPC技能学院', venue: '东部计量室', instructor: '高工' },
    { course: '过程检验与不良闭环', hours: 12, mode: '线上', org: '魏县人社技能中心', venue: '线上直播教室', instructor: '贾讲师' },
  ],
  自动化: [
    { course: '产线自动化运维课', hours: 32, mode: '线上+实操', org: '世界工厂实训基地', venue: '世界工厂自动化线', instructor: '周工' },
    { course: '传感器与气动回路', hours: 16, mode: '线下', org: 'OPC技能学院', venue: '东部产业实训工场', instructor: '冯工' },
  ],
  工业机器人: [
    { course: '工业机器人示教实训', hours: 40, mode: '线下', org: '世界工厂实训基地', venue: '世界工厂机器人岛', instructor: '周工' },
    { course: '机器人安全围栏与急停', hours: 12, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '陈讲师' },
  ],
  钣金: [
    { course: '钣金折弯与焊接配合课', hours: 24, mode: '线下', org: '东部产业实训工场', venue: '东部钣金车间', instructor: '刘洋教练' },
    { course: '展开图与下料核算', hours: 14, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '石工' },
  ],
  钳工: [
    { course: '钳工基础与装配配合课', hours: 28, mode: '线下', org: '东部产业实训工场', venue: '东部钳工间', instructor: '马工' },
    { course: '攻丝划线与锉配实训', hours: 16, mode: '线下', org: '魏县人社技能中心', venue: '人社技能中心工房', instructor: '刘工' },
  ],
  气割: [
    { course: '气割安全与下料实训', hours: 16, mode: '线下', org: '世界工厂实训基地', venue: '世界工厂下料区', instructor: '韩师傅' },
    { course: '氧乙炔作业持证复训', hours: 12, mode: '线下', org: '魏县应急实训中心', venue: '应急实训中心', instructor: '孙教员' },
  ],
  直播: [
    { course: '直播脚本与场控', hours: 20, mode: '线上+实操', org: '电商园区直播学院', venue: '电商园区直播间A', instructor: '李娜教练' },
    { course: '农产品直播带货实训', hours: 18, mode: '线下', org: '梨乡文旅实训点', venue: '梨园直播棚', instructor: '孙悦教练' },
    { course: '直播合规与售后话术', hours: 10, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '吴讲师' },
  ],
  短视频: [
    { course: '短视频创作进阶班', hours: 24, mode: '线上+实操', org: 'OPC技能学院', venue: '电商园区剪辑室', instructor: '贾蓉教练' },
    { course: '鸭梨产销短视频实训', hours: 16, mode: '线下', org: '梨乡文旅实训点', venue: '梨园外拍点', instructor: '徐宁教练' },
    { course: '分镜与字幕包装课', hours: 12, mode: '线上', org: '电商园区直播学院', venue: '线上直播教室', instructor: '田甜教练' },
  ],
  电商运营: [
    { course: '电商运营与店铺诊断课', hours: 24, mode: '线上', org: '电商园区直播学院', venue: '电商园区运营教室', instructor: '赵丽教练' },
    { course: '活动节奏与转化漏斗', hours: 16, mode: '线上+实操', org: 'OPC技能学院', venue: '线上直播教室', instructor: '韩雪教练' },
  ],
  跨境电商: [
    { course: '跨境选品与物流课', hours: 22, mode: '线上', org: '电商园区直播学院', venue: '电商园区跨境教室', instructor: '赵丽教练' },
    { course: '跨境合规与退税入门', hours: 14, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '陈讲师' },
  ],
  文案: [
    { course: '鸭梨电商文案工作坊', hours: 16, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡文创工坊', instructor: '韩雪教练' },
    { course: '详情页卖点提炼课', hours: 10, mode: '线上', org: '电商园区直播学院', venue: '线上直播教室', instructor: '贾蓉教练' },
  ],
  设计: [
    { course: '品牌视觉设计进阶班', hours: 24, mode: '线上+实操', org: 'OPC技能学院', venue: '电商园区设计室', instructor: '徐宁教练' },
    { course: '主图构图与色彩课', hours: 14, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡文创工坊', instructor: '田甜教练' },
  ],
  包装设计: [
    { course: '农产品礼盒包装设计课', hours: 20, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡包装工坊', instructor: '徐宁教练' },
    { course: '包装结构与开槽打样', hours: 16, mode: '线下', org: '东部产业实训工场', venue: '东部印刷车间', instructor: '曹敏教练' },
  ],
  详情页设计: [
    { course: '电商详情页转化设计课', hours: 18, mode: '线上', org: '电商园区直播学院', venue: '电商园区设计室', instructor: '贾蓉教练' },
    { course: '移动端首屏动效课', hours: 12, mode: '线上+实操', org: 'OPC技能学院', venue: '线上直播教室', instructor: '韩雪教练' },
  ],
  仓储: [
    { course: '仓储盘点与WMS实训', hours: 20, mode: '线下跟岗', org: '电商园区仓储实训点', venue: '电商园区立体库', instructor: '吴倩教练' },
    { course: '冷链出入库规范', hours: 12, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡冷库', instructor: '曹敏教练' },
  ],
  客服: [
    { course: '电商客服话术与售后课', hours: 14, mode: '线上', org: '电商园区直播学院', venue: '电商园区客服坐席', instructor: '吴倩教练' },
    { course: '投诉升级与赔付规则', hours: 8, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '陈讲师' },
  ],
  活动策划: [
    { course: '梨乡活动全案策划课', hours: 18, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡游客中心', instructor: '马琳教练' },
    { course: '节庆引流与现场执行', hours: 12, mode: '线下跟岗', org: '梨乡文旅实训点', venue: '梨园主会场', instructor: '孙悦教练' },
  ],
  文旅讲解: [
    { course: '梨园研学讲解实训', hours: 16, mode: '线下跟岗', org: '梨乡文旅实训点', venue: '梨园步道', instructor: '马琳教练' },
    { course: '研学路线与安全带队', hours: 10, mode: '线下', org: '魏县文旅实训中心', venue: '梨乡游客中心', instructor: '田甜教练' },
  ],
  摄影: [
    { course: '农产品静物摄影课', hours: 16, mode: '线下', org: '梨乡文旅实训点', venue: '梨乡影棚', instructor: '田甜教练' },
    { course: '梨园外拍构图实训', hours: 12, mode: '线下跟岗', org: '梨乡文旅实训点', venue: '梨园外拍点', instructor: '徐宁教练' },
  ],
}

const COMMON: CourseTpl[] = [
  { course: 'OPC协同平台操作认证', hours: 8, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '系统导师' },
  { course: '安全生产与现场规范', hours: 12, mode: '线上+线下', org: '魏县人社技能中心', venue: '人社技能中心一楼', instructor: '孙教员' },
  { course: '信用与履约合规课', hours: 10, mode: '线上', org: 'OPC技能学院', venue: '线上直播教室', instructor: '陈讲师' },
  { course: '职业素养与沟通协作', hours: 8, mode: '线上', org: '魏县人社技能中心', venue: '线上直播教室', instructor: '高讲师' },
  { course: '急救与应急疏散演练', hours: 6, mode: '线下', org: '魏县应急实训中心', venue: '应急实训中心操场', instructor: '冯教员' },
]

const COMMON_SKILL = ['平台', '安全', '合规', '素养', '应急']

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function pickDate(seed: string, i: number) {
  const h = hash(`${seed}-${i}`)
  const month = 1 + (h % 12)
  const day = 1 + ((h >> 4) % 27)
  const year = 2024 + ((h >> 8) % 2)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function isRelated(course: string, skill: string, projectSkills: string[]) {
  if (!projectSkills.length) return false
  if (projectSkills.includes(skill)) return true
  return projectSkills.some((s) => course.includes(s) || (s.length >= 2 && course.includes(s.slice(0, 2))))
}

function toRecord(
  person: CommandPerson,
  tpl: CourseTpl,
  skill: string,
  idx: number,
  inProgress: boolean,
  projectSkills: string[],
): CommandTrainingRecord {
  const start = pickDate(person.id, idx)
  const days = Math.max(2, Math.round(tpl.hours / 6))
  const h = hash(person.id + tpl.course)
  const score = inProgress ? 0 : 72 + (h % 27)
  const excellent = !inProgress && score >= 90
  return {
    course: tpl.course,
    skill,
    hours: tpl.hours,
    mode: tpl.mode,
    date: start,
    period: `${start} ~ ${addDays(start, days)}`,
    org: tpl.org,
    venue: tpl.venue,
    instructor: tpl.instructor,
    score,
    certNo: inProgress ? '—' : `WX-OPC-${person.id.slice(-3)}-${String(1000 + (h % 9000))}`,
    certificate: inProgress ? '在训' : excellent ? '优秀学员' : '结业证书',
    result: inProgress ? '在训' : excellent ? '优秀' : '合格',
    related: isRelated(tpl.course, skill, projectSkills),
  }
}

export function buildPersonTrainings(person: CommandPerson, projectSkills: string[] = []): CommandTrainingRecord[] {
  const items: CommandTrainingRecord[] = []
  let idx = 0
  person.skills.forEach((skill, si) => {
    const list = CATALOG[skill] ?? [
      {
        course: `${skill}专项实训`,
        hours: 16,
        mode: '线上',
        org: 'OPC技能学院',
        venue: '线上直播教室',
        instructor: '系统导师',
      },
    ]
    const take = 2 + (hash(person.id + skill) % Math.min(2, list.length))
    for (let j = 0; j < Math.min(take, list.length); j++) {
      const inProgress = person.status === '见习中' && si === 0 && j === 0
      items.push(toRecord(person, list[j], skill, idx++, inProgress, projectSkills))
    }
  })
  COMMON.forEach((c, i) => {
    items.push(toRecord(person, c, COMMON_SKILL[i] || '公共', idx++, false, projectSkills))
  })
  return items.sort((a, b) => Number(Boolean(b.related)) - Number(Boolean(a.related)) || b.date.localeCompare(a.date))
}

export function markRelatedTrainings(records: CommandTrainingRecord[], projectSkills: string[]) {
  return records
    .map((r) => ({ ...r, related: isRelated(r.course, r.skill, projectSkills) }))
    .sort((a, b) => Number(Boolean(b.related)) - Number(Boolean(a.related)) || b.date.localeCompare(a.date))
}

export function attachTrainings(persons: CommandPerson[]): CommandPerson[] {
  return persons.map((p) => ({
    ...p,
    trainings: p.trainings?.length ? p.trainings : buildPersonTrainings(p),
  }))
}

export function summarizeTrainings(records: CommandTrainingRecord[]) {
  const related = records.filter((r) => r.related)
  const hours = records.reduce((s, r) => s + r.hours, 0)
  const inTrain = records.filter((r) => r.result === '在训').length
  return {
    total: records.length,
    related: related.length,
    hours,
    inTrain,
    headline: related[0]?.course || records.find((r) => r.result === '在训')?.course || records[0]?.course || '暂无培训档案',
  }
}
