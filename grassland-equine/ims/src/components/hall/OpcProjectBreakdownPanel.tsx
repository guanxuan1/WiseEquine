import { useAppStore } from '@/store/useAppStore'
import { idleBreakdown, type ProjectSubtask } from '@/utils/opcProjectBreakdown'
import type { Order } from '@/types'

function SubtaskCard({
  task,
  index,
  accent,
}: {
  task: ProjectSubtask
  index: number
  accent: string
}) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-2">
      <div className="mb-1.5 flex items-start gap-1.5">
        <span
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[9px] tabular-nums"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          {index + 1}
        </span>
        <p className="text-[11px] leading-snug text-white/85">{task.title}</p>
      </div>
      <dl className="space-y-1 pl-[22px] text-[9px] leading-relaxed text-white/50">
        <div className="flex gap-1">
          <dt className="shrink-0 text-white/35">角色</dt>
          <dd className="text-white/70">{task.role}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="shrink-0 text-white/35">周期</dt>
          <dd className="text-white/70">{task.durationDays} 天</dd>
        </div>
        <div className="flex gap-1">
          <dt className="shrink-0 text-white/35">交付物</dt>
          <dd className="text-white/70">{task.deliverable}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="shrink-0 text-white/35">验收</dt>
          <dd className="text-white/70">{task.acceptance}</dd>
        </div>
      </dl>
    </div>
  )
}

export function OpcProjectBreakdownPanel({
  order,
  accent = '#d4a74d',
}: {
  order: Order
  accent?: string
}) {
  const breakdown = useAppStore((s) => s.orderBreakdowns[order.id]) ?? idleBreakdown(order.id)
  const startOrderBreakdown = useAppStore((s) => s.startOrderBreakdown)
  const publishOrderBreakdown = useAppStore((s) => s.publishOrderBreakdown)
  const resetOrderBreakdown = useAppStore((s) => s.resetOrderBreakdown)

  const { status, summary, subtasks, publishedAt } = breakdown

  return (
    <div
      className="space-y-2.5 rounded-xl border px-3 py-2.5"
      style={{ borderColor: `${accent}26`, backgroundColor: `${accent}08` }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium" style={{ color: accent }}>
          AI 项目自动拆解
        </p>
        {status === 'published' && (
          <span
            className="rounded px-1.5 py-0.5 text-[9px]"
            style={{ backgroundColor: `${accent}22`, color: accent }}
          >
            已发布
          </span>
        )}
      </div>

      <p className="text-[10px] leading-relaxed text-white/45">
        企业复杂需求自动拆分子任务，明确所需角色、周期、交付物与验收标准；项目经理审核后发布，降低需求标准化成本。
      </p>

      {status === 'idle' && (
        <button
          type="button"
          onClick={() => startOrderBreakdown(order.id)}
          className="w-full rounded-lg px-3 py-2 text-[11px] transition-opacity hover:opacity-90"
          style={{ backgroundColor: `${accent}33`, color: accent, border: `1px solid ${accent}55` }}
        >
          开始拆解
        </button>
      )}

      {status === 'generating' && (
        <p className="py-2 text-center text-[10px] text-white/50">正在拆解需求结构…</p>
      )}

      {(status === 'review' || status === 'published') && subtasks.length > 0 && (
        <>
          {summary && <p className="text-[10px] leading-relaxed text-white/55">{summary}</p>}
          <div className="max-h-[220px] space-y-1.5 overflow-y-auto pr-0.5">
            {subtasks.map((task, i) => (
              <SubtaskCard key={task.id} task={task} index={i} accent={accent} />
            ))}
          </div>
          {status === 'published' && publishedAt && (
            <p className="text-[9px] text-white/35">
              发布于 {new Date(publishedAt).toLocaleString('zh-CN', { hour12: false })}
            </p>
          )}
          <div className="flex gap-1.5">
            {status === 'review' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    resetOrderBreakdown(order.id)
                    startOrderBreakdown(order.id)
                  }}
                  className="flex-1 rounded-lg border border-white/[0.1] px-2 py-1.5 text-[10px] text-white/60 transition-colors hover:bg-white/[0.04]"
                >
                  重新拆解
                </button>
                <button
                  type="button"
                  onClick={() => publishOrderBreakdown(order.id)}
                  className="flex-[1.4] rounded-lg px-2 py-1.5 text-[10px] transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: `${accent}33`,
                    color: accent,
                    border: `1px solid ${accent}55`,
                  }}
                >
                  审核通过并发布
                </button>
              </>
            )}
            {status === 'published' && (
              <button
                type="button"
                onClick={() => {
                  resetOrderBreakdown(order.id)
                  startOrderBreakdown(order.id)
                }}
                className="w-full rounded-lg border border-white/[0.1] px-2 py-1.5 text-[10px] text-white/60 transition-colors hover:bg-white/[0.04]"
              >
                再次拆解
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
