import { createBreedingSnapshot } from '../../breeding/catalog'

// 固定演示报价。序列只用于阅读涨跌和缺测，不是挂牌、成交或评估价值。
export const MARKET_AS_OF = '2026-12-01'
export const MARKET_SPANS = [7, 30, 90, 365] as const
export type MarketSpan = (typeof MARKET_SPANS)[number]
export type MarketSort = 'price' | 'change'
export type MarketSex = 'stallion' | 'mare' | 'gelding'
export type QuoteTone = 'up' | 'down' | 'flat' | 'none'

export const marketSexLabel: Record<MarketSex, string> = {
  stallion: '公马',
  mare: '母马',
  gelding: '骟马',
}

export interface QuotePoint {
  date: string
  price: number | null
}

export interface QuoteSummary {
  first: number | null
  last: number | null
  high: number | null
  low: number | null
  priced: number
  missing: number
  start: string | null
  end: string | null
}

export interface QuoteChange {
  tone: QuoteTone
  percent: string
  text: string
}

export interface MarketHorse {
  id: string
  name: string
  sex: MarketSex
  coat: string
  birth: string | null
  base: string
  source: string
  photo: string
  sceneAlt: string
  role: string
  tags: string[]
  summary: string
  sire: string
  sireId: string | null
  dam: string
  damId: string | null
  height: string | null
  status: 'quoting' | 'paused'
  leaveLabel: '已转出' | '已归档' | null
  pauseNote: string | null
  quotes: QuotePoint[]
}

interface QuoteSeed {
  end: string
  anchor: number
  drift: number
  wave: number
  phase: number
  gaps?: number[]
}

export function shiftDate(iso: string, days: number) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function buildQuoteSeries(seed: QuoteSeed): QuotePoint[] {
  const gaps = new Set((seed.gaps ?? []).map(offset => shiftDate(seed.end, -offset)))
  const start = shiftDate(seed.end, -364)
  const points: QuotePoint[] = []
  for (let index = 0; index < 365; index += 1) {
    const date = shiftDate(start, index)
    if (gaps.has(date)) {
      points.push({ date, price: null })
      continue
    }
    const progress = index / 364
    const trend = 1 - seed.drift + seed.drift * progress
    const wave = 1 + seed.wave * Math.sin(seed.phase + index / 9.5)
    const ripple = 1 + seed.wave * 0.28 * Math.sin(seed.phase * 1.6 + index / 3.1)
    const price = Math.max(1000, Math.round(seed.anchor * trend * wave * ripple / 100) * 100)
    points.push({ date, price })
  }
  return points
}

export function parseSpan(value: string | null): MarketSpan {
  const span = Number(value)
  return MARKET_SPANS.includes(span as MarketSpan) ? span as MarketSpan : 30
}

export function sliceWindow(quotes: QuotePoint[], span: MarketSpan) {
  return quotes.slice(-span)
}

export function quotesOnDates(quotes: QuotePoint[], dates: string[]): QuotePoint[] {
  const prices = new Map(quotes.map(point => [point.date, point.price]))
  return dates.map(date => ({ date, price: prices.get(date) ?? null }))
}

export function roleQuoteAverage(role: string, dates: string[]): QuotePoint[] {
  const peers = marketHorses.filter(horse => horse.role === role && horse.status === 'quoting')
  const prices = peers.map(horse => new Map(horse.quotes.map(point => [point.date, point.price])))
  return dates.map(date => {
    const day = prices.flatMap(series => {
      const price = series.get(date)
      return price == null ? [] : [price]
    })
    return { date, price: day.length ? Math.round(day.reduce((sum, price) => sum + price, 0) / day.length) : null }
  })
}

export function summarize(points: QuotePoint[]): QuoteSummary {
  const priced = points.flatMap(point => point.price == null ? [] : [point.price])
  const dated = points.filter(point => point.price != null)
  return {
    first: priced[0] ?? null,
    last: priced[priced.length - 1] ?? null,
    high: priced.length ? Math.max(...priced) : null,
    low: priced.length ? Math.min(...priced) : null,
    priced: priced.length,
    missing: points.length - priced.length,
    start: points[0]?.date ?? dated[0]?.date ?? null,
    end: points[points.length - 1]?.date ?? null,
  }
}

export function describeChange(summary: QuoteSummary): QuoteChange {
  if (summary.first == null || summary.last == null || summary.first === 0) {
    return { tone: 'none', percent: '—', text: '涨跌未知' }
  }
  const diff = summary.last - summary.first
  if (diff === 0) return { tone: 'flat', percent: '持平', text: '持平' }
  const ratio = diff / summary.first
  const percent = `${ratio > 0 ? '+' : ''}${(ratio * 100).toFixed(1)}%`
  return {
    tone: diff > 0 ? 'up' : 'down',
    percent,
    text: `${formatSignedYuan(diff)} 元，${percent}`,
  }
}

export function dayDelta(quotes: QuotePoint[], index: number) {
  const price = quotes[index]?.price
  if (price == null) return '缺测'
  if (index <= 0) return '—'
  const previous = quotes[index - 1]?.price
  if (previous == null) return '上日缺测'
  if (price === previous) return '持平'
  return `${formatSignedYuan(price - previous)} 元`
}

export function chartDomain(points: QuotePoint[]): [number, number] | null {
  const summary = summarize(points)
  if (summary.low == null || summary.high == null) return null
  const pad = Math.max(500, Math.round((summary.high - summary.low) * 0.14))
  return [summary.low - pad, summary.high + pad]
}

export function chartTicks(points: QuotePoint[], span: MarketSpan) {
  if (span <= 7) return points.map(point => point.date)
  if (span <= 30) return points.filter((_, index) => index % 5 === 0).map(point => point.date)
  if (span === 90) return points.filter(point => point.date.endsWith('-01') || point.date.endsWith('-15')).map(point => point.date)
  return points.filter(point => point.date.endsWith('-01')).map(point => point.date)
}

export interface SparkPoint {
  x: number
  y: number
}

export function sparkline(points: QuotePoint[], width: number, height: number): SparkPoint[][] {
  const prices = points.flatMap(point => point.price == null ? [] : [point.price])
  if (!prices.length) return []
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const span = max - min || 1
  const last = Math.max(points.length - 1, 1)
  const runs: SparkPoint[][] = []
  let run: SparkPoint[] = []
  points.forEach((point, index) => {
    if (point.price == null) {
      if (run.length) runs.push(run)
      run = []
      return
    }
    run.push({
      x: (index / last) * width,
      y: height - 5 - ((point.price - min) / span) * (height - 10),
    })
  })
  if (run.length) runs.push(run)
  return runs
}

export function formatYuan(value: number) {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatSignedYuan(value: number) {
  return new Intl.NumberFormat('zh-CN', {
    signDisplay: 'exceptZero',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatAxisYuan(value: number) {
  const absolute = Math.abs(value)
  if (absolute >= 10000) {
    const wan = value / 10000
    const digits = Math.abs(wan) >= 10 ? 0 : 1
    return `${wan.toFixed(digits)}万`
  }
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 }).format(value)
}

export function formatBirth(iso: string | null) {
  if (!iso) return '待补充'
  const [year, month, day] = iso.split('-')
  return `${year}年${Number(month)}月${Number(day)}日`
}

export function shortDate(iso: string) {
  const [, month, day] = iso.split('-')
  return `${Number(month)}/${Number(day)}`
}

interface QuotePreset {
  anchor: number
  drift: number
  wave: number
  phase: number
  gaps?: number[]
  role: string
  summary: string
}

const quotePresets: Record<string, QuotePreset> = {
  'SHM-0002': { role: '种用', anchor: 189000, drift: 0.08, wave: 0.028, phase: 0.4, summary: '档案里的种用公马。报价停在高位，用来看一条缓升的曲线。' },
  'SHM-0004': { role: '种用', anchor: 167200, drift: 0.02, wave: 0.02, phase: 1.4, summary: '年长种用公马。报价长期停在高位，起伏比赛马小。' },
  'SHM-0006': { role: '赛用', anchor: 148000, drift: -0.05, wave: 0.07, phase: 2.2, summary: '赛用公马。报价起伏更大，用来和种用马的平稳曲线对照。' },
  'SHM-0001': { role: '种用', anchor: 131500, drift: 0.06, wave: 0.032, phase: 0.9, summary: '种用母马。报价随近月缓缓上行，中间没有缺测。' },
  'SHM-0014': { role: '赛用', anchor: 98100, drift: 0.11, wave: 0.045, phase: 4.1, summary: '赛用公马。报价处在中位，近月有一次明显抬升。' },
  'SHM-0015': { role: '种用', anchor: 88700, drift: 0.03, wave: 0.034, phase: 3.3, summary: '种用母马。报价在中位来回，没有单日跳空。' },
  'SHM-0003': { role: '种用', anchor: 85100, drift: -0.01, wave: 0.018, phase: 5.1, summary: '种用母马。报价变化不大，用来看一条几乎走平的线。' },
  'SHM-0022': { role: '骑乘', anchor: 76000, drift: -0.1, wave: 0.03, phase: 1.8, summary: '骑乘公马。报价从序列开头的位置慢慢回落。' },
  'SHM-0023': { role: '未定', anchor: 68100, drift: 0.22, wave: 0.04, phase: 2.7, summary: '用途未定的母马。报价从较低的位置抬上来，涨幅在这组样例里偏大。' },
  'SHM-0021': { role: '未定', anchor: 50000, drift: 0.14, wave: 0.036, phase: 4.6, gaps: [20, 19, 18], summary: '用途未定的母马。2026 年 11 月有三日没有报价，缺测日留空，不记成 0 元。' },
  'SHM-0020': { role: '未定', anchor: 37200, drift: 0.16, wave: 0.05, phase: 0.6, summary: '2024 年出生、用途未定。报价低于同场的成年马。' },
  'SHM-0016': { role: '骑乘', anchor: 70707, drift: 0.01, wave: 0.03, phase: 1.1, summary: '骑乘骟马。档案在 2025 年 3 月 1 日记为已转出，此后不再报价。' },
}

const roleById: Record<string, string> = {
  'SHM-0001': '种用',
  'SHM-0002': '种用',
  'SHM-0003': '种用',
  'SHM-0004': '种用',
  'SHM-0005': '种用',
  'SHM-0006': '赛用',
  'SHM-0007': '种用',
  'SHM-0008': '种用',
  'SHM-0009': '种用',
  'SHM-0010': '赛用',
  'SHM-0011': '种用',
  'SHM-0012': '赛用',
  'SHM-0013': '种用',
  'SHM-0014': '赛用',
  'SHM-0015': '种用',
  'SHM-0016': '骑乘',
  'SHM-0017': '种用',
  'SHM-0018': '赛用',
  'SHM-0019': '未定',
  'SHM-0020': '未定',
  'SHM-0021': '未定',
  'SHM-0022': '骑乘',
  'SHM-0023': '未定',
  'SHM-0024': '种用',
  'SHM-0025': '种用',
  'SHM-0026': '骑乘',
  'SHM-0027': '未定',
  'SHM-0028': '种用',
  'SHM-0029': '赛用',
  'SHM-0030': '种用',
  'SHM-0031': '种用',
  'SHM-0032': '种用',
  'SHM-0033': '种用',
  'SHM-0034': '种用',
  'SHM-0035': '种用',
  'SHM-0036': '种用',
  'SHM-0037': '种用',
  'SHM-0038': '种用',
  'SHM-0039': '种用',
  'SHM-0040': '种用',
  'SHM-0041': '赛用',
  'SHM-0042': '种用',
  'SHM-0043': '赛用',
  'SHM-0044': '种用',
  'SHM-0045': '赛用',
  'SHM-0046': '种用',
  'SHM-0047': '赛用',
  'SHM-0048': '种用',
  'SHM-0049': '种用',
  'SHM-0050': '种用',
  'SHM-0051': '种用',
  'SHM-0052': '赛用',
  'SHM-0053': '骑乘',
  'SHM-0054': '未定',
  'SHM-0055': '未定',
  'SHM-0056': '赛用',
  'SHM-0057': '骑乘',
  'SHM-0058': '未定',
  'SHM-0059': '种用',
  'SHM-0060': '赛用',
  'SHM-0061': '骑乘',
  'SHM-0062': '种用',
  'SHM-0063': '未定',
  'SHM-0064': '未定',
  'SHM-0065': '骑乘',
  'SHM-0066': '未定',
  'SHM-0067': '骑乘',
  'SHM-0068': '赛用',
  'SHM-0069': '骑乘',
  'SHM-0070': '未定',
  'SHM-0071': '骑乘',
  'SHM-0072': '骑乘',
  'SHM-0073': '种用',
  'SHM-0074': '种用',
  'SHM-0075': '赛用',
  'SHM-0076': '种用',
  'SHM-0077': '种用',
  'SHM-0078': '骑乘',
  'SHM-0079': '骑乘',
  'SHM-0080': '种用',
  'SHM-0081': '种用',
  'SHM-0082': '未定',
  'SHM-0083': '种用',
  'SHM-0084': '赛用',
  'SHM-0085': '种用',
  'SHM-0086': '未定',
  'SHM-0087': '未定',
  'SHM-0088': '种用',
  'SHM-0089': '未定',
  'SHM-0090': '种用',
  'SHM-0091': '种用',
  'SHM-0092': '种用',
  'SHM-0093': '骑乘',
  'SHM-0094': '骑乘',
  'SHM-0095': '种用',
  'SHM-0096': '未定',
  'SHM-0097': '赛用',
  'SHM-0098': '种用',
  'SHM-0099': '骑乘',
  'SHM-0100': '种用',
}

const heights: Record<string, string> = {
  'SHM-0001': '156 厘米（2026-09-15 测定）',
  'SHM-0002': '160 厘米（2026-09-02 测定）',
  'SHM-0003': '155 厘米（2026-08-22 测定）',
  'SHM-0004': '152 厘米（2026-11-27 测定）',
  'SHM-0005': '157 厘米（2026-09-11 测定）',
  'SHM-0006': '153 厘米（2026-11-15 测定）',
  'SHM-0007': '150 厘米（2026-11-17 测定）',
  'SHM-0008': '160 厘米（2026-11-28 测定）',
  'SHM-0009': '157 厘米（2026-11-09 测定）',
  'SHM-0010': '161 厘米（2026-10-19 测定）',
  'SHM-0011': '157 厘米（2026-10-12 测定）',
  'SHM-0012': '153 厘米（2026-07-17 测定）',
  'SHM-0013': '150 厘米（2026-10-05 测定）',
  'SHM-0014': '163 厘米（2026-09-03 测定）',
  'SHM-0015': '158 厘米（2026-07-15 测定）',
  'SHM-0016': '155 厘米（2026-11-23 测定）',
  'SHM-0017': '157 厘米（2026-08-02 测定）',
  'SHM-0018': '154 厘米（2026-07-06 测定）',
  'SHM-0019': '157 厘米（2026-08-24 测定）',
  'SHM-0020': '154 厘米（2026-08-03 测定）',
  'SHM-0021': '146 厘米（2026-09-20 测定）',
  'SHM-0022': '154 厘米（2026-07-14 测定）',
  'SHM-0023': '151 厘米（2026-08-01 测定）',
  'SHM-0024': '156 厘米（2026-09-14 测定）',
  'SHM-0025': '152 厘米（2026-09-16 测定）',
  'SHM-0026': '152 厘米（2026-10-09 测定）',
  'SHM-0027': '163 厘米（2026-07-20 测定）',
  'SHM-0028': '147 厘米（2026-09-09 测定）',
  'SHM-0029': '155 厘米（2026-07-27 测定）',
  'SHM-0030': '158 厘米（2026-08-25 测定）',
  'SHM-0031': '158 厘米（2026-09-05 测定）',
  'SHM-0032': '153 厘米（2026-11-26 测定）',
  'SHM-0033': '163 厘米（2026-08-06 测定）',
  'SHM-0034': '156 厘米（2026-10-12 测定）',
  'SHM-0035': '157 厘米（2026-08-14 测定）',
  'SHM-0036': '154 厘米（2026-11-17 测定）',
  'SHM-0037': '163 厘米（2026-10-24 测定）',
  'SHM-0038': '154 厘米（2026-11-19 测定）',
  'SHM-0039': '156 厘米（2026-07-17 测定）',
  'SHM-0040': '157 厘米（2026-11-21 测定）',
  'SHM-0041': '164 厘米（2026-08-22 测定）',
  'SHM-0042': '149 厘米（2026-08-25 测定）',
  'SHM-0043': '155 厘米（2026-07-01 测定）',
  'SHM-0044': '148 厘米（2026-10-11 测定）',
  'SHM-0045': '152 厘米（2026-10-12 测定）',
  'SHM-0046': '147 厘米（2026-08-03 测定）',
  'SHM-0047': '160 厘米（2026-09-11 测定）',
  'SHM-0048': '148 厘米（2026-10-06 测定）',
  'SHM-0049': '148 厘米（2026-08-05 测定）',
  'SHM-0050': '152 厘米（2026-10-17 测定）',
  'SHM-0051': '152 厘米（2026-09-01 测定）',
  'SHM-0052': '154 厘米（2026-09-02 测定）',
  'SHM-0053': '152 厘米（2026-10-05 测定）',
  'SHM-0054': '158 厘米（2026-09-04 测定）',
  'SHM-0055': '160 厘米（2026-09-05 测定）',
  'SHM-0056': '162 厘米（2026-09-06 测定）',
  'SHM-0057': '164 厘米（2026-09-07 测定）',
  'SHM-0058': '150 厘米（2026-09-26 测定）',
  'SHM-0059': '157 厘米（2026-09-09 测定）',
  'SHM-0060': '161 厘米（2026-09-10 测定）',
  'SHM-0061': '152 厘米（2026-09-11 测定）',
  'SHM-0062': '154 厘米（2026-09-12 测定）',
  'SHM-0063': '161 厘米（2026-07-23 测定）',
  'SHM-0064': '158 厘米（2026-09-14 测定）',
  'SHM-0065': '160 厘米（2026-09-15 测定）',
  'SHM-0066': '162 厘米（2026-09-16 测定）',
  'SHM-0067': '164 厘米（2026-09-17 测定）',
  'SHM-0068': '155 厘米（2026-08-10 测定）',
  'SHM-0069': '157 厘米（2026-09-19 测定）',
  'SHM-0070': '161 厘米（2026-09-20 测定）',
  'SHM-0071': '158 厘米（2026-09-22 测定）',
  'SHM-0072': '148 厘米（2026-10-04 测定）',
  'SHM-0073': '158 厘米（2026-11-11 测定）',
  'SHM-0074': '161 厘米（2026-10-08 测定）',
  'SHM-0075': '161 厘米（2026-10-22 测定）',
  'SHM-0076': '156 厘米（2026-08-01 测定）',
  'SHM-0077': '158 厘米（2026-09-25 测定）',
  'SHM-0078': '158 厘米（2026-08-18 测定）',
  'SHM-0079': '152 厘米（2026-10-23 测定）',
  'SHM-0080': '157 厘米（2026-08-10 测定）',
  'SHM-0081': '152 厘米（2026-10-17 测定）',
  'SHM-0082': '158 厘米（2026-11-08 测定）',
  'SHM-0083': '160 厘米（2026-10-02 测定）',
  'SHM-0084': '153 厘米（2026-09-26 测定）',
  'SHM-0085': '164 厘米（2026-09-24 测定）',
  'SHM-0086': '154 厘米（2026-10-15 测定）',
  'SHM-0087': '164 厘米（2026-11-26 测定）',
  'SHM-0088': '156 厘米（2026-11-21 测定）',
  'SHM-0089': '155 厘米（2026-11-10 测定）',
  'SHM-0090': '147 厘米（2026-09-28 测定）',
  'SHM-0091': '157 厘米（2026-11-07 测定）',
  'SHM-0092': '155 厘米（2026-08-16 测定）',
  'SHM-0093': '153 厘米（2026-10-02 测定）',
  'SHM-0094': '149 厘米（2026-08-08 测定）',
  'SHM-0095': '161 厘米（2026-11-10 测定）',
  'SHM-0096': '158 厘米（2026-10-11 测定）',
  'SHM-0097': '147 厘米（2026-10-24 测定）',
  'SHM-0098': '164 厘米（2026-08-06 测定）',
  'SHM-0099': '157 厘米（2026-10-12 测定）',
  'SHM-0100': '155 厘米（2026-08-07 测定）',
}

const quoteAnchors: Record<string, number> = {
  'SHM-0001': 131500,
  'SHM-0002': 189000,
  'SHM-0003': 85100,
  'SHM-0004': 167200,
  'SHM-0005': 104700,
  'SHM-0006': 148000,
  'SHM-0007': 99900,
  'SHM-0008': 153900,
  'SHM-0009': 149000,
  'SHM-0010': 164700,
  'SHM-0011': 144900,
  'SHM-0013': 149600,
  'SHM-0014': 98100,
  'SHM-0015': 88700,
  'SHM-0017': 65600,
  'SHM-0018': 129600,
  'SHM-0019': 84400,
  'SHM-0020': 37200,
  'SHM-0021': 50000,
  'SHM-0022': 76000,
  'SHM-0023': 68100,
  'SHM-0025': 85300,
  'SHM-0026': 112600,
  'SHM-0027': 87100,
  'SHM-0028': 68000,
  'SHM-0030': 94100,
  'SHM-0051': 141000,
  'SHM-0052': 237000,
  'SHM-0053': 98000,
  'SHM-0054': 67000,
  'SHM-0055': 49000,
  'SHM-0056': 285000,
  'SHM-0057': 60000,
  'SHM-0059': 92000,
  'SHM-0060': 161000,
  'SHM-0061': 86000,
  'SHM-0062': 43000,
  'SHM-0063': 54000,
  'SHM-0064': 59000,
  'SHM-0065': 70000,
  'SHM-0067': 63000,
  'SHM-0068': 258000,
  'SHM-0069': 80000,
  'SHM-0070': 32000,
  'SHM-0071': 84200,
  'SHM-0072': 49600,
  'SHM-0073': 166900,
  'SHM-0074': 206700,
  'SHM-0075': 204500,
  'SHM-0076': 156400,
  'SHM-0077': 167100,
  'SHM-0078': 66300,
  'SHM-0079': 57600,
  'SHM-0080': 133900,
  'SHM-0081': 152300,
  'SHM-0083': 129800,
  'SHM-0084': 126000,
  'SHM-0085': 167500,
  'SHM-0086': 40400,
  'SHM-0087': 62400,
  'SHM-0088': 113000,
  'SHM-0089': 85500,
  'SHM-0090': 125000,
  'SHM-0091': 183000,
  'SHM-0092': 93100,
  'SHM-0093': 37400,
  'SHM-0094': 74900,
  'SHM-0095': 138100,
  'SHM-0097': 131600,
  'SHM-0098': 168900,
  'SHM-0099': 49800,
  'SHM-0100': 135800,
}

const horseSourceById: Record<string, string> = {
  'SHM-0001': '锡林郭勒种马场',
  'SHM-0002': '可汗御马苑',
  'SHM-0003': '察哈尔育种点',
  'SHM-0004': '可汗御马苑',
  'SHM-0005': '锡林郭勒种马场',
  'SHM-0006': '呼伦贝尔合作点',
  'SHM-0007': '可汗御马苑',
  'SHM-0008': '可汗御马苑',
  'SHM-0009': '锡林郭勒种马场',
  'SHM-0010': '可汗御马苑',
  'SHM-0011': '可汗御马苑',
  'SHM-0012': '可汗御马苑',
  'SHM-0013': '察哈尔育种点',
  'SHM-0014': '可汗御马苑',
  'SHM-0015': '可汗御马苑',
  'SHM-0016': '呼伦贝尔合作点',
  'SHM-0017': '可汗御马苑',
  'SHM-0018': '可汗御马苑',
  'SHM-0019': '可汗御马苑',
  'SHM-0020': '锡林郭勒种马场',
  'SHM-0021': '可汗御马苑',
  'SHM-0022': '呼伦贝尔合作点',
  'SHM-0023': '锡林郭勒种马场',
  'SHM-0024': '察哈尔育种点',
  'SHM-0025': '可汗御马苑',
  'SHM-0026': '可汗御马苑',
  'SHM-0027': '可汗御马苑',
  'SHM-0028': '可汗御马苑',
  'SHM-0029': '可汗御马苑',
  'SHM-0030': '察哈尔育种点',
  'SHM-0031': '锡林郭勒种马场',
  'SHM-0032': '可汗御马苑',
  'SHM-0033': '可汗御马苑',
  'SHM-0034': '锡林郭勒种马场',
  'SHM-0035': '可汗御马苑',
  'SHM-0036': '可汗御马苑',
  'SHM-0037': '呼伦贝尔合作点',
  'SHM-0038': '可汗御马苑',
  'SHM-0039': '呼伦贝尔合作点',
  'SHM-0040': '可汗御马苑',
  'SHM-0041': '察哈尔育种点',
  'SHM-0042': '可汗御马苑',
  'SHM-0043': '可汗御马苑',
  'SHM-0044': '锡林郭勒种马场',
  'SHM-0045': '可汗御马苑',
  'SHM-0046': '可汗御马苑',
  'SHM-0047': '可汗御马苑',
  'SHM-0048': '呼伦贝尔合作点',
  'SHM-0049': '可汗御马苑',
  'SHM-0050': '察哈尔育种点',
  'SHM-0051': '锡林郭勒种马场',
  'SHM-0052': '可汗御马苑',
  'SHM-0053': '可汗御马苑',
  'SHM-0054': '科尔沁繁育基地',
  'SHM-0055': '可汗御马苑',
  'SHM-0056': '可汗御马苑',
  'SHM-0057': '呼伦贝尔合作点',
  'SHM-0058': '可汗御马苑',
  'SHM-0059': '锡林郭勒种马场',
  'SHM-0060': '察哈尔育种点',
  'SHM-0061': '可汗御马苑',
  'SHM-0062': '可汗御马苑',
  'SHM-0063': '可汗御马苑',
  'SHM-0064': '可汗御马苑',
  'SHM-0065': '可汗御马苑',
  'SHM-0066': '科尔沁繁育基地',
  'SHM-0067': '可汗御马苑',
  'SHM-0068': '察哈尔育种点',
  'SHM-0069': '呼伦贝尔合作点',
  'SHM-0070': '可汗御马苑',
  'SHM-0071': '可汗御马苑',
  'SHM-0072': '呼伦贝尔合作点',
  'SHM-0073': '可汗御马苑',
  'SHM-0074': '可汗御马苑',
  'SHM-0075': '可汗御马苑',
  'SHM-0076': '科尔沁繁育基地',
  'SHM-0077': '察哈尔育种点',
  'SHM-0078': '可汗御马苑',
  'SHM-0079': '锡林郭勒种马场',
  'SHM-0080': '可汗御马苑',
  'SHM-0081': '可汗御马苑',
  'SHM-0082': '可汗御马苑',
  'SHM-0083': '可汗御马苑',
  'SHM-0084': '可汗御马苑',
  'SHM-0085': '呼伦贝尔合作点',
  'SHM-0086': '可汗御马苑',
  'SHM-0087': '科尔沁繁育基地',
  'SHM-0088': '可汗御马苑',
  'SHM-0089': '锡林郭勒种马场',
  'SHM-0090': '可汗御马苑',
  'SHM-0091': '察哈尔育种点',
  'SHM-0092': '可汗御马苑',
  'SHM-0093': '可汗御马苑',
  'SHM-0094': '科尔沁繁育基地',
  'SHM-0095': '呼伦贝尔合作点',
  'SHM-0096': '可汗御马苑',
  'SHM-0097': '可汗御马苑',
  'SHM-0098': '呼伦贝尔合作点',
  'SHM-0099': '可汗御马苑',
  'SHM-0100': '锡林郭勒种马场',
}


function seedNumber(id: string) {
  return [...id].reduce((sum, char) => (sum * 33 + char.charCodeAt(0)) % 9973, 7)
}

function roleFor(id: string, year: number | null, sex: MarketSex, fallback: number) {
  if (roleById[id]) return roleById[id]
  if (year == null) return '未定'
  if (sex === 'gelding') return '骑乘'
  if (sex === 'mare') return '种用'
  return fallback % 2 === 0 ? '种用' : '赛用'
}

function horsesFromBreeding(): MarketHorse[] {
  const snapshot = createBreedingSnapshot()
  const names = new Map(snapshot.horses.map(horse => [horse.horse_id, horse.name]))
  const bases = new Map(snapshot.bases.map(base => [base.base_id, base.name]))
  return snapshot.horses.map(horse => {
    const preset = quotePresets[horse.horse_id]
    const seed = seedNumber(horse.horse_id)
    const year = horse.birth_date ? Number(horse.birth_date.slice(0, 4)) : null
    const role = preset?.role ?? roleFor(horse.horse_id, year, horse.sex, seed)
    const departed = horse.status === 'transferred' || horse.status === 'archived'
    const leaveLabel = horse.status === 'transferred' ? '已转出' : horse.status === 'archived' ? '已归档' : null
    const end = departed ? horse.updated_at : MARKET_AS_OF
    const anchor = preset?.anchor ?? quoteAnchors[horse.horse_id] ?? Math.max(28000, 32000 + (year == null ? 8 : 2026 - year) * 6500 + (seed % 17) * 400)
    const quotes = buildQuoteSeries({
      end,
      anchor,
      drift: preset?.drift ?? ((seed % 21) - 10) / 100,
      wave: preset?.wave ?? 0.02 + (seed % 5) * 0.008,
      phase: preset?.phase ?? (seed % 60) / 10,
      gaps: preset?.gaps,
    })
    const pauseNote = leaveLabel
      ? `${end} 记为${leaveLabel}，之后不再生成报价。下面的曲线是${leaveLabel === '已归档' ? '归档' : '转出'}前的序列，不是当前价格。`
      : null
    const source = horseSourceById[horse.horse_id] ?? bases.get(horse.base_id) ?? '待补充'
    return {
      id: horse.horse_id,
      name: horse.name,
      sex: horse.sex,
      coat: horse.coat_color ?? '待补充',
      birth: horse.birth_date,
      base: source,
      source,
      photo: horse.photo,
      sceneAlt: `示意图，不是${horse.name}的实拍`,
      role,
      tags: [leaveLabel ?? role, marketSexLabel[horse.sex]],
      summary: preset?.summary ?? `档案中的${role}${marketSexLabel[horse.sex]}。报价是固定序列，用来和同场的其他马比较。`,
      sire: horse.sire_horse_id ? names.get(horse.sire_horse_id) ?? '待补充' : '待补充',
      sireId: horse.sire_horse_id,
      dam: horse.dam_horse_id ? names.get(horse.dam_horse_id) ?? '待补充' : '待补充',
      damId: horse.dam_horse_id,
      height: heights[horse.horse_id] ?? null,
      status: departed ? 'paused' : 'quoting',
      leaveLabel,
      pauseNote,
      quotes,
    }
  })
}

export const marketHorses: MarketHorse[] = horsesFromBreeding()

export function findMarketHorse(id: string) {
  return marketHorses.find(horse => horse.id === id)
}

export function currentPrice(horse: MarketHorse) {
  if (horse.status !== 'quoting') return null
  return summarize(horse.quotes).last
}

export function recentMonth(horse: MarketHorse) {
  if (horse.status !== 'quoting') return []
  return horse.quotes.slice(-30)
}

export function recentQuarter(horse: MarketHorse) {
  if (horse.status !== 'quoting') return []
  return horse.quotes.slice(-90)
}

export const MARKET_SITES = ['血统', '类型', '体尺', '外貌', '步法', '性能', '健康', '性情', '繁殖'] as const

export interface MarketSite {
  name: (typeof MARKET_SITES)[number]
  score: number
}

export interface MarketFacet {
  name: (typeof MARKET_SITES)[number]
  text: string
}

export interface MarketReading {
  sites: MarketSite[]
  facets: MarketFacet[]
  races: MarketRace[]
  reviews: MarketReview[]
}

export interface MarketReview {
  name: string
  title: string
  score: number
  comment: string
}

export interface MarketRace {
  date: string
  meet: string
  distance: string
  place: string
  photo: string
  note: string
}

function resultScore(place: string) {
  const rank = /第\s*(\d+)/.exec(place)
  if (rank) return Math.max(62, 94 - (Number(rank[1]) - 1) * 6)
  return place === '完赛' ? 78 : 60
}

function clampSite(score: number) {
  return Math.max(46, Math.min(96, Math.round(score)))
}

function averageResult(races: MarketRace[], fallback: number) {
  if (!races.length) return fallback
  return races.reduce((sum, race) => sum + resultScore(race.place), 0) / races.length
}

function traitSites(horse: MarketHorse, races: MarketRace[]): MarketSite[] {
  const nudge = (name: string) => (seedNumber(`${horse.id}:site:${name}`) % 7) - 3
  const raced = races.length > 0
  const results = races.map(race => resultScore(race.place))
  const mean = results.length ? results.reduce((sum, score) => sum + score, 0) / results.length : 0
  const spread = results.length > 1
    ? Math.sqrt(results.reduce((sum, score) => sum + (score - mean) ** 2, 0) / results.length)
    : 0
  const bothParents = horse.sire !== '待补充' && horse.dam !== '待补充'
  let blood = 52 + nudge('血统')
  if (horse.sire !== '待补充') blood += 14
  if (horse.dam !== '待补充') blood += 14
  if (horse.role === '种用') blood += 4
  let type = 58 + nudge('类型')
  if (horse.role === '未定') type -= 10
  else type += 12
  let measure = 54 + nudge('体尺')
  if (horse.height) measure += 16
  if (horse.role === '未定' && (!horse.birth || Number(horse.birth.slice(0, 4)) >= 2023)) measure -= 8
  let look = 58 + nudge('外貌')
  if (horse.height) look += 8
  if (horse.role === '种用') look += 6
  if (horse.role === '未定' && (!horse.birth || Number(horse.birth.slice(0, 4)) >= 2023)) look -= 6
  let gait = (raced ? 66 : 48) + Math.min(races.length, 4) * 2 - Math.min(10, spread / 3) + nudge('步法')
  if (horse.role === '赛用' || horse.role === '骑乘') gait += 3
  if (horse.status !== 'quoting') gait -= 4
  let performance = averageResult(races, 48) + nudge('性能')
  if (horse.role === '赛用') performance += 4
  else if (horse.role === '骑乘') performance += 2
  let health = 62 + nudge('健康')
  if (horse.height) health += 6
  if (raced) health += 6
  if (horse.status !== 'quoting') health -= 10
  if (horse.role === '未定' && (!horse.birth || Number(horse.birth.slice(0, 4)) >= 2023)) health -= 4
  let temper = 62 + nudge('性情')
  if (horse.role === '骑乘' || horse.role === '种用') temper += 6
  else if (horse.role === '赛用') temper += 2
  if (horse.role === '未定' && (!horse.birth || Number(horse.birth.slice(0, 4)) >= 2023)) temper -= 4
  let breeding = 50 + nudge('繁殖')
  if (horse.role === '种用') breeding += 18
  else if (horse.role === '未定') breeding -= 8
  if (bothParents) breeding += 6
  return [
    { name: '血统', score: clampSite(blood) },
    { name: '类型', score: clampSite(type) },
    { name: '体尺', score: clampSite(measure) },
    { name: '外貌', score: clampSite(look) },
    { name: '步法', score: clampSite(gait) },
    { name: '性能', score: clampSite(performance) },
    { name: '健康', score: clampSite(health) },
    { name: '性情', score: clampSite(temper) },
    { name: '繁殖', score: clampSite(breeding) },
  ]
}

function advantageLines(horse: MarketHorse, sites: MarketSite[]): MarketFacet[] {
  const score = (name: string) => sites.find(site => site.name === name)?.score ?? 0
  const high = (name: string) => score(name) >= 78
  const unshown = horse.role === '未定'
  const texts: Record<(typeof MARKET_SITES)[number], string> = {
    血统: horse.sire !== '待补充' && horse.dam !== '待补充'
      ? high('血统') ? '血统清晰，亲本来源可以核对。' : '血统可核，完整程度一般。'
      : '血统模糊，亲本记录不完整。',
    类型: horse.role === '未定'
      ? '用途尚未确定，类型暂不评定。'
      : high('类型') ? `类型明确，符合${horse.role}方向。` : `类型可归入${horse.role}，品种特征尚不突出。`,
    体尺: horse.height
      ? high('体尺') ? '体尺已测定，比例协调。' : '体尺已测定，比例中等。'
      : '体尺资料不全，暂不评定。',
    外貌: high('外貌') ? '外貌匀称，肢蹄端正。' : score('外貌') >= 68 ? '外貌基本整齐，肢势存在轻微偏差。' : '外貌发育尚未充分，肢势有待观察。',
    步法: unshown
      ? '尚无出场记录，步法仅依牵行观察。'
      : high('步法') ? '步法规则，左右对称。' : '步法规则，弹性与步幅一般。',
    性能: unshown
      ? '尚无实测成绩，性能暂不评定。'
      : high('性能') ? '性能已经出场验证，表现稳定。' : '已有出场记录，性能处于中等。',
    健康: horse.status !== 'quoting'
      ? '健康仅能依据离场前状态评定。'
      : high('健康') ? '健康状况稳定，未见需要停用的情形。' : '健康状况尚可，仍需持续观察。',
    性情: high('性情') ? '性情稳定，对环境变化反应平稳。' : '性情稳定，但更换环境会出现紧张情绪。',
    繁殖: horse.role === '种用'
      ? high('繁殖') ? '繁殖性能符合留种要求。' : '繁殖性能基本具备，后裔表现尚待验证。'
      : horse.role === '未定' && horse.birth && Number(horse.birth.slice(0, 4)) >= 2023
        ? '个体尚未到达繁殖年龄，本项暂不评定。'
        : '繁殖不是当前主要用途。',
  }
  return MARKET_SITES.map(name => ({ name, text: texts[name] }))
}

export function marketReading(horse: MarketHorse): MarketReading {
  const races = demoRaces(horse)
  const sites = traitSites(horse, races)
  return { sites, facets: advantageLines(horse, sites), races, reviews: demoReviews(horse, races) }
}

export function roleSiteAverage(role: string): MarketSite[] {
  const peers = marketHorses.filter(horse => horse.role === role).map(horse => traitSites(horse, demoRaces(horse)))
  if (!peers.length) return MARKET_SITES.map(name => ({ name, score: 0 }))
  return MARKET_SITES.map((name, index) => ({
    name,
    score: Math.round(peers.reduce((sum, sites) => sum + (sites[index]?.score ?? 0), 0) / peers.length),
  }))
}

const reviewPanels = [
  [
    { name: '赵磊', title: '专业赛事评审' },
    { name: '孙悦', title: '速度赛观察' },
    { name: '周凯', title: '赛马评论' },
    { name: '吴敏', title: '出场记录审阅' },
    { name: '郑浩', title: '赛事轨迹分析' },
    { name: '冯雪', title: '赛程评述' },
  ],
  [
    { name: '李娜', title: '体尺血统顾问' },
    { name: '陈静', title: '体貌观察' },
    { name: '韩冰', title: '血统档案审阅' },
    { name: '杨洋', title: '体高对照' },
    { name: '许晴', title: '亲本记录观察' },
    { name: '邓超', title: '外貌与体尺' },
  ],
  [
    { name: '王强', title: '马匹用途观察' },
    { name: '刘洋', title: '用途与报价观察' },
    { name: '黄莉', title: '马匹去向评述' },
    { name: '马俊', title: '使用方向顾问' },
    { name: '林峰', title: '马匹状态观察' },
    { name: '何静', title: '用途匹配评述' },
  ],
] as const

function demoReviews(horse: MarketHorse, races: MarketRace[]): MarketReview[] {
  return reviewPanels.map((panel, index) => {
    const expert = panel[seedNumber(`${horse.id}:expert:${index}`) % panel.length] ?? panel[0]
    const score = reviewScore(horse, index)
    const kind = index === 0 ? 'race' : index === 1 ? 'build' : 'use'
    return { name: expert.name, title: expert.title, score, comment: reviewComment(horse, kind, races, score) }
  })
}

function reviewScore(horse: MarketHorse, index: number) {
  const seed = seedNumber(`${horse.id}:review:${index}`)
  let halves = 6 + (seed % 5)
  if (index === 0 && !horse.height) halves -= 1
  if (horse.status !== 'quoting') halves -= 1
  return Math.max(2, Math.min(10, halves)) / 2
}

function closing(score: number) {
  if (score >= 4.5) return '看下来，我比较肯定这匹马。'
  if (score >= 4) return '我总体是看好的，不过还想再留一点余地。'
  if (score >= 3.5) return '我现在的印象只能算中等，还想再看它一次。'
  return '我暂时给得比较谨慎，因为能对照的东西还不够。'
}

function finishLine(place: string) {
  return place === '完赛' ? '顺利跑完了' : `拿到了${place}`
}

function reviewComment(horse: MarketHorse, kind: 'race' | 'build' | 'use', races: MarketRace[], score: number) {
  const close = closing(score)
  if (kind === 'race') {
    if (!races.length) {
      return `说${horse.name}的性能和步法，它目前没有出场，这两项我先不往高里说。${close}`
    }
    const latest = races[0]
    const earlier = races.slice(1)
    const before = earlier.length === 0
      ? ''
      : earlier.every(race => race.place === '完赛')
        ? `再往前还有${earlier.map(race => race.meet).join('、')}，那几场也都跑完了。`
        : `再往前还有${earlier.map(race => race.meet).join('、')}，名次有高有低。`
    return `说${horse.name}的性能，我按它上过的${races.length}场来说。最近一场是${latest?.date}的${latest?.meet}，${latest?.distance}，它${finishLine(latest?.place ?? '')}。${before}步法上，这几场的节奏是齐的，没有越跑越乱。${close}`
  }
  if (kind === 'build') {
    const parents = horse.sire !== '待补充' && horse.dam !== '待补充'
      ? `父马是${horse.sire}，母马是${horse.dam}，两边都对得上，这条血统我愿意采信。`
      : '父马或母马还有一边没补上，血统我先不往下说。'
    const height = horse.height
      ? `体尺量过了，体高是${horse.height}，比例放在同龄马里是清楚的。`
      : '体尺还没量全，这一项我先放下。'
    return `看${horse.name}的血统、类型、体尺和外貌。它是一匹${marketSexLabel[horse.sex]}，按${horse.role}来看，类型对得上。${parents}${height}外貌整体匀称，没有明显的一边高一边低。${close}`
  }
  const quoting = horse.status === 'quoting'
  const health = quoting
    ? '健康上我按现在能看到的状态来打分，它眼下还在报价。'
    : '这匹马的报价已经暂停，健康我只按它离开前的样子说。'
  const temper = '性情不算炸，靠近的时候稳。'
  const breeding = horse.role === '种用'
    ? '繁殖按它现在的用途是说得上的。'
    : horse.role === '未定' && horse.birth && Number(horse.birth.slice(0, 4)) >= 2023
      ? '繁殖还早，我先不把它写成优点。'
      : '繁殖不是它眼下的主项。'
  const place = races[0]
    ? `${horse.name}现在在${horse.base}。`
    : `${horse.name}就在${horse.base}。`
  return `${place}${health}${temper}${breeding}${close}`
}

const demoMeets = [
  { meet: '锡林郭勒速度赛', distance: '3000 米' },
  { meet: '呼伦贝尔赛马', distance: '3800 米' },
  { meet: '赤峰草原速度赛', distance: '2000 米' },
  { meet: '通辽那达慕赛马', distance: '3000 米' },
  { meet: '鄂尔多斯耐力赛', distance: '5000 米' },
  { meet: '阿拉善骑乘赛', distance: '1600 米' },
  { meet: '乌兰察布草原赛', distance: '2400 米' },
  { meet: '兴安盟速度赛', distance: '2800 米' },
  { meet: '包头黄河骑乘赛', distance: '1800 米' },
  { meet: '巴彦淖尔耐力赛', distance: '4200 米' },
]

const racePhotos = [
  '/media/racing.webp',
  '/media/field-race.webp',
  '/media/gallop.webp',
  '/media/race-tack.webp',
  '/media/track-replay.webp',
  '/media/charge-horse-left.webp',
  '/media/charge-horse-right.webp',
  '/media/ring-presentation.webp',
]

function raceNote(place: string, meet: string, seed: number) {
  if (place.startsWith('第')) {
    const lines = [
      `本场拿到${place}，出弯后仍能稳住节奏。`,
      `${meet}全程表现完整，名次为${place}。`,
      `冲线前保持体能，最终${place}。`,
    ]
    return lines[seed % lines.length] ?? lines[0]
  }
  const lines = [
    '顺利完赛，途中未出现明显掉队。',
    '全程跑完，步频与呼吸都比较整齐。',
    '按既定节奏完赛，后程仍有余力。',
  ]
  return lines[seed % lines.length] ?? lines[0]
}

function demoRaces(horse: MarketHorse): MarketRace[] {
  if (horse.role === '未定') return []
  const count = horse.role === '赛用' ? 8 : 6
  const leave = horse.quotes.at(-1)?.date ?? MARKET_AS_OF
  const used = new Set<string>()
  return Array.from({ length: count }, (_, index) => {
    const seed = seedNumber(`${horse.id}:race:${index}`)
    let slot = (seed + index) % demoMeets.length
    while (used.has(demoMeets[slot]?.meet ?? '') && used.size < demoMeets.length) slot = (slot + 1) % demoMeets.length
    const meet = demoMeets[slot] ?? demoMeets[0]
    used.add(meet.meet)
    const place = horse.role === '赛用' ? `第 ${1 + (seed % 6)} 名` : '完赛'
    return {
      date: shiftDate(leave, -(40 + index * 55 + (seed % 18))),
      meet: meet.meet,
      distance: meet.distance,
      place,
      photo: racePhotos[(seed + index) % racePhotos.length] ?? racePhotos[0],
      note: raceNote(place, meet.meet, seed),
    }
  }).sort((left, right) => right.date.localeCompare(left.date))
}

export interface HerdMark {
  id: string
  name: string
  tone: QuoteTone
  ratio: number | null
}

export interface MarketPulse {
  quoting: number
  paused: number
  up: number
  down: number
  flat: number
  ratio: number | null
  change: QuoteChange
  index: QuotePoint[]
  marks: HerdMark[]
}

function ratioOf(summary: QuoteSummary) {
  if (summary.first == null || summary.last == null || summary.first === 0) return null
  return (summary.last - summary.first) / summary.first
}

export function formatRatio(ratio: number | null): QuoteChange {
  if (ratio == null) return { tone: 'none', percent: '—', text: '涨跌未知' }
  if (ratio === 0) return { tone: 'flat', percent: '持平', text: '持平' }
  const percent = `${ratio > 0 ? '+' : ''}${(ratio * 100).toFixed(1)}%`
  return { tone: ratio > 0 ? 'up' : 'down', percent, text: percent }
}

// 较上月是报价马近 30 日涨跌幅的简单平均。指数另取近一季度价格，按各自季初期报价还原。暂停马不计入。
export function marketPulse(horses: MarketHorse[] = marketHorses): MarketPulse {
  const quoting = horses.filter(horse => horse.status === 'quoting')
  const pausedHorses = horses.filter(horse => horse.status !== 'quoting')
  const marks: HerdMark[] = quoting.map(horse => {
    const summary = summarize(recentMonth(horse))
    return {
      id: horse.id,
      name: horse.name,
      tone: describeChange(summary).tone,
      ratio: ratioOf(summary),
    }
  }).sort((left, right) => (right.ratio ?? Number.NEGATIVE_INFINITY) - (left.ratio ?? Number.NEGATIVE_INFINITY))
  const known = marks.flatMap(mark => mark.ratio == null ? [] : [mark.ratio])
  const ratio = known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : null
  const windows = quoting.map(horse => recentQuarter(horse))
  const bases = windows.map(points => points.find(point => point.price != null)?.price ?? null)
  const length = windows[0]?.length ?? 0
  const index: QuotePoint[] = []
  for (let day = 0; day < length; day += 1) {
    const relatives: number[] = []
    windows.forEach((points, horseIndex) => {
      const price = points[day]?.price
      const base = bases[horseIndex]
      if (price != null && base) relatives.push(price / base)
    })
    index.push({
      date: windows[0]?.[day]?.date ?? '',
      price: relatives.length ? relatives.reduce((sum, value) => sum + value, 0) / relatives.length * 100 : null,
    })
  }
  const pausedMarks: HerdMark[] = pausedHorses.map(horse => ({
    id: horse.id,
    name: horse.name,
    tone: 'none',
    ratio: null,
  }))
  return {
    quoting: quoting.length,
    paused: pausedHorses.length,
    up: marks.filter(mark => mark.tone === 'up').length,
    down: marks.filter(mark => mark.tone === 'down').length,
    flat: marks.filter(mark => mark.tone === 'flat').length,
    ratio,
    change: formatRatio(ratio),
    index,
    marks: [...marks, ...pausedMarks],
  }
}

export function rankMarketHorses(sort: MarketSort) {
  const ratio = (horse: MarketHorse) => {
    const change = describeChange(summarize(recentMonth(horse)))
    if (change.tone === 'none') return Number.NEGATIVE_INFINITY
    const summary = summarize(recentMonth(horse))
    if (summary.first == null || summary.last == null || summary.first === 0) return Number.NEGATIVE_INFINITY
    return (summary.last - summary.first) / summary.first
  }
  return [...marketHorses].sort((left, right) => {
    if (left.status !== right.status) return left.status === 'quoting' ? -1 : 1
    if (sort === 'change') return ratio(right) - ratio(left) || left.name.localeCompare(right.name, 'zh')
    return (currentPrice(right) ?? -1) - (currentPrice(left) ?? -1)
  })
}

export const MARKET_PAGE_SIZE = 10

const roleOrder = ['种用', '赛用', '骑乘', '未定']

export function marketRoles(horses: MarketHorse[] = marketHorses) {
  const present = new Set(horses.map(horse => horse.role))
  const known = roleOrder.filter(role => present.has(role))
  const extra = [...present].filter(role => !roleOrder.includes(role)).sort((left, right) => left.localeCompare(right, 'zh'))
  return [...known, ...extra]
}

const sourceOrder = ['可汗御马苑', '锡林郭勒种马场', '呼伦贝尔合作点', '察哈尔育种点', '科尔沁繁育基地']

export function marketSources(horses: MarketHorse[] = marketHorses) {
  const present = new Set(horses.map(horse => horse.source))
  const known = sourceOrder.filter(source => present.has(source))
  const extra = [...present].filter(source => !sourceOrder.includes(source)).sort((left, right) => left.localeCompare(right, 'zh'))
  return [...known, ...extra]
}

export interface MarketQuery {
  q: string
  sex: MarketSex | ''
  role: string
  source: string
  sort: MarketSort
  page: number
}

export function readMarketQuery(params: URLSearchParams): MarketQuery {
  const sex = params.get('sex')
  const role = params.get('role') ?? ''
  const source = params.get('source') ?? ''
  const page = Number(params.get('page'))
  return {
    q: params.get('q') ?? '',
    sex: sex === 'stallion' || sex === 'mare' || sex === 'gelding' ? sex : '',
    role: marketRoles().includes(role) ? role : '',
    source: marketSources().includes(source) ? source : '',
    sort: params.get('sort') === 'change' ? 'change' : 'price',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function matchMarketHorses(query: Pick<MarketQuery, 'q' | 'sex' | 'role' | 'source' | 'sort'>) {
  const needle = query.q.trim()
  return rankMarketHorses(query.sort).filter(horse => {
    if (query.sex && horse.sex !== query.sex) return false
    if (query.role && horse.role !== query.role) return false
    if (query.source && horse.source !== query.source) return false
    if (needle && !horse.name.includes(needle)) return false
    return true
  })
}

export function pageMarketHorses(matched: MarketHorse[], page: number) {
  const pages = Math.max(1, Math.ceil(matched.length / MARKET_PAGE_SIZE))
  const current = Math.min(Math.max(page, 1), pages)
  const start = (current - 1) * MARKET_PAGE_SIZE
  return {
    total: matched.length,
    page: current,
    pages,
    items: matched.slice(start, start + MARKET_PAGE_SIZE),
  }
}
