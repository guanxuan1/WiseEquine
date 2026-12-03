import { useMemo } from 'react'
import type { HistoryOrderAnalytics } from '@/types'
import { getJourneySteps, isJourneyStepDone } from '@/utils/historyOrderAnalytics'

interface HallHistoryJourneySpineProps {
  analytics: HistoryOrderAnalytics
}

export function HallHistoryJourneySpine({ analytics }: HallHistoryJourneySpineProps) {
  const steps = getJourneySteps()

  const pathD = useMemo(() => {
    const n = steps.length
    const points = steps.map((_, i) => ({
      x: 6 + (i / (n - 1)) * 88,
      y: 42,
    }))
    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      d += ` Q ${cpx} ${prev.y - 6} ${curr.x} ${curr.y}`
    }
    return d
  }, [steps])

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#60a5fa]/10 bg-[#60a5fa]/[0.03] px-1 py-3">
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-x-0 top-0 h-[52px] w-full"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="journeySpineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path
          d={pathD}
          fill="none"
          stroke="url(#journeySpineGrad)"
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
          opacity="0.75"
        />
        <path
          d={pathD}
          fill="none"
          stroke="#93c5fd"
          strokeWidth="0.7"
          strokeDasharray="2 6"
          vectorEffect="non-scaling-stroke"
          className="animate-[histGuideFlow_2s_linear_infinite]"
          opacity="0.55"
        />
      </svg>

      <div className="relative z-10 grid grid-cols-5 gap-0.5">
        {steps.map(({ step, label }, i) => {
          const done = isJourneyStepDone(analytics, step)
          const isLastDone = done && i === analytics.journeySteps.length - 1
          return (
            <div key={step} className="flex min-w-0 flex-col items-center px-0.5">
              <div className="relative flex h-9 w-9 items-center justify-center">
                {done && (
                  <span className="absolute inset-0 m-auto h-7 w-7 animate-pulse rounded-full bg-[#60a5fa]/15" />
                )}
                <span
                  className={`relative rounded-full border ${
                    isLastDone
                      ? 'h-3.5 w-3.5 border-[#bfdbfe] bg-[#93c5fd] shadow-[0_0_12px_rgba(96,165,250,0.75)]'
                      : done
                        ? 'h-3 w-3 border-[#93c5fd]/70 bg-[#60a5fa]/80'
                        : 'h-2.5 w-2.5 border-white/15 bg-white/10'
                  }`}
                />
              </div>
              <p
                className={`mt-1 w-full text-center text-[9px] leading-tight ${
                  done ? 'text-[#bfdbfe]/90' : 'text-white/25'
                }`}
              >
                {label}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
