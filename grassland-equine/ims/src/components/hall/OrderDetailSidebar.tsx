import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { differenceInSeconds } from 'date-fns'
import type { Order, Entrepreneur } from '@/types'
import type { RelationLink } from '@/utils/graphRelations'

interface OrderDetailSidebarProps {
  order: Order | null
  relations: RelationLink[]
  entrepreneurs: Entrepreneur[]
  selectedEntrepreneurId?: string | null
  onSelectEntrepreneur?: (id: string | null) => void
  onClose: () => void
}

const panelMotion = {
  hidden: { x: '-100%', opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: {
    x: '-100%',
    opacity: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as const },
  },
}

const fadeSlide = {
  hidden: { opacity: 0, x: -20, filter: 'blur(4px)' },
  visible: (delay: number) => ({
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
}

const STATUS_LABEL: Record<Order['status'], string> = {
  pending: '待发布',
  bidding: '竞拍中',
  fulfilling: '履约中',
  accepted: '已承接',
  settled: '已结算',
  cancelled: '已取消',
}

const SKILL_COLORS = ['#ff2d55', '#d4a74d', '#00ff88', '#48dbfb', '#e84393']

export function OrderDetailSidebar({
  order,
  relations,
  entrepreneurs,
  selectedEntrepreneurId = null,
  onSelectEntrepreneur,
  onClose,
}: OrderDetailSidebarProps) {
  const [remaining, setRemaining] = useState('')

  const orderRelations = useMemo(() => {
    if (!order) return []
    return relations
      .filter((l) => l.orderId === order.id)
      .sort((a, b) => b.intent - a.intent)
  }, [order, relations])

  const topMatches = useMemo(() => {
    const maxIntent = Math.max(...orderRelations.map((l) => l.intent), 1)
    return orderRelations.slice(0, 8).map((link) => {
      const ent = entrepreneurs.find((e) => e.id === link.entrepreneurId)
      return { link, ent, maxIntent, pct: Math.round((link.intent / maxIntent) * 100) }
    })
  }, [orderRelations, entrepreneurs])

  const uniqueTags = useMemo(() => {
    if (!order) return []
    const typeTag = order.type === 'government' ? '政务类' : '企业商业'
    return [...new Set([typeTag, ...order.tags])].slice(0, 5)
  }, [order])

  useEffect(() => {
    if (!order) return
    const update = () => {
      const secs = differenceInSeconds(new Date(order.bidEndsAt), new Date())
      if (secs <= 0) {
        setRemaining('已截止')
        return
      }
      const h = Math.floor(secs / 3600)
      const m = Math.floor((secs % 3600) / 60)
      setRemaining(`${h}时${m}分`)
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [order])

  return (
    <AnimatePresence>
      {order && (
        <motion.aside
          key={order.id}
          className="absolute left-0 top-0 z-30 h-full w-[min(420px,36vw)]"
          variants={panelMotion}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className="relative flex h-full flex-col overflow-hidden border-r border-white/[0.06] bg-gradient-to-r from-[#08080c]/95 via-[#0a0a0f]/88 to-transparent backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_35%,rgba(255,45,85,0.14),transparent_58%)]" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#d4a74d]/45 to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 bg-[radial-gradient(circle,rgba(212,167,77,0.08),transparent_70%)]" />

            <motion.header
              className="relative shrink-0 px-7 pb-5 pt-9"
              custom={0.1}
              variants={fadeSlide}
              initial="hidden"
              animate="visible"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <p className="text-[10px] font-light tracking-[0.32em] text-white/30">ORDER · 订单详情</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/35 transition hover:border-white/25 hover:text-white/80"
                  aria-label="关闭"
                >
                  <span className="block h-3.5 w-3.5 rotate-45 border-l border-t border-current transition group-hover:scale-90" />
                </button>
              </div>

              <h2 className="text-[clamp(18px,1.6vw,22px)] font-extralight leading-snug tracking-wide text-white/95">
                {order.title}
              </h2>

              <div className="mt-4 flex flex-wrap gap-2">
                {uniqueTags.map((tag, i) => (
                  <span
                    key={tag}
                    className="rounded-full border px-2.5 py-0.5 text-[10px] font-light tracking-wide"
                    style={{
                      borderColor: i === 0 ? 'rgba(255,45,85,0.35)' : 'rgba(255,255,255,0.12)',
                      color: i === 0 ? 'rgba(255,120,140,0.95)' : 'rgba(255,255,255,0.5)',
                      background: i === 0 ? 'rgba(255,45,85,0.08)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    {tag}
                  </span>
                ))}
                {order.urgent && (
                  <span className="rounded-full border border-[#d4a74d]/40 bg-[#d4a74d]/10 px-2.5 py-0.5 text-[10px] text-[#d4a74d]">
                    加急
                  </span>
                )}
                {order.localOnly && (
                  <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] text-white/45">
                    本地
                  </span>
                )}
              </div>
            </motion.header>

            <div className="scrollbar-sidebar relative flex-1 overflow-y-auto overscroll-contain px-7 pb-10 pr-6">
              <motion.div
                className="mb-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.04]"
                custom={0.18}
                variants={fadeSlide}
                initial="hidden"
                animate="visible"
              >
                <HeroMetric
                  label="预算"
                  value={`¥${(order.budget / 10000).toFixed(1)}`}
                  unit="万"
                  accent
                />
                <HeroMetric label="倒计时" value={remaining} />
                <HeroMetric label="匹配 OPC" value={String(orderRelations.length)} unit="位" accent="supply" />
              </motion.div>

              <motion.div custom={0.26} variants={fadeSlide} initial="hidden" animate="visible">
                <SectionLabel>基本信息</SectionLabel>
                <dl className="mt-3 space-y-0">
                  <MetaRow label="发布单位" value={order.publishUnit} />
                  <MetaRow label="交付周期" value={`${order.deliveryDays} 天`} />
                  <MetaRow label="订单状态" value={STATUS_LABEL[order.status]} />
                  <MetaRow label="预算明细" value={`¥${order.budget.toLocaleString()}`} gold />
                </dl>
              </motion.div>

              <motion.div
                className="mt-8"
                custom={0.34}
                variants={fadeSlide}
                initial="hidden"
                animate="visible"
              >
                <SectionLabel>需求描述</SectionLabel>
                <p className="mt-3 border-l border-[#d4a74d]/30 pl-4 text-[13px] font-light leading-[1.85] text-white/60">
                  {order.description}
                </p>
              </motion.div>

              <motion.div
                className="mt-8"
                custom={0.42}
                variants={fadeSlide}
                initial="hidden"
                animate="visible"
              >
                <SectionLabel>技能需求</SectionLabel>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                  {order.skills.map((skill, i) => (
                    <div key={skill} className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full shadow-[0_0_8px_currentColor]"
                        style={{ color: SKILL_COLORS[i % SKILL_COLORS.length] }}
                      />
                      <span className="text-[12px] font-light text-white/70">{skill}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {topMatches.length > 0 && (
                <motion.div
                  className="mt-8 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-transparent p-5"
                  custom={0.5}
                  variants={fadeSlide}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="mb-5 flex items-end justify-between">
                    <SectionLabel inline>OPC 匹配</SectionLabel>
                    <span className="text-[10px] text-white/30">按契合度排序</span>
                  </div>
                  <ul className="space-y-4">
                    {topMatches.map(({ ent, link, pct }, i) => {
                      const isActive = selectedEntrepreneurId === link.entrepreneurId
                      return (
                        <li key={link.entrepreneurId}>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectEntrepreneur?.(
                                isActive ? null : link.entrepreneurId,
                              )
                            }
                            className={`w-full text-left transition-opacity ${
                              selectedEntrepreneurId && !isActive ? 'opacity-35 hover:opacity-55' : ''
                            }`}
                          >
                            <div className="mb-1.5 flex items-baseline justify-between gap-2">
                              <span
                                className={`truncate text-[12px] font-light ${
                                  isActive ? 'text-[#00ff88]' : 'text-white/80'
                                }`}
                              >
                                {ent?.name ?? 'OPC'}
                              </span>
                              <span className="shrink-0 text-[11px] tabular-nums text-[#00ff88]/80">
                                {pct}%
                              </span>
                            </div>
                            <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                              <motion.div
                                className={`h-full rounded-full ${
                                  isActive
                                    ? 'bg-gradient-to-r from-[#00ff88] via-[#55efc4] to-white/80'
                                    : 'bg-gradient-to-r from-[#00ff88]/25 via-[#00ff88]/70 to-[#55efc4]'
                                }`}
                                initial={{ width: 0, opacity: 0.4 }}
                                animate={{ width: `${pct}%`, opacity: 1 }}
                                transition={{ delay: 0.55 + i * 0.06, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                              />
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </motion.div>
              )}

              <motion.p
                className="mt-8 text-center text-[10px] tracking-[0.2em] text-white/20"
                custom={0.62}
                variants={fadeSlide}
                initial="hidden"
                animate="visible"
              >
                点击空白区域关闭
              </motion.p>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function SectionLabel({ children, inline }: { children: ReactNode; inline?: boolean }) {
  return (
    <p
      className={`text-[10px] font-light tracking-[0.28em] text-white/35 ${inline ? '' : 'uppercase'}`}
    >
      {children}
    </p>
  )
}

function HeroMetric({
  label,
  value,
  unit,
  accent,
}: {
  label: string
  value: string
  unit?: string
  accent?: boolean | 'supply'
}) {
  const valueClass =
    accent === 'supply'
      ? 'text-[#00ff88]'
      : accent
        ? 'gradient-gold'
        : 'text-white/90'

  return (
    <div className="flex flex-col items-center justify-center bg-black/20 px-2 py-5 text-center">
      <p className="text-[9px] tracking-[0.22em] text-white/30">{label}</p>
      <p className={`mt-2 text-[clamp(20px,2vw,26px)] font-extralight leading-none tabular-nums ${valueClass}`}>
        {value}
        {unit && <span className="ml-0.5 text-[11px] text-white/35">{unit}</span>}
      </p>
    </div>
  )
}

function MetaRow({
  label,
  value,
  gold,
}: {
  label: string
  value: string
  gold?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] py-3 last:border-0">
      <dt className="shrink-0 text-[11px] text-white/35">{label}</dt>
      <dd className={`truncate text-right text-[12px] font-light ${gold ? 'text-[#d4a74d]' : 'text-white/75'}`}>
        {value}
      </dd>
    </div>
  )
}
