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
