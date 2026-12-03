import type { MetricCode } from './types'

const dates = ['2025-09-12', '2026-01-18', '2026-05-06', '2026-09-02']
const coats = ['骝', '黑', '青', '栗', '花']

export interface DemoMeasure {
  date: string
  metric: MetricCode
  value: number
  unit: string
}

export interface DemoDossier {
  birth: string
  coat: string
  measures: DemoMeasure[]
}

export interface DemoEvent {
  record_id: string
  date: string
  event_name: string
  class_name: string
  result_summary: string
  rank: string
}

const meets = [
  { date: '2026-08-08', event_name: '演示耐力赛', class_name: '20 公里', pace: 3120, span: 420 },
  { date: '2025-07-20', event_name: '演示那达慕走马赛', class_name: '5000 米', pace: 500, span: 80 },
  { date: '2024-08-16', event_name: '演示那达慕速度赛', class_name: '1000 米', pace: 68, span: 18 },
] as const

function seed(id: string) {
  let n = 2166136261
  for (const char of id) n = Math.imul(n ^ char.charCodeAt(0), 16777619)
  return n >>> 0
}

export function demoDossier(horseId: string): DemoDossier {
  const n = seed(horseId)
  const height = 146 + (n % 16)
  const weight = 386 + ((n >>> 4) % 70)
  const girth = 166 + ((n >>> 8) % 16)
  const length = 148 + ((n >>> 12) % 14)
  const year = 2012 + (n % 10)
  const measures: DemoMeasure[] = dates.flatMap((date, index) => [
    { date, metric: 'height', value: height + index, unit: 'cm' },
    { date, metric: 'weight', value: weight + index * 4, unit: 'kg' },
    { date, metric: 'girth', value: girth + Math.min(index, 2), unit: 'cm' },
    { date, metric: 'length', value: length + Math.min(index, 2), unit: 'cm' },
  ])
  return {
    birth: `${year}-04-${String((n % 27) + 1).padStart(2, '0')}`,
    coat: coats[n % coats.length],
    measures,
  }
}

export function demoEvents(horseId: string): DemoEvent[] {
  const n = seed(horseId)
  return meets.map((meet, index) => {
    const total = meet.pace + ((n >>> (index * 5)) % meet.span)
    const rank = 1 + ((n >>> (8 + index * 3)) % 6)
    return {
      record_id: `CP-DEMO-${horseId}-${index + 1}`,
      date: meet.date,
      event_name: meet.event_name,
      class_name: meet.class_name,
      rank: `第 ${rank}`,
      result_summary: `${clock(total)}（演示摘录，不是赛事系统发布的成绩）`,
    }
  })
}

function clock(total: number) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
