import type { BreedingStatus, Dossier, FoalingStatus, Horse, HorseStatus, MetricCode, PregnancyResult, ReviewStatus, Sex, Verification } from './types'

export const breedName = '太阳花马（演示品系）'

export const sexLabel: Record<Sex, string> = {
  stallion: '公马',
  mare: '母马',
  gelding: '骟马',
}

export const statusLabel: Record<HorseStatus, string> = {
  active: '在养',
  pending_review: '待核验',
  archived: '已归档',
  transferred: '已转出',
}

export const dossierLabel: Record<Dossier, string> = {
  complete: '完整',
  partial: '部分缺失',
  pending: '待核验',
  archived: '已归档',
}

export const verificationLabel: Record<Verification, string> = {
  verified: '已核验',
  pending: '待核验',
  rejected: '未通过',
  missing: '资料待补充',
}

export const reviewLabel: Record<ReviewStatus, string> = {
  draft: '草稿',
  pending: '待审核',
  approved: '已审核',
  returned: '退回补充',
}

export const breedingStatusLabel: Record<BreedingStatus, string> = {
  planned: '计划',
  registered: '已登记',
  monitoring: '待跟进',
  completed: '已有产驹记录',
  cancelled: '已取消',
}

export const pregnancyLabel: Record<PregnancyResult, string> = {
  positive: '所见为阳性',
  negative: '所见为阴性',
  uncertain: '结果不确定',
  pending: '待出结果',
}

export const foalingLabel: Record<FoalingStatus, string> = {
  normal: '顺产',
  assisted: '助产',
  complication: '伴有异常情况',
  unknown: '情况待补充',
}

export const metricLabel: Record<MetricCode, { label: string, unit: string }> = {
  height: { label: '体高', unit: 'cm' },
  weight: { label: '体重', unit: 'kg' },
  girth: { label: '胸围', unit: 'cm' },
  length: { label: '体长', unit: 'cm' },
}

export const sessionNotice = '演示环境：数据仅保存在当前会话，尚未提交到业务系统。刷新页面后恢复初始样例。'

export function ageYears(birth: string | null, today = new Date()): number | null {
  if (!birth) return null
  const start = new Date(`${birth}T00:00:00`)
  if (Number.isNaN(start.getTime())) return null
  let years = today.getFullYear() - start.getFullYear()
  const month = today.getMonth() - start.getMonth()
  if (month < 0 || (month === 0 && today.getDate() < start.getDate())) years -= 1
  return years >= 0 ? years : null
}

export function ageLabel(birth: string | null): string {
  const years = ageYears(birth)
  if (years === null) return '出生日期待补充'
  if (years === 0) return '未满 1 岁'
  return `${years} 岁`
}

export function birthYear(birth: string | null): string {
  return birth?.slice(0, 4) ?? '年份待补充'
}

export function dossierOf(horse: Horse): Dossier {
  if (horse.status === 'archived' || horse.status === 'transferred') return 'archived'
  const pending = horse.status === 'pending_review'
    || horse.sire_verification === 'pending'
    || horse.sire_verification === 'rejected'
    || horse.dam_verification === 'pending'
    || horse.dam_verification === 'rejected'
  if (pending) return 'pending'
  const missing = !horse.birth_date || !horse.coat_color || !horse.sire_horse_id || !horse.dam_horse_id
    || horse.sire_verification !== 'verified' || horse.dam_verification !== 'verified'
  return missing ? 'partial' : 'complete'
}

export function todayIso(today = new Date()): string {
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}
