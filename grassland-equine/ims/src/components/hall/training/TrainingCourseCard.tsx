import type { TrainingCourse } from '@/utils/trainingSkillMatch'

export function TrainingCourseCard({
  course,
  enrolled,
  accent,
  onEnroll,
}: {
  course: TrainingCourse
  enrolled: boolean
  accent: string
  onEnroll: () => void
}) {
  return (
    <div
      className="rounded-xl border px-3 py-2.5"
      style={{ borderColor: `${accent}26`, backgroundColor: `${accent}0a` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] font-medium leading-snug text-white/88">{course.title}</p>
          <p className="mt-1 text-[10px] text-white/42">
            针对「{course.skill}」· {course.hours} 学时 · {course.mode}
          </p>
        </div>
      </div>
      <button
        type="button"
        disabled={enrolled}
        onClick={onEnroll}
        className="mt-2.5 w-full rounded-lg border px-3 py-1.5 text-[11px] tracking-wide transition hover:brightness-110 disabled:cursor-default disabled:opacity-70"
        style={{
          borderColor: enrolled ? 'rgba(255,255,255,0.12)' : `${accent}55`,
          color: enrolled ? 'rgba(255,255,255,0.45)' : accent,
          background: enrolled ? 'rgba(255,255,255,0.04)' : `${accent}14`,
        }}
      >
        {enrolled ? '已报名' : '一键报名学习'}
      </button>
    </div>
  )
}
