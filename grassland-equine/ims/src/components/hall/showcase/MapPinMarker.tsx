import { motion } from 'framer-motion'

interface MapPinMarkerProps {
  active?: boolean
  hover?: boolean
  compact?: boolean
}

/** 红色地图定位针 — 选中时带热力光晕 */
export function MapPinMarker({ active = false, hover = false, compact = false }: MapPinMarkerProps) {
  const scale = compact ? 0.82 : 1
  const highlight = active || hover

  return (
    <span className="relative inline-flex" style={{ transform: `scale(${scale})` }}>
      {highlight && (
        <>
          <motion.span
            className="pointer-events-none absolute left-1/2 top-[18%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(239,68,68,0.55) 0%, rgba(251,191,36,0.28) 38%, rgba(34,197,94,0.12) 62%, transparent 72%)',
            }}
            animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.75, 0.35, 0.75] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            className="pointer-events-none absolute left-1/2 top-[18%] h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#fbbf24]/40"
            animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </>
      )}

      <svg
        viewBox="0 0 28 38"
        className={`relative h-9 w-7 drop-shadow-[0_2px_8px_rgba(239,68,68,0.55)] ${highlight ? 'drop-shadow-[0_0_16px_rgba(251,191,36,0.65)]' : ''}`}
        aria-hidden
      >
        <path
          d="M14 0C8.48 0 4 4.48 4 10c0 7.5 10 24 10 24s10-16.5 10-24c0-5.52-4.48-10-10-10z"
          fill={active ? '#fde047' : hover ? '#fb923c' : '#ef4444'}
          stroke={active ? '#fde047' : '#fca5a5'}
          strokeWidth="0.8"
        />
        <circle cx="14" cy="10" r="4.2" fill="white" fillOpacity="0.95" />
        <circle cx="14" cy="10" r="2" fill={active ? '#ef4444' : '#dc2626'} />
      </svg>
    </span>
  )
}
