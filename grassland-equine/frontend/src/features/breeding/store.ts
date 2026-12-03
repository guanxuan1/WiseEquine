import { create } from 'zustand'
import { createBreedingSnapshot, sparePhoto } from './catalog'
import { ageYears, sessionNotice, todayIso } from './labels'
import type {
  ActionResult,
  BreedingRecord,
  BreedingSnapshot,
  Dossier,
  FoalingRecord,
  Horse,
  HorseStatus,
  MetricCode,
  PregnancyCheck,
  Sex,
} from './types'
import { dossierOf } from './labels'

export interface HorseQuery {
  keyword: string
  sex: Sex | ''
  age: '' | '0-3' | '4-8' | '9+'
  baseId: string
  dossier: Dossier | ''
  sort: 'updated' | 'birth' | 'name'
  direction: 'asc' | 'desc'
  page: number
  pageSize: number
}

interface BreedingState extends BreedingSnapshot {
  reset: () => void
  saveHorse: (horseId: string, input: HorseDraft) => ActionResult
  createBreeding: (input: BreedingDraft) => ActionResult
  addPregnancyCheck: (input: CheckDraft) => ActionResult
  createFoaling: (input: FoalingDraft) => ActionResult
}

export interface HorseDraft {
  name: string
  coat_color: string
  birth_date: string
  base_id: string
  sire_horse_id: string
  dam_horse_id: string
  confirmParents: boolean
}

export interface BreedingDraft {
  sire_id: string
  dam_id: string
  date: string
  method: string
  operator: string
  base_id: string
  notes: string
  planned: boolean
  acknowledgeDuplicate: boolean
}

export interface CheckDraft {
  breeding_id: string
  check_date: string
  method: string
  result: PregnancyCheck['result']
  next_action: string
}

export interface FoalingDraft {
  breeding_id: string
  foaling_date: string
  foaling_status: FoalingRecord['foaling_status']
  offspring_name: string
  offspring_sex: Sex
  notes: string
}

export const useBreeding = create<BreedingState>((set, get) => ({
  ...createBreedingSnapshot(),
  reset: () => set(createBreedingSnapshot()),
  saveHorse: (horseId, input) => {
    const horse = get().horses.find(item => item.horse_id === horseId)
    if (!horse) return { ok: false, errors: [{ field: 'form', message: '没有找到这匹马。' }] }
    const errors = validateHorse(get().horses, horse, input)
    if (errors.length) return { ok: false, errors }
    const sire = blankToNull(input.sire_horse_id)
    const dam = blankToNull(input.dam_horse_id)
    const parentsChanged = sire !== horse.sire_horse_id || dam !== horse.dam_horse_id
    const next: Horse = {
      ...horse,
      name: input.name.trim(),
      coat_color: input.coat_color.trim() || null,
      birth_date: input.birth_date || null,
      base_id: input.base_id,
      sire_horse_id: sire,
      dam_horse_id: dam,
      sire_verification: sire === horse.sire_horse_id ? horse.sire_verification : sire ? 'pending' : 'missing',
      dam_verification: dam === horse.dam_horse_id ? horse.dam_verification : dam ? 'pending' : 'missing',
      updated_at: todayIso(),
    }
    set(state => ({
      horses: state.horses.map(item => item.horse_id === horseId ? next : item),
      audits: [{
        id: `AU-${state.audits.length + 1}`,
        at: todayIso(),
        horse_id: horseId,
        summary: parentsChanged ? '修改了档案，父母关系记为待核验。' : '修改了基础档案。',
      }, ...state.audits],
    }))
    return { ok: true, id: horseId, notice: sessionNotice }
  },
  createBreeding: input => {
    const errors = validateBreeding(get(), input)
    if (errors.length) return { ok: false, errors }
    const breeding_id = nextCode('BR', todayIso().slice(0, 4), get().breedings.map(item => item.breeding_id))
    const record: BreedingRecord = {
      breeding_id,
      sire_id: input.sire_id,
      dam_id: input.dam_id,
      date: input.date,
      method: input.method.trim(),
      operator: input.operator.trim(),
      base_id: input.base_id,
      status: input.planned ? 'planned' : 'registered',
      notes: input.notes.trim(),
      isDemo: true,
    }
    set(state => ({ breedings: [record, ...state.breedings] }))
    return { ok: true, id: breeding_id, notice: `${sessionNotice} 新记录只表示已登记，不代表已妊娠或已产驹。` }
  },
  addPregnancyCheck: input => {
    const breeding = get().breedings.find(item => item.breeding_id === input.breeding_id)
    const errors: { field: string, message: string }[] = []
    if (!breeding) errors.push({ field: 'breeding_id', message: '请选择一条配种记录。' })
    if (!input.check_date) errors.push({ field: 'check_date', message: '请填写检查日期。' })
    if (breeding && input.check_date && input.check_date < breeding.date) errors.push({ field: 'check_date', message: '检查日期不能早于配种日期。' })
    if (!input.method.trim()) errors.push({ field: 'method', message: '请填写检查方式。' })
    if (errors.length || !breeding) return { ok: false, errors }
    const check_id = nextCode('PC', '2026', get().checks.map(item => item.check_id))
    const check: PregnancyCheck = {
      check_id,
      breeding_id: breeding.breeding_id,
      check_date: input.check_date,
      method: input.method.trim(),
      result: input.result,
      next_action: input.next_action.trim() || '待补充',
      reviewer: '演示记录员',
      review_status: 'pending',
      isDemo: true,
    }
    set(state => ({
      checks: [check, ...state.checks],
      breedings: state.breedings.map(item => item.breeding_id === breeding.breeding_id && item.status !== 'completed'
        ? { ...item, status: 'monitoring' as const }
        : item),
    }))
    return { ok: true, id: check_id, notice: sessionNotice }
  },
  createFoaling: input => {
    const breeding = get().breedings.find(item => item.breeding_id === input.breeding_id)
    const errors: { field: string, message: string }[] = []
    if (!breeding) errors.push({ field: 'breeding_id', message: '请选择母马对应的配种记录。' })
    if (!input.offspring_name.trim()) errors.push({ field: 'offspring_name', message: '请填写幼驹名称。' })
    if (!input.foaling_date) errors.push({ field: 'foaling_date', message: '请填写产驹日期。' })
    if (breeding && input.foaling_date && input.foaling_date < breeding.date) errors.push({ field: 'foaling_date', message: '产驹日期不能早于配种日期。' })
    if (input.foaling_date > todayIso()) errors.push({ field: 'foaling_date', message: '产驹日期不能晚于今天。' })
    if (errors.length || !breeding) return { ok: false, errors }
    const horse_id = nextHorseId(get().horses)
    const foaling_id = nextCode('FL', input.foaling_date.slice(0, 4), get().foalings.map(item => item.foaling_id))
    const offspring: Horse = {
      id: horse_id,
      horse_id,
      name: input.offspring_name.trim(),
      sex: input.offspring_sex,
      birth_date: input.foaling_date,
      breed_id: 'sunflower',
      coat_color: null,
      photo: sparePhoto(horse_id),
      base_id: breeding.base_id,
      sire_horse_id: breeding.sire_id,
      dam_horse_id: breeding.dam_id,
      sire_verification: 'pending',
      dam_verification: 'pending',
      status: 'active',
      updated_at: todayIso(),
      isDemo: true,
    }
    const foaling: FoalingRecord = {
      foaling_id,
      breeding_id: breeding.breeding_id,
      dam_id: breeding.dam_id,
      foaling_date: input.foaling_date,
      foaling_status: input.foaling_status,
      offspring_horse_id: horse_id,
      notes: input.notes.trim() || '演示记录。父母关系待核验。',
      isDemo: true,
    }
    set(state => ({
      horses: [offspring, ...state.horses],
      foalings: [foaling, ...state.foalings],
      breedings: state.breedings.map(item => item.breeding_id === breeding.breeding_id ? { ...item, status: 'completed' as const } : item),
      audits: [{ id: `AU-${state.audits.length + 1}`, at: todayIso(), horse_id, summary: '由产驹登记建立档案，父母关系待核验。' }, ...state.audits],
    }))
    return { ok: true, id: horse_id, notice: `${sessionNotice} 幼驹 ${horse_id} 已建档，父母关系为待核验。` }
  },
}))

export function queryHorses(horses: Horse[], query: HorseQuery) {
  const keyword = query.keyword.trim().toLowerCase()
  const filtered = horses.filter(horse => {
    if (keyword && !`${horse.horse_id} ${horse.name}`.toLowerCase().includes(keyword)) return false
    if (query.sex && horse.sex !== query.sex) return false
    if (query.baseId && horse.base_id !== query.baseId) return false
    if (query.dossier && dossierOf(horse) !== query.dossier) return false
    if (query.age) {
      const age = ageYears(horse.birth_date)
      if (age === null) return false
      if (query.age === '0-3' && age > 3) return false
      if (query.age === '4-8' && (age < 4 || age > 8)) return false
      if (query.age === '9+' && age < 9) return false
    }
    return true
  })
  const sorted = [...filtered].sort((a, b) => compareHorses(a, b, query.sort) * (query.direction === 'asc' ? 1 : -1))
  if (query.pageSize <= 0) return { total: sorted.length, items: sorted }
  const start = Math.max(0, (query.page - 1) * query.pageSize)
  return { total: sorted.length, items: sorted.slice(start, start + query.pageSize) }
}

function compareHorses(a: Horse, b: Horse, sort: HorseQuery['sort']) {
  if (sort === 'name') return a.name.localeCompare(b.name, 'zh')
  if (sort === 'birth') return (a.birth_date ?? '0000').localeCompare(b.birth_date ?? '0000')
  return a.updated_at.localeCompare(b.updated_at)
}

function validateHorse(horses: Horse[], horse: Horse, input: HorseDraft): { field: string, message: string }[] {
  const errors: { field: string, message: string }[] = []
  if (!input.name.trim()) errors.push({ field: 'name', message: '请填写马匹名称。' })
  if (input.birth_date && input.birth_date > todayIso()) errors.push({ field: 'birth_date', message: '出生日期不能晚于今天。' })
  const sire = blankToNull(input.sire_horse_id)
  const dam = blankToNull(input.dam_horse_id)
  if (sire === horse.horse_id || dam === horse.horse_id) errors.push({ field: 'sire_horse_id', message: '父母不能是马匹自己。' })
  if (sire && sire === dam) errors.push({ field: 'dam_horse_id', message: '父马和母马不能是同一编号。' })
  const sireHorse = sire ? horses.find(item => item.horse_id === sire) : undefined
  const damHorse = dam ? horses.find(item => item.horse_id === dam) : undefined
  if (sire && !sireHorse) errors.push({ field: 'sire_horse_id', message: '父马编号不在档案中。' })
  if (dam && !damHorse) errors.push({ field: 'dam_horse_id', message: '母马编号不在档案中。' })
  if (sireHorse && sireHorse.sex !== 'stallion') errors.push({ field: 'sire_horse_id', message: '父马需为公马。' })
  if (damHorse && damHorse.sex !== 'mare') errors.push({ field: 'dam_horse_id', message: '母马需为母马。' })
  const changed = sire !== horse.sire_horse_id || dam !== horse.dam_horse_id
  if (changed && !input.confirmParents) errors.push({ field: 'confirmParents', message: '父母编号变更后只能记为待核验，请确认。' })
  return errors
}

function validateBreeding(state: BreedingSnapshot, input: BreedingDraft): { field: string, message: string }[] {
  const errors: { field: string, message: string }[] = []
  const sire = state.horses.find(item => item.horse_id === input.sire_id)
  const dam = state.horses.find(item => item.horse_id === input.dam_id)
  if (!sire) errors.push({ field: 'sire_id', message: '请选择种公马。' })
  if (!dam) errors.push({ field: 'dam_id', message: '请选择种母马。' })
  if (sire && sire.sex !== 'stallion') errors.push({ field: 'sire_id', message: '种公马需为公马。' })
  if (dam && dam.sex !== 'mare') errors.push({ field: 'dam_id', message: '种母马需为母马。' })
  if (sire && dam && sire.horse_id === dam.horse_id) errors.push({ field: 'dam_id', message: '不能选择同一匹马作为双方。' })
  if (!input.date) errors.push({ field: 'date', message: '请填写配种日期。' })
  if (input.date && !input.planned && input.date > todayIso()) errors.push({ field: 'date', message: '已执行的配种日期不能晚于今天。计划配种可选择今后的日期。' })
  if (!input.method.trim()) errors.push({ field: 'method', message: '请填写配种方式。' })
  if (!input.operator.trim()) errors.push({ field: 'operator', message: '请填写执行人员。' })
  if (!input.base_id) errors.push({ field: 'base_id', message: '请选择基地。' })
  const duplicate = sire && dam && state.breedings.some(item => item.sire_id === sire.horse_id && item.dam_id === dam.horse_id && item.date === input.date)
  if (duplicate && !input.acknowledgeDuplicate) errors.push({ field: 'acknowledgeDuplicate', message: '同一对马匹在这一天已有记录。确认后仍可登记为另一条演示记录。' })
  return errors
}

function blankToNull(value: string) {
  const trimmed = value.trim().toUpperCase()
  return trimmed || null
}

function nextHorseId(horses: Horse[]) {
  const max = horses.reduce((highest, horse) => {
    const match = /^SHM-(\d+)$/.exec(horse.horse_id)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 0)
  return `SHM-${String(max + 1).padStart(4, '0')}`
}

function nextCode(prefix: string, year: string, existing: string[]) {
  const sequence = existing.reduce((highest, id) => {
    const match = new RegExp(`^${prefix}-(?:${year}-)?(\\d+)$`).exec(id)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 0) + 1
  return `${prefix}-${year}-${String(sequence).padStart(3, '0')}`
}

export function horseStatusOptions(): HorseStatus[] {
  return ['active', 'pending_review', 'archived', 'transferred']
}

export function latestMetric(records: BreedingSnapshot['growth'], horseId: string, metric: MetricCode) {
  return records
    .filter(record => record.horse_id === horseId && record.metric_code === metric)
    .sort((a, b) => b.record_date.localeCompare(a.record_date))[0]
}

export function verifiedAncestors(horses: Horse[], startId: string) {
  const found = new Set<string>()
  const queue = [startId]
  const seen = new Set<string>([startId])
  while (queue.length) {
    const current = queue.shift()
    if (!current) break
    const horse = horses.find(item => item.horse_id === current)
    if (!horse) continue
    const parents: [string | null, typeof horse.sire_verification][] = [
      [horse.sire_horse_id, horse.sire_verification],
      [horse.dam_horse_id, horse.dam_verification],
    ]
    for (const [parentId, verification] of parents) {
      if (!parentId || verification !== 'verified' || seen.has(parentId)) continue
      seen.add(parentId)
      found.add(parentId)
      queue.push(parentId)
    }
  }
  return found
}
