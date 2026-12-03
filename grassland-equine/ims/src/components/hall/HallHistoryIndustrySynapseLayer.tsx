import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { CompletedHistoryOrder } from '@/types'
import { getOrganicSynapsePoints } from '@/utils/bipartiteNeuralLayout'
import { getHistoryNebulaNodePosition } from '@/utils/signedNebulaLayout'
import { getOrderAnalysisIndustry, type IndustryHaloAnchor } from '@/utils/historyIndustryAnalysis'

interface HallHistoryIndustrySynapseLayerProps {
  orders: CompletedHistoryOrder[]
  halos: IndustryHaloAnchor[]
  highlightIndustry: string | null
  nebulaWidth: number
  nebulaHeight: number
  visible: boolean
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
}

function GrowingSynapsePath({
  path,
  color,
  opacity,
  strokeWidth,
  delay,
  duration,
  gradientId,
  glow = false,
}: {
  path: string
  color: string
  opacity: number
  strokeWidth: number
  delay: number
  duration: number
  gradientId: string
  glow?: boolean
}) {
  return (
    <>
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth * 2.2}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: opacity * 0.1 }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d={path}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        filter={glow ? 'url(#histSynapseGlow)' : undefined}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </>
  )
}

export function HallHistoryIndustrySynapseLayer({
  orders,
  halos,
  highlightIndustry,
  nebulaWidth,
  nebulaHeight,
  visible,
}: HallHistoryIndustrySynapseLayerProps) {
  const haloMap = useMemo(() => new Map(halos.map((h) => [h.industry, h])), [halos])

  const synapses = useMemo(() => {
    if (!visible || nebulaWidth <= 0 || nebulaHeight <= 0) return []
    const total = orders.length
    const industryOrder = new Map<string, number>()
    return orders
      .map((order, index) => {
        const industry = getOrderAnalysisIndustry(order)
        const halo = haloMap.get(industry)
        if (!halo) return null
        const from = getHistoryNebulaNodePosition(
          index,
          total,
          nebulaWidth,
          nebulaHeight,
          order.id,
          0,
          'industryAnalysis',
        )
        const points = getOrganicSynapsePoints(from, { x: halo.x, y: halo.y }, 0.02, 24)
        const seq = industryOrder.get(industry) ?? 0
        industryOrder.set(industry, seq + 1)
        return {
          id: order.id,
          industry,
          color: halo.color,
          path: pointsToPath(points),
          opacity: highlightIndustry
            ? highlightIndustry === industry
              ? 0.58
              : 0.16
            : 0.32,
          strokeWidth: highlightIndustry && highlightIndustry === industry ? 0.95 : 0.7,
          glow: !!highlightIndustry && highlightIndustry === industry,
          delay: 0.04 + seq * 0.012 + halo.spectrumIndex * 0.03,
          gradientId: `synGrad-${halo.spectrumIndex}`,
        }
      })
      .filter(Boolean) as {
      id: string
      industry: string
      color: string
      path: string
      opacity: number
      strokeWidth: number
      delay: number
      gradientId: string
      glow: boolean
    }[]
  }, [orders, haloMap, highlightIndustry, nebulaWidth, nebulaHeight, visible])

  const gradients = useMemo(() => {
    return halos.map((h) => ({
      id: `synGrad-${h.spectrumIndex}`,
      color: h.color,
    }))
  }, [halos])

  if (!visible || synapses.length === 0) return null

  return (
    <motion.svg
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute inset-0 z-[18] h-full w-full overflow-hidden"
    >
      <defs>
        <filter id="histSynapseGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {gradients.map((g) => (
          <linearGradient key={g.id} id={g.id} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="45%" stopColor={g.color} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0.95" />
          </linearGradient>
        ))}
      </defs>
      {synapses.map((s) => (
        <g key={s.id}>
          <GrowingSynapsePath
            path={s.path}
            color={s.color}
            opacity={s.opacity}
            strokeWidth={s.strokeWidth}
            delay={s.delay}
            duration={1.05}
            gradientId={s.gradientId}
            glow={s.glow}
          />
        </g>
      ))}
    </motion.svg>
  )
}
