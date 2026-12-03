import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { getOrganicSynapsePoints } from '@/utils/bipartiteNeuralLayout'

interface HallHistoryOrderGuideLineProps {
  from: { x: number; y: number }
  to: { x: number; y: number }
  visible: boolean
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
}

export function HallHistoryOrderGuideLine({ from, to, visible }: HallHistoryOrderGuideLineProps) {
  const pathD = useMemo(() => {
    const points = getOrganicSynapsePoints(from, to, 0.028, 28)
    return pointsToPath(points)
  }, [from.x, from.y, to.x, to.y])

  if (!visible || !pathD) return null

  return (
    <motion.svg
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden"
    >
      <defs>
        <linearGradient id="histGuideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#60a5fa" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.35" />
        </linearGradient>
        <filter id="histGuideGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d={pathD}
        fill="none"
        stroke="url(#histGuideGrad)"
        strokeWidth="1.5"
        strokeLinecap="round"
        filter="url(#histGuideGlow)"
        opacity="0.55"
      />
      <path
        d={pathD}
        fill="none"
        stroke="url(#histGuideGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="6 14"
        className="animate-[histGuideFlow_1.8s_linear_infinite]"
        opacity="0.9"
      />
      <circle cx={from.x} cy={from.y} r="5" fill="#bfdbfe" opacity="0.9">
        <animate attributeName="r" values="4;6;4" dur="2.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={to.x} cy={to.y} r="3" fill="#60a5fa" opacity="0.7" />
    </motion.svg>
  )
}
