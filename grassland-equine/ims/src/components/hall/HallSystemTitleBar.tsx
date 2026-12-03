import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { BackToEntry } from '@/components/entry/BackToEntry'
import { getHallSystem } from '@/config/hallSystems'
import { HALL_DEMAND_ANCHOR_X, HALL_SUPPLY_ANCHOR_X } from '@/utils/hallLayout'

interface HallSystemTitleBarProps {
  onTitleToggle?: () => void
  isSystemTransitioning?: boolean
}

/** 首页星云系统标题栏 — 顶不透明、底全透明渐变 */
export function HallSystemTitleBar({
  onTitleToggle,
  isSystemTransitioning = false,
}: HallSystemTitleBarProps) {
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const system = getHallSystem(activeHallSystemId)

  return (
    <>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-[38]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(17,22,15,1) 0%, rgba(17,22,15,0.92) 38%, rgba(17,22,15,0.55) 62%, rgba(17,22,15,0) 100%)',
          }}
        />

        <div className="relative h-[148px] w-full">
          <div className="pointer-events-auto absolute left-5 top-[18px] z-20">
            <BackToEntry />
          </div>
          <div className="absolute inset-x-0 top-[18px] flex justify-center px-4 text-center">
            <button
              type="button"
              onClick={onTitleToggle}
              disabled={isSystemTransitioning || !onTitleToggle}
              className="pointer-events-auto relative min-h-[52px] cursor-pointer transition hover:opacity-90 disabled:cursor-default disabled:opacity-60"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={system.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center"
                >
                  <h1 className="text-[17px] font-light tracking-[0.04em] text-white/[0.96] [text-indent:0.04em] sm:text-[21px] sm:tracking-[0.08em] sm:[text-indent:0.08em]">
                    {system.title}
                  </h1>
                  <p className="mt-1.5 text-[10px] tracking-[0.28em] text-white/30 [text-indent:0.28em]">
                    {system.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${system.id}-sides`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-[78px]"
            >
              <div
                className="absolute -translate-x-1/2 text-center"
                style={{ left: `${HALL_DEMAND_ANCHOR_X * 100}%` }}
              >
                <span
                  className="mb-1.5 inline-block h-px w-10 bg-gradient-to-r from-transparent to-transparent"
                  style={{
                    backgroundImage: `linear-gradient(to right, transparent, ${system.demandLabel.accent}b3, transparent)`,
                  }}
                />
                <p
                  className="text-[13px] font-medium tracking-[0.28em]"
                  style={{ color: system.demandLabel.accent }}
                >
                  {system.demandLabel.title}
                </p>
                <p className="mt-0.5 text-[10px] tracking-[0.12em] text-white/38">{system.demandLabel.hint}</p>
              </div>

              <div
                className="absolute -translate-x-1/2 text-center"
                style={{ left: `${HALL_SUPPLY_ANCHOR_X * 100}%` }}
              >
                <div>
                  <span
                    className="mb-1.5 inline-block h-px w-10"
                    style={{
                      backgroundImage: `linear-gradient(to right, transparent, ${system.supplyLabel.accent}b3, transparent)`,
                    }}
                  />
                  <p
                    className={`font-medium ${system.supplyLabel.title.length > 4 ? 'text-[12px] tracking-[0.12em]' : 'text-[13px] tracking-[0.28em]'}`}
                    style={{ color: system.supplyLabel.accent }}
                  >
                    {system.supplyLabel.title}
                  </p>
                  <p className="mt-0.5 text-[10px] tracking-[0.12em] text-white/38">{system.supplyLabel.hint}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </header>

    </>
  )
}
