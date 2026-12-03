import { useMemo } from 'react'
import { HallSideRail } from '@/components/hall/HallSideRail'
import { SkillGapRadarChart } from '@/components/hall/training/SkillGapRadarChart'
import { TrainingCourseCard } from '@/components/hall/training/TrainingCourseCard'
import { getHallSystem, getTraineeNodeLabel, getProjectNodeLabel } from '@/config/hallSystems'
import { useAppStore } from '@/store/useAppStore'
import { useAuditLog } from '@/hooks/useAuditLog'
import { buildTalentSkillMatch } from '@/utils/trainingSkillMatch'
import type { Order, Entrepreneur } from '@/types'

export function TalentMatchDetailPanel({
  order,
  entrepreneur,
  matchPct,
  onClose,
}: {
  order: Order
  entrepreneur: Entrepreneur
  matchPct: number
  onClose: () => void
}) {
  const catalog = useAppStore((s) => s.exhibitionCatalog)
  const trainingCourses = useAppStore((s) => s.trainingCourses)
  const enrolledIds = useAppStore((s) => s.enrolledTrainingCourseIds)
  const enrollTrainingCourse = useAppStore((s) => s.enrollTrainingCourse)
  const hallSystem = getHallSystem('training')
  const accent = hallSystem.colors.supplyGlow
  const traineeAccent = hallSystem.colors.demandGlow
  const { log } = useAuditLog()

  const match = useMemo(
    () => buildTalentSkillMatch(order, entrepreneur, matchPct, trainingCourses),
    [order, entrepreneur, matchPct, trainingCourses],
  )

  const projectTitle = getProjectNodeLabel(entrepreneur, catalog)
  const traineeName = getTraineeNodeLabel(order)
  const panelLabel = hallSystem.matchPanel?.label ?? '人才匹配详情'
  const panelHint = hallSystem.matchPanel?.subtitle ?? '匹配 · 查缺口 · 选课进修'
  const recommendedCourses = match.courses
  const allEnrolled =
    recommendedCourses.length > 0 && recommendedCourses.every((c) => enrolledIds.includes(c.id))

  const enrollRecommended = () => {
    for (const course of recommendedCourses) {
      if (enrolledIds.includes(course.id)) continue
      enrollTrainingCourse(course.id)
      log('选课报名', '培训技能协同服务系统', course.title)
    }
  }

  return (
    <HallSideRail
      side="right"
      label={panelLabel}
      docked
      title={projectTitle}
      subtitle={`${traineeName} · 匹配度 ${match.matchPct}%`}
      accent={accent}
      showExpand={false}
      onClose={onClose}
    >
      <div className="space-y-3">
        <p className="text-[10px] tracking-wide text-white/35">{panelHint}</p>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] text-white/40">综合匹配度</span>
            <span className="text-[18px] font-light tabular-nums" style={{ color: accent }}>
              {match.matchPct}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${match.matchPct}%`, backgroundColor: accent }}
            />
          </div>
          <button
            type="button"
            disabled={recommendedCourses.length === 0 || allEnrolled}
            onClick={enrollRecommended}
            className="mt-2.5 w-full rounded-lg border px-3 py-1.5 text-[11px] tracking-wide transition hover:brightness-110 disabled:cursor-default disabled:opacity-70"
            style={{
              borderColor:
                recommendedCourses.length === 0 || allEnrolled ? 'rgba(255,255,255,0.12)' : `${accent}55`,
              color: recommendedCourses.length === 0 || allEnrolled ? 'rgba(255,255,255,0.45)' : accent,
              background:
                recommendedCourses.length === 0 || allEnrolled ? 'rgba(255,255,255,0.04)' : `${accent}14`,
            }}
          >
            {allEnrolled ? '已报名' : recommendedCourses.length === 0 ? '暂无可报课程' : '报名'}
          </button>
        </div>

        <div>
          <p className="mb-2 text-[10px] tracking-wide text-white/40">技能对比雷达</p>
          <SkillGapRadarChart
            axes={match.axes}
            traineeAccent={traineeAccent}
            projectAccent={accent}
          />
        </div>

        {match.gaps.length > 0 && (
          <div>
            <p className="mb-2 text-[10px] tracking-wide text-white/40">能力短板</p>
            <div className="flex flex-wrap gap-1.5">
              {match.gaps.map((g) => (
                <span
                  key={g.skill}
                  className="rounded-md px-2 py-0.5 text-[9px]"
                  style={{
                    border: `1px solid ${traineeAccent}44`,
                    backgroundColor: `${traineeAccent}14`,
                    color: `${traineeAccent}ee`,
                  }}
                >
                  {g.skill} · 差值 +{g.gap}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 text-[10px] tracking-wide text-white/40">针对性补短板课程</p>
          {match.courses.length === 0 ? (
            <p className="text-[11px] text-white/45">当前技能已覆盖项目标准，暂无需补强课程。</p>
          ) : (
            <div className="space-y-2">
              {match.courses.map((course) => (
                <TrainingCourseCard
                  key={course.id}
                  course={course}
                  enrolled={enrolledIds.includes(course.id)}
                  accent={accent}
                  onEnroll={() => {
                    enrollTrainingCourse(course.id)
                    log('选课报名', '培训技能协同服务系统', course.title)
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </HallSideRail>
  )
}
