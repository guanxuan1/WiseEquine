import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import type { FulfillmentStep } from '@/types'
import { getStepRiverColor, type StepAnchor } from '@/utils/fulfillmentTimelineArt'

interface HallFulfillmentStepAnchorProps {
  step: FulfillmentStep
  stepIndex: number
  totalSteps: number
  anchor: StepAnchor
  containerWidth: number
  expanded: boolean
  hovered: boolean
  onToggle: () => void
  onHover: (hovered: boolean) => void
}

const STATUS_META = {
  completed: {
    label: '已完成',
    color: 'text-[#93c5fd]',
    accent: '#60a5fa',
    bg: 'bg-[#60a5fa]/10 border-[#60a5fa]/20',
  },
  active: {
    label: '进行中',
    color: 'text-[#38bdf8]',
    accent: '#38bdf8',
    bg: 'bg-[#38bdf8]/10 border-[#38bdf8]/25',
  },
  pending: {
    label: '待启动',
    color: 'text-white/40',
    accent: '#94a3b8',
    bg: 'bg-white/[0.04] border-white/10',
  },
} as const

const COMPACT_W = 148
const EXPANDED_W = 300

function computePanelLeft(
  anchor: StepAnchor,
  stepIndex: number,
  totalSteps: number,
  expanded: boolean,
  containerWidth: number,
) {
  const t = totalSteps <= 1 ? 0.5 : stepIndex / (totalSteps - 1)
  const sideShift = expanded ? (t < 0.5 ? -88 : 88) : 0
  const halfW = (expanded ? EXPANDED_W : COMPACT_W) / 2
  const pad = 12
  return Math.max(pad + halfW, Math.min(containerWidth - pad - halfW, anchor.cardCenterX + sideShift))
}

function DetailBody({
  step,
  stepIndex,
  totalSteps,
  status,
  details,
  pendingTasks,
}: {
  step: FulfillmentStep
  stepIndex: number
  totalSteps: number
  status: (typeof STATUS_META)[keyof typeof STATUS_META]
  details: FulfillmentStep['details']
  pendingTasks: { label: string; done?: boolean }[]
}) {
  return (
    <div className="max-h-[min(28vh,220px)] overflow-y-auto px-3 py-2.5 scrollbar-thin">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className={clsx('inline-block rounded-md border px-2 py-0.5 text-[11px]', status.bg, status.color)}>
          {status.label}
        </span>
        <span className="text-[11px] tabular-nums text-white/28">
          {String(stepIndex + 1).padStart(2, '0')}/{String(totalSteps).padStart(2, '0')}
        </span>
      </div>

      {details?.description && (
        <p className="text-[12px] leading-relaxed text-white/58">{details.description}</p>
      )}

      {step.status === 'active' && pendingTasks.length > 0 && (
        <div className="mt-2.5 rounded-lg border border-[#38bdf8]/18 bg-[#38bdf8]/[0.05] px-2 py-1.5">
          <p className="text-[11px] font-medium text-[#38bdf8]/85">本阶段需完成</p>
          <ul className="mt-1 space-y-0.5">
            {pendingTasks.map((task) => (
              <li key={task.label} className="flex gap-1 text-[11px] text-white/72">
                <span className="text-[#38bdf8]">◆</span>
                {task.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      {details?.materials && details.materials.length > 0 && (
        <section className="mt-2.5">
          <p className="text-[10px] tracking-[0.16em] text-white/35">材料清单</p>
          <ul className="mt-1 space-y-0.5">
            {details.materials.map((item) => (
              <li
                key={item}
                className="rounded border border-white/[0.05] bg-white/[0.02] px-2 py-1 text-[11px] text-white/68"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {details?.tasks && details.tasks.length > 0 && (
        <section className="mt-2.5">
          <p className="text-[10px] tracking-[0.16em] text-white/35">阶段任务</p>
          <ul className="mt-1 space-y-0.5">
            {details.tasks.map((task) => (
              <li
                key={task.label}
                className={clsx(
                  'flex gap-1 rounded border px-2 py-1 text-[11px]',
                  task.done
                    ? 'border-[#60a5fa]/12 bg-[#60a5fa]/[0.04] text-white/45 line-through'
                    : 'border-white/[0.05] text-white/70',
                )}
              >
                <span>{task.done ? '✓' : '○'}</span>
                {task.label}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(details?.files?.length || details?.modifications?.length || details?.communications?.length) && (
        <section className="mt-2.5">
          <p className="text-[10px] tracking-[0.16em] text-white/35">交付记录</p>
          <div className="mt-1 space-y-0.5 text-[11px] text-white/58">
            {details.files?.map((f) => (
              <p key={f} className="rounded bg-white/[0.03] px-2 py-0.5">
                {f}
              </p>
            ))}
            {details.modifications?.map((m) => (
              <p key={m} className="rounded bg-white/[0.03] px-2 py-0.5">
                {m}
              </p>
            ))}
            {details.communications?.map((c) => (
              <p key={c} className="rounded bg-white/[0.03] px-2 py-0.5">
                {c}
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function HallFulfillmentStepAnchor({
  step,
  stepIndex,
  totalSteps,
  anchor,
  containerWidth,
  expanded,
  hovered,
  onToggle,
  onHover,
}: HallFulfillmentStepAnchorProps) {
  const status = STATUS_META[step.status]
  const riverColor = getStepRiverColor(stepIndex, totalSteps, step.status)
  const details = step.details
  const pendingTasks = details?.tasks?.filter((t) => !t.done) ?? []
  const panelLeft = computePanelLeft(anchor, stepIndex, totalSteps, expanded, containerWidth)
  const growUp = anchor.above && expanded
  const emphasized = expanded || hovered || step.status === 'active'

  return (
    <motion.div
      className={clsx('pointer-events-auto absolute', expanded ? 'z-30' : 'z-10')}
      style={{ transform: 'translateX(-50%)' }}
      initial={false}
      animate={{
        left: panelLeft,
        top: anchor.cardTop,
        width: expanded ? EXPANDED_W : COMPACT_W,
      }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <motion.button
        type="button"
        layout
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        className={clsx(
          'relative w-full overflow-hidden rounded-2xl border text-left backdrop-blur-md transition-shadow',
          growUp && expanded && 'flex flex-col-reverse',
          expanded ? 'shadow-[0_16px_48px_rgba(0,0,0,0.5)]' : 'shadow-[0_6px_24px_rgba(0,0,0,0.4)]',
        )}
        style={{
          borderColor: emphasized ? `${riverColor}55` : 'rgba(255,255,255,0.07)',
          background: expanded
            ? 'linear-gradient(165deg, rgba(8,12,20,0.94) 0%, rgba(4,6,12,0.9) 100%)'
            : 'linear-gradient(165deg, rgba(10,12,18,0.82) 0%, rgba(6,8,14,0.76) 100%)',
        }}
      >
        <div className="relative shrink-0 px-3.5 py-3">
          <div className="flex gap-3">
            <div
              className="mt-1 h-3.5 w-3.5 shrink-0 rounded-[3px] shadow-[0_0_12px_currentColor]"
              style={{ backgroundColor: riverColor, color: riverColor }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium tracking-[0.2em] text-white/38">
                STEP {String(stepIndex + 1).padStart(2, '0')}
              </p>
              <p
                className={clsx(
                  'mt-1 text-[16px] font-semibold leading-snug tracking-tight',
                  emphasized ? 'text-white' : 'text-white/78',
                )}
              >
                {step.title}
              </p>
              {!expanded && (
                <p className={clsx('mt-1.5 text-[12px]', status.color)}>{status.label}</p>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className={clsx(
                'overflow-hidden',
                growUp ? 'border-b border-white/[0.05]' : 'border-t border-white/[0.05]',
              )}
            >
              <DetailBody
                step={step}
                stepIndex={stepIndex}
                totalSteps={totalSteps}
                status={status}
                details={details}
                pendingTasks={pendingTasks}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  )
}
