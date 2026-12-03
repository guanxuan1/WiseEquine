import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Order, Entrepreneur } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'
import { buildOpcMatchInsights } from '@/utils/opcMatchInsights'

interface OpcFocusPanelProps {
  order: Order | null
  entrepreneur: Entrepreneur | null
  relation: RelationLink | null
  maxIntent: number
  onClose: () => void
}

const panelMotion = {
  hidden: { x: '105%', opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: {
    x: '105%',
    opacity: 0,
    transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] as const },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
}

const RING_RADIUS = 42
const RING_LEN = 2 * Math.PI * RING_RADIUS

const ringMotion = {
  hidden: { strokeDashoffset: RING_LEN, opacity: 0 },
  visible: (pct: number) => ({
    strokeDashoffset: RING_LEN * (1 - pct / 100),
    opacity: 1,
    transition: { delay: 0.2, duration: 1.1, ease: [0.16, 1, 0.3, 1] as const },
  }),
}

export function OpcFocusPanel({
  order,
  entrepreneur,
  relation,
  maxIntent,
  onClose,
}: OpcFocusPanelProps) {
  const insights = useMemo(() => {
    if (!order || !entrepreneur || !relation) return null
    return buildOpcMatchInsights(order, entrepreneur, relation, maxIntent)
  }, [order, entrepreneur, relation, maxIntent])

  const ringRadius = RING_RADIUS

  return (
    <AnimatePresence>
      {entrepreneur && order && relation && insights && (
        <motion.aside
          key={entrepreneur.id}
          className="absolute right-0 top-0 z-30 h-full w-[min(400px,34vw)]"
          variants={panelMotion}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className="relative flex h-full flex-col overflow-hidden border-l border-white/[0.06] bg-gradient-to-l from-[#08080c]/95 via-[#0a0a0f]/88 to-transparent backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_35%,rgba(0,255,136,0.12),transparent_58%)]" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#00ff88]/40 to-transparent" />

            <motion.header
              className="relative shrink-0 px-7 pb-5 pt-9"
              custom={0.08}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <p className="text-[10px] font-light tracking-[0.32em] text-white/30">OPC · 优选推荐</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/35 transition hover:border-white/25 hover:text-white/80"
                  aria-label="返回全部 OPC"
                >
                  <span className="block h-3.5 w-3.5 rotate-45 border-l border-t border-current transition group-hover:scale-90" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative flex h-[92px] w-[92px] shrink-0 items-center justify-center">
                  <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="4"
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      stroke="url(#matchGrad)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={RING_LEN}
                      custom={insights.matchPct}
                      variants={ringMotion}
                      initial="hidden"
                      animate="visible"
                    />
                    <defs>
                      <linearGradient id="matchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00ff88" />
                        <stop offset="100%" stopColor="#55efc4" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <motion.span
                    className="text-xl font-extralight tabular-nums text-[#00ff88]"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                  >
                    {insights.matchPct}%
                  </motion.span>
                </div>

                <div>
                  <h2 className="text-[clamp(18px,1.5vw,21px)] font-extralight text-white/95">
                    {entrepreneur.name}
                  </h2>
                  <p className="mt-1 text-[11px] text-white/40">
                    {entrepreneur.region} · {entrepreneur.tier}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {entrepreneur.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-[#00ff88]/25 bg-[#00ff88]/8 px-2 py-0.5 text-[9px] text-[#00ff88]/90"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.header>

            <div className="scrollbar-sidebar relative flex-1 overflow-y-auto overscroll-contain px-7 pb-10 pr-6">
              <motion.div custom={0.18} variants={fadeUp} initial="hidden" animate="visible">
                <SectionLabel>核心优势</SectionLabel>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {insights.advantages.map((item, i) => (
                    <motion.div
                      key={item.label}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.22 + i * 0.07, duration: 0.45 }}
                    >
                      <p className="text-[9px] tracking-wider text-white/35">{item.label}</p>
                      <p className="mt-1 text-lg font-extralight text-white/90">
                        {item.value}
                        {item.sub && (
                          <span className="ml-1 text-[10px] text-white/35">{item.sub}</span>
                        )}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div className="mt-8" custom={0.32} variants={fadeUp} initial="hidden" animate="visible">
                <SectionLabel>为何选择该公司</SectionLabel>
                <ul className="mt-4 space-y-3">
                  {insights.reasons.map((reason, i) => (
                    <motion.li
                      key={reason}
                      className="flex gap-3 border-l border-[#00ff88]/25 pl-4"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.38 + i * 0.08, duration: 0.45 }}
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]" />
                      <p className="text-[12px] font-light leading-relaxed text-white/65">{reason}</p>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                className="mt-8 rounded-2xl border border-[#00ff88]/15 bg-gradient-to-br from-[#00ff88]/8 to-transparent p-4"
                custom={0.52}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
              >
                <p className="text-[10px] tracking-[0.2em] text-[#00ff88]/70">撮合建议</p>
                <p className="mt-2 text-[13px] font-light leading-relaxed text-white/70">
                  基于订单「{order.title.slice(0, 12)}
                  {order.title.length > 12 ? '…' : ''}」的需求画像，{entrepreneur.name}
                  在技能、信用与履约维度综合领先，建议优先发起对接。
                </p>
              </motion.div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[10px] font-light uppercase tracking-[0.28em] text-white/35">{children}</p>
  )
}
