export const scenes = [
  {
    id: 'genetics', topic: '基因数据库', title: '沿标记，读亲缘',
    intro: '样本属于哪一匹马？在规划的基因数据库里，个体登记号将串起样本编号、实验室报告与采集日期。',
    detail: '核验亲缘时，实验室逐个比对子代与候选父母的遗传标记。档案保留候选关系、报告来源和复核结果，供育种人员回查。',
  },
  {
    id: 'gait', topic: '跑姿传感', title: '听见落蹄的节奏',
    intro: '一只蹄从触地到离地，是一次支撑。规划中的跑姿档案会把带时间戳的影像与可穿戴惯性传感器信号对齐。',
    detail: '逐步回看支撑与摆动的交替，再看相邻两步隔了多久。步态、地面和传感器佩戴位置随片段保存，方便复核所见的动作。',
  },
  {
    id: 'training', topic: '训练记录与分析', title: '重看同一段直道',
    intro: '把目光停在护栏的一根立柱上。马经过时，骑手的上身怎样起伏，前后蹄又怎样交替落下？',
    detail: '记录训练时，可以把机位、马匹和课目随片段保存。下次回到同一段直道，就能把两趟影像对在同一个路标上。',
  },
  {
    id: 'cohort', topic: '产业分析', title: '追踪同一批马',
    intro: '从一个牧场、同一出生年度的幼驹出发。以个体编号去重，从首次建档追踪到每匹马满三周岁，串起育种、生产测定与销售记录。',
    detail: '想看上拍覆盖情况，分母取全部建档个体。想看已上拍马匹的成交去向，分母改为有上拍记录的个体。缺少公开成交凭据的马单列为未知。',
  },
] as const

// Schematic genotype pairs. Each foal marker shares one allele with each candidate parent.
const pedigreeRows = [
  { label: '候选父马', markers: [[0, 1], [3, 1], [4, 2], [0, 4]] },
  { label: '子代', markers: [[1, 3], [3, 2], [2, 1], [0, 2]] },
  { label: '候选母马', markers: [[3, 4], [0, 2], [1, 0], [2, 3]] },
]

export const markerRows = pedigreeRows.map((row, rowIndex) => ({
  label: row.label,
  markers: row.markers.map((pair, markerIndex) => {
    const [sire, dam] = pedigreeRows[1].markers[markerIndex]
    return pair.map(value => ({
      value,
      from: value === sire && rowIndex !== 2 ? 'sire' : value === dam && rowIndex !== 0 ? 'dam' : undefined,
    }))
  }),
}))

export const stages = ['建档', '测定', '上拍', '成交'] as const
export const horses = [
  { name: '甲驹', records: [true, true, true, true] },
  { name: '乙驹', records: [true, true, true, false] },
  { name: '丙驹', records: [true, true, false, false] },
]

export const cohorts = [
  { title: '建档全批', horses, note: '登记过的三匹幼驹各占一行。后续的测定和交易，都接在这匹马的记录上。' },
  { title: '有上拍记录', horses: horses.filter(horse => horse.records[2]), note: '甲驹与乙驹都曾上拍。甲驹有成交记录，乙驹的公开成交结果仍为未知。' },
]

// Unitless illustrative samples. The event positions share the chart's horizontal scale.
export const contact = 90
export const liftOff = 278
export const gaitSamples = [
  [0, 0], [20, 0], [30, 2], [48, 0], [58, -4], [72, 2], [80, 1], [86, 13],
  [contact, 62], [99, -16], [110, 16], [120, 8], [132, 3], [151, 5], [169, 2],
  [185, 3], [202, 3], [224, 0], [242, 0], [253, 7], [260, 2], [271, 10],
  [liftOff, 43], [290, -9], [306, 6], [322, 5], [356, 15], [384, 11],
  [409, -1], [433, -6], [451, -1], [463, 3], [480, 3],
].map(([position, signal]) => ({ position, signal }))
