import { motion } from 'framer-motion'
import {
  HALO_CORE_DIAMETER,
  HALO_GLOW_DIAMETER,
  HALO_HIT_HEIGHT,
  HALO_HIT_WIDTH,
  type IndustryHaloAnchor,
} from '@/utils/historyIndustryAnalysis'

export { HALO_HIT_WIDTH, HALO_HIT_HEIGHT, HALO_GLOW_DIAMETER, HALO_CORE_DIAMETER }

interface HallHistoryIndustryHalosProps {
  halos: IndustryHaloAnchor[]
  activeIndustry: string | null
  hoverIndustry: string | null
  onSelect: (industry: string) => void
  onHover: (industry: string | null) => void
  visible: boolean
}

export function HallHistoryIndustryHalos({
  halos,
  activeIndustry,
  hoverIndustry,
  onSelect,
  onHover,
  visible,
}: HallHistoryIndustryHalosProps) {
  if (!visible || halos.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-[30]">
      {halos.map((halo, i) => {
        const active = activeIndustry === halo.industry
        const hover = hoverIndustry === halo.industry
        const glowDiameter = active || hover ? HALO_GLOW_DIAMETER + 12 : HALO_GLOW_DIAMETER
        const coreSize = active || hover ? HALO_CORE_DIAMETER + 4 : HALO_CORE_DIAMETER

        return (
          <motion.button
            key={halo.industry}
            type="button"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.15 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center overflow-visible outline-none focus:outline-none ${
              hover || active ? 'z-[32]' : 'z-[30]'
            }`}
            style={{
              left: halo.x,
              top: halo.y,
              width: HALO_HIT_WIDTH,
              height: HALO_HIT_HEIGHT,
            }}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(halo.industry)
            }}
            onMouseEnter={() => onHover(halo.industry)}
            onMouseLeave={() => onHover(null)}
            aria-label={`${halo.industry} ${halo.orderCount}单`}
          >
            <span
              className="relative flex items-center justify-center"
              style={{ width: glowDiameter, height: glowDiameter }}
            >
              <span
                className="pointer-events-none absolute inset-0 rounded-full animate-[jellyfishPulse_5s_ease-in-out_infinite]"
                style={{
                  background: `radial-gradient(circle, ${halo.color}${active || hover ? '38' : '28'} 0%, ${halo.color}10 48%, transparent 72%)`,
                  filter: 'blur(12px)',
                  animationDelay: `${i * 0.35}s`,
                }}
              />
              <span
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${halo.color}${active || hover ? '58' : '44'} 0%, ${halo.color}1c 42%, transparent 78%)`,
                  filter: 'blur(16px)',
                  boxShadow: `0 0 ${active || hover ? 48 : 36}px ${halo.color}${active || hover ? '88' : '66'}`,
                }}
              />
              <span
                className="pointer-events-none relative rounded-full"
                style={{
                  width: coreSize,
                  height: coreSize,
                  background: `radial-gradient(circle, #e0f2fe 0%, ${halo.color} 55%, #7c3aed 100%)`,
                  boxShadow: `0 0 22px ${halo.color}, 0 0 40px ${halo.color}88`,
                }}
              />
            </span>
            <span
              className={`pointer-events-none mt-2 w-max max-w-[120px] rounded-md px-2 py-1 text-center text-[11px] leading-snug ${
                active || hover
                  ? 'bg-black/55 text-[#e0f2fe]'
                  : 'bg-black/35 text-[#bfdbfe]/90'
              }`}
            >
              {halo.industry}
              <span className="mt-0.5 block text-[10px] text-[#93c5fd]/60">{halo.orderCount} 单</span>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
