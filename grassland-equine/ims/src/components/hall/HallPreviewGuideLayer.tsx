import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { getOrganicSynapsePoints } from '@/utils/bipartiteNeuralLayout'
import { getHallDockedPanelWidthPx, HALL_DOCKED_PANEL_WIDTH_CSS } from '@/utils/hallLayout'

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
}

interface GuideLineProps {
  from: { x: number; y: number }
  to: { x: number; y: number }
  gradId: string
  color: string
}

function GuideLine({ from, to, gradId, color }: GuideLineProps) {
  const pathD = useMemo(() => {
    const points = getOrganicSynapsePoints(from, to, 0.02, 26)
    return pointsToPath(points)
  }, [from.x, from.y, to.x, to.y])

  if (!pathD) return null

  return (
    <g>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.22"
        filter={`url(#${gradId}-glow)`}
      />
      <path
        d={pathD}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="5 14"
        className="animate-[histGuideFlow_1.8s_linear_infinite]"
        opacity="0.72"
      />
      <circle cx={from.x} cy={from.y} r="4" fill={color} opacity="0.85" />
      <circle cx={to.x} cy={to.y} r="2.5" fill={color} opacity="0.55" />
    </g>
  )
}

export function HallPreviewGuideLayer() {
  const previewPanel = useAppStore((s) => s.previewPanel)
  const stageMode = useAppStore((s) => s.stageMode)
  const anchors = useAppStore((s) => s.hallGuideAnchors)
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)

  const selectedOrderId = useAppStore((s) => s.selectedOrderId)
  const selectedEntrepreneurId = useAppStore((s) => s.selectedEntrepreneurId)
  const selectingPair = Boolean(selectedOrderId && selectedEntrepreneurId)
  const visible = stageMode === 'none' && previewPanel !== 'none' && !selectingPair

  const panelTargets = useMemo(() => {
    if (typeof window === 'undefined') return { demand: null, supply: null }
    const panelW = getHallDockedPanelWidthPx(window.innerWidth)
    const top = 88
    const demandY = anchors.demand?.y ?? window.innerHeight * 0.42
    const supplyY = anchors.supply?.y ?? window.innerHeight * 0.42
    return {
      demand: anchors.demand
        ? { x: panelW - 4, y: Math.max(top + 40, Math.min(window.innerHeight - 80, demandY)) }
        : null,
      supply: anchors.supply
        ? { x: window.innerWidth - panelW + 4, y: Math.max(top + 40, Math.min(window.innerHeight - 80, supplyY)) }
        : null,
    }
  }, [anchors.demand, anchors.supply])

  if (!visible) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="pointer-events-none fixed inset-0 z-[44]"
        style={{ ['--panel-w' as string]: HALL_DOCKED_PANEL_WIDTH_CSS }}
      >
        <svg className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="demandGuideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop
                offset="0%"
                stopColor={activeHallSystemId === 'training' ? '#fbbf24' : '#d4a74d'}
                stopOpacity="0.9"
              />
              <stop
                offset="100%"
                stopColor={activeHallSystemId === 'training' ? '#fbbf24' : '#d4a74d'}
                stopOpacity="0.25"
              />
            </linearGradient>
            <linearGradient id="supplyGuideGrad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop
                offset="0%"
                stopColor={activeHallSystemId === 'training' ? '#60a5fa' : '#55efc4'}
                stopOpacity="0.9"
              />
              <stop
                offset="100%"
                stopColor={activeHallSystemId === 'training' ? '#60a5fa' : '#55efc4'}
                stopOpacity="0.25"
              />
            </linearGradient>
            <filter id="demandGuideGrad-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
            <filter id="supplyGuideGrad-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {(previewPanel === 'order' ||
            (activeHallSystemId === 'training' && previewPanel === 'opc')) &&
            anchors.demand &&
            panelTargets.demand && (
            <GuideLine
              from={anchors.demand}
              to={panelTargets.demand}
              gradId="demandGuideGrad"
              color={activeHallSystemId === 'training' ? '#fbbf24' : '#d4a74d'}
            />
          )}
          {previewPanel === 'opc' && anchors.supply && panelTargets.supply && (
            <GuideLine
              from={anchors.supply}
              to={panelTargets.supply}
              gradId="supplyGuideGrad"
              color={activeHallSystemId === 'training' ? '#60a5fa' : '#55efc4'}
            />
          )}
        </svg>
      </motion.div>
    </AnimatePresence>
  )
}
