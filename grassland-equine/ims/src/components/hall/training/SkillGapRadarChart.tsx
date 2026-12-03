import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { useAppStore } from '@/store/useAppStore'
import type { SkillAxisScore } from '@/utils/trainingSkillMatch'

export function SkillGapRadarChart({
  axes,
  traineeAccent = '#fbbf24',
  projectAccent = '#60a5fa',
}: {
  axes: SkillAxisScore[]
  traineeAccent?: string
  projectAccent?: string
}) {
  const staticMode = useAppStore((s) => s.staticMode)

  const option = useMemo(
    () => ({
      backgroundColor: 'transparent',
      animation: !staticMode,
      legend: {
        bottom: 0,
        textStyle: { color: 'rgba(255,255,255,0.55)', fontSize: 10 },
        data: ['学员现状', '项目标准'],
        itemWidth: 10,
        itemHeight: 6,
      },
      radar: {
        center: ['50%', '46%'],
        radius: '58%',
        indicator: axes.map((a) => ({
          name: a.isGap ? `${a.skill}*` : a.skill,
          max: 100,
        })),
        axisName: {
          color: 'rgba(255,255,255,0.62)',
          fontSize: 10,
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(255,255,255,0.02)', 'rgba(255,255,255,0.04)'],
          },
        },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              name: '学员现状',
              value: axes.map((a) => a.trainee),
              lineStyle: { color: traineeAccent, width: 2 },
              itemStyle: { color: traineeAccent },
              areaStyle: { color: `${traineeAccent}33` },
            },
            {
              name: '项目标准',
              value: axes.map((a) => a.required),
              lineStyle: { color: projectAccent, width: 2 },
              itemStyle: { color: projectAccent },
              areaStyle: { color: `${projectAccent}22` },
            },
          ],
        },
      ],
    }),
    [axes, staticMode, traineeAccent, projectAccent],
  )

  if (axes.length === 0) return null

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-1 py-2">
      <ReactECharts option={option} style={{ height: 220 }} opts={{ renderer: 'canvas' }} />
      <p className="px-2 pb-1 text-center text-[9px] text-white/30">* 标注为能力短板维度</p>
    </div>
  )
}
