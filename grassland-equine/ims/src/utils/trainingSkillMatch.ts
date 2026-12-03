import type { Order, Entrepreneur } from '@/types'

export interface TrainingCourse {
  id: string
  title: string
  hours: number
  mode: string
  skill: string
}

export type TrainingCoursesBySkill = Record<string, Omit<TrainingCourse, 'skill'>[]>

export interface SkillAxisScore {
  skill: string
  trainee: number
  required: number
  gap: number
  isGap: boolean
}

export interface TalentSkillMatch {
  axes: SkillAxisScore[]
  matchPct: number
  gaps: SkillAxisScore[]
  courses: TrainingCourse[]
}

const SKILL_POOL = ['短视频', '剪辑', '设计', '品牌', '活动策划', '文案服务', '技术开发'] as const
const GAP_THRESHOLD = 15
const MAX_AXES = 6

function hashSeed(input: string): number {
  let h = 0
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function seededUnit(seed: string): number {
  const n = hashSeed(seed)
  return (n % 10000) / 10000
}

function clampScore(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)))
}

function buildAxes(order: Order, project: Entrepreneur): string[] {
  const set = new Set<string>([...order.skills, ...project.skills])
  const axes = [...set]
  let i = 0
  while (axes.length < 4 && i < SKILL_POOL.length) {
    const s = SKILL_POOL[i]!
    if (!set.has(s)) axes.push(s)
    i++
  }
  return axes.slice(0, MAX_AXES)
}

function traineeScore(order: Order, skill: string): number {
  const has = order.skills.includes(skill)
  const t = seededUnit(`${order.id}:${skill}:trainee`)
  return clampScore(has ? 55 + t * 23 : 25 + t * 20)
}

function projectRequired(project: Entrepreneur, skill: string): number {
  const core = project.skills.includes(skill)
  const t = seededUnit(`${project.id}:${skill}:req`)
  return clampScore(core ? 80 + t * 15 : 50 + t * 15)
}

export function recommendCoursesForGaps(
  gaps: SkillAxisScore[],
  catalog: TrainingCoursesBySkill | null,
): TrainingCourse[] {
  const courses: TrainingCourse[] = []
  const seen = new Set<string>()

  for (const gap of gaps) {
    const list = catalog?.[gap.skill]
    const picked = list?.[0]
    if (picked && !seen.has(picked.id)) {
      seen.add(picked.id)
      courses.push({ ...picked, skill: gap.skill })
      continue
    }
    const fallbackId = `c-fallback-${gap.skill}`
    if (!seen.has(fallbackId)) {
      seen.add(fallbackId)
      courses.push({
        id: fallbackId,
        title: `${gap.skill}补短板实训`,
        hours: 16,
        mode: '线上',
        skill: gap.skill,
      })
    }
  }
  return courses
}

export function buildTalentSkillMatch(
  order: Order,
  project: Entrepreneur,
  relationMatchPct: number,
  catalog: TrainingCoursesBySkill | null,
): TalentSkillMatch {
  const skillNames = buildAxes(order, project)
  const axes: SkillAxisScore[] = skillNames.map((skill) => {
    const trainee = traineeScore(order, skill)
    const required = projectRequired(project, skill)
    const gap = Math.max(0, required - trainee)
    return {
      skill,
      trainee,
      required,
      gap,
      isGap: gap >= GAP_THRESHOLD,
    }
  })

  const gaps = axes.filter((a) => a.isGap).sort((a, b) => b.gap - a.gap)
  const courses = recommendCoursesForGaps(gaps, catalog)
  const matchPct = Math.max(1, Math.min(100, relationMatchPct || 72))

  return { axes, matchPct, gaps, courses }
}
