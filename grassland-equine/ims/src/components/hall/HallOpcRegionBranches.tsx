import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getOrganicSynapsePoints } from '@/utils/bipartiteNeuralLayout'
import type { RegionMode } from '@/types'

interface HallOpcRegionBranchesProps {
  open: boolean
  anchor: { x: number; y: number }
  regionMode: RegionMode
  onSelectNational: () => void
  onSelectJilin: () => void
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
}

interface BranchDef {
  id: 'national' | 'local'
  label: string
  hint: string
  offsetY: number
  length: number
}

const BRANCHES: BranchDef[] = [
  { id: 'national', label: '全国 OPC', hint: '显示全国供给节点', offsetY: -36, length: 120 },
  { id: 'local', label: '魏县 OPC', hint: '仅显示魏县本地节点', offsetY: 36, length: 132 },
]

function BranchPath({ from, to, active }: { from: { x: number; y: number }; to: { x: number; y: number }; active: boolean }) {
  const pathD = useMemo(() => {
    const points = getOrganicSynapsePoints(from, to, 0.018, 22)
    return pointsToPath(points)
  }, [from.x, from.y, to.x, to.y])

  if (!pathD) return null

  return (
    <g>
      <path
        d={pathD}
        fill="none"
        stroke="#55efc4"
        strokeWidth={active ? 2 : 1.2}
        strokeLinecap="round"
        opacity={active ? 0.55 : 0.28}
        filter="url(#opcBranchGlow)"
      />
      <path
        d={pathD}
        fill="none"
        stroke="url(#opcBranchGrad)"
        strokeWidth={active ? 2.4 : 1.4}
        strokeLinecap="round"
        strokeDasharray="5 12"
        className="animate-[histGuideFlow_1.6s_linear_infinite]"
        opacity={active ? 0.92 : 0.45}
      />
    </g>
  )
}

export function HallOpcRegionBranches({
  open,
  anchor,
  regionMode,
  onSelectNational,
  onSelectJilin,
}: HallOpcRegionBranchesProps) {
  const targets = useMemo(
    () =>
      BRANCHES.map((b) => ({
        ...b,
        x: anchor.x + b.length,
        y: anchor.y + b.offsetY,
      })),
    [anchor.x, anchor.y],
  )

  if (anchor.x <= 0 && anchor.y <= 0) return null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[39]"
        >
          <svg className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id="opcBranchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#55efc4" stopOpacity="0.95" />
                <stop offset="60%" stopColor="#2ecc71" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#00ff88" stopOpacity="0.35" />
              </linearGradient>
              <filter id="opcBranchGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {targets.map((t) => (
              <BranchPath
                key={t.id}
                from={anchor}
                to={{ x: t.x, y: t.y }}
                active={regionMode === t.id}
              />
            ))}
          </svg>

          {targets.map((t, i) => {
            const active = regionMode === t.id
            const onSelect = t.id === 'national' ? onSelectNational : onSelectJilin
            return (
              <motion.button
                key={t.id}
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, delay: 0.08 + i * 0.06 }}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelect()
                }}
                style={{ left: t.x, top: t.y }}
                className={`pointer-events-auto absolute -translate-y-1/2 text-left transition focus:outline-none ${
                  active ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <p
                  className={`whitespace-nowrap text-[13px] font-medium tracking-[0.14em] ${
                    active ? 'text-[#55efc4]' : 'text-[#7bed9f]/90'
                  }`}
                >
                  {t.label}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[10px] tracking-wide text-white/45">{t.hint}</p>
              </motion.button>
            )
          })}

          <span
            className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#55efc4] shadow-[0_0_10px_#55efc4]"
            style={{ left: anchor.x, top: anchor.y }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
