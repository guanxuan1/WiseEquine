import { useEffect, useMemo, useState } from 'react'
import type { TwinCalloutCorner, TwinCalloutDef } from '@/utils/twinCalloutLayouts'

interface TwinCalloutScreenOverlayProps {
  callouts: TwinCalloutDef[]
  visible: boolean
  narrow?: boolean
}

const CORNER_ORDER: TwinCalloutCorner[] = ['tl', 'tr', 'bl', 'br']

const CELL_ALIGN: Record<TwinCalloutCorner, string> = {
  tl: 'items-start justify-start',
  tr: 'items-start justify-end',
  bl: 'items-end justify-start',
  br: 'items-end justify-end',
}

/** 贴视口外缘四角，中间留空不挡主体 */
export function TwinCalloutScreenOverlay({ callouts, visible, narrow = false }: TwinCalloutScreenOverlayProps) {
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set())

  const byCorner = useMemo(() => new Map(callouts.map((c) => [c.corner, c])), [callouts])

  useEffect(() => {
    if (!visible) {
      setVisibleIds(new Set())
      return
    }
    const timers = callouts.map((c) =>
      setTimeout(() => {
        setVisibleIds((prev) => new Set(prev).add(c.id))
      }, (c.delay ?? 0) * 1000),
    )
    return () => timers.forEach(clearTimeout)
  }, [callouts, visible])

  if (!visible || callouts.length === 0) return null

  return (
    <div
      className={`pointer-events-none absolute inset-x-3 top-12 z-[25] grid grid-cols-2 grid-rows-2 ${
        narrow ? 'bottom-28' : 'bottom-36 sm:inset-x-5 top-16'
      }`}
    >
      {CORNER_ORDER.map((corner) => {
        const c = byCorner.get(corner)
        if (!c || !visibleIds.has(c.id)) {
          return <div key={corner} className={`flex ${CELL_ALIGN[corner]}`} />
        }
        return (
          <div key={corner} className={`flex ${CELL_ALIGN[corner]}`}>
            <div
              className={`rounded-lg border border-white/15 bg-black/90 shadow-[0_0_16px_rgba(0,0,0,0.45)] backdrop-blur-md ${
                narrow ? 'w-[108px] px-2 py-1' : 'w-[148px] px-2.5 py-1.5'
              }`}
              style={{ animation: 'twinCalloutIn 0.35s ease both' }}
            >
              <p className="text-[10px] font-medium tracking-wide" style={{ color: c.color }}>
                {c.title}
              </p>
              {c.subtitle && (
                <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-white/60">{c.subtitle}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
