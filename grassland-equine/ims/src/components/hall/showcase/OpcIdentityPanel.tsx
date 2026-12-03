import { motion } from 'framer-motion'
import type { Entrepreneur } from '@/types'
import type { OpcMatchInsights } from '@/utils/opcMatchInsights'
import { resolveOpcAvatar } from '@/utils/opcAvatarResolver'
import { SafeImg } from '@/components/ui/SafeImg'

interface OpcIdentityPanelProps {
  entrepreneur: Entrepreneur
  tagline: string
  avatarUrl?: string
  insights: OpcMatchInsights | null
  compact?: boolean
}

const TIER_COLORS: Record<string, string> = {
  金牌工匠: '#d4a74d',
  成熟从业者: '#00ff88',
  新锐创业者: '#60a5fa',
}

export function OpcIdentityPanel({
  entrepreneur,
  tagline,
  avatarUrl,
  insights,
  compact = false,
}: OpcIdentityPanelProps) {
  const matchPct = insights?.matchPct ?? 82
  const tierColor = TIER_COLORS[entrepreneur.tier] ?? '#d4a74d'
  const avatarSize = compact ? 'h-[64px] w-[64px]' : 'h-[88px] w-[88px]'

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-b from-[#0c0c14]/95 to-[#050508]/95 ${
        compact ? 'p-2.5' : 'h-full p-4'
      }`}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#00ff88]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-[#d4a74d]/10 blur-2xl" />

      <div className="relative mx-auto mt-1">
        <motion.div
          className="absolute -inset-3 rounded-full border border-[#00ff88]/20"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute -inset-1 rounded-full border border-dashed border-[#d4a74d]/30"
          animate={{ rotate: -360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        />
        <div className={`relative ${avatarSize} overflow-hidden rounded-full ring-2 ring-[#00ff88]/40 ring-offset-2 ring-offset-[#0a0a0e]`}>
          <SafeImg
            src={
              avatarUrl ??
              entrepreneur.avatar ??
              resolveOpcAvatar(entrepreneur.id, entrepreneur.name)
            }
            alt=""
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 ring-1 ring-[#00ff88]/50">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff15" strokeWidth="2.5" />
            <motion.circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="#00ff88"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${matchPct * 0.88} 100`}
              initial={{ strokeDasharray: '0 100' }}
              animate={{ strokeDasharray: `${matchPct * 0.88} 100` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <span className="absolute text-[9px] font-medium text-[#00ff88]">{matchPct}%</span>
        </div>
      </div>

      <div className={compact ? 'mt-2 text-center' : 'mt-4 text-center'}>
        <p className={`font-light tracking-wide text-white/95 ${compact ? 'text-sm' : 'text-base'}`}>
          {entrepreneur.name}
        </p>
        <p className={`leading-relaxed text-white/40 ${compact ? 'mt-0.5 text-[9px]' : 'mt-1 text-[10px]'}`}>
          {tagline}
        </p>
        <span
          className="mt-2 inline-block rounded-full px-2.5 py-0.5 text-[9px] tracking-wider"
          style={{
            color: tierColor,
            background: `${tierColor}18`,
            border: `1px solid ${tierColor}40`,
          }}
        >
          {entrepreneur.tier}
        </span>
      </div>

      {!compact && (
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {entrepreneur.skills.slice(0, 5).map((skill, i) => (
          <motion.span
            key={skill}
            className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] text-white/55"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
          >
            {skill}
          </motion.span>
        ))}
      </div>
      )}

      <div className={`space-y-2 border-t border-white/[0.06] ${compact ? 'mt-2 pt-2' : 'mt-4 pt-4'}`}>
        {(insights?.advantages ?? [
          { label: '信用分', value: String(entrepreneur.creditScore), sub: '优质' },
          { label: '履约评分', value: entrepreneur.rating.toFixed(1), sub: '满分 5.0' },
          { label: '完成订单', value: String(entrepreneur.orderCount), sub: '单' },
        ]).map((a, i) => (
          <div key={a.label}>
            <div className="mb-0.5 flex justify-between text-[8px]">
              <span className="text-white/35">{a.label}</span>
              <span className="text-white/75">
                {a.value}
                {a.sub ? <span className="text-white/30"> · {a.sub}</span> : null}
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#00ff88]/60 to-[#d4a74d]/80"
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.min(100, (i === 0 ? entrepreneur.creditScore : i === 1 ? entrepreneur.rating * 20 : Math.min(entrepreneur.orderCount, 50) * 2))}%`,
                }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.8 }}
              />
            </div>
          </div>
        ))}
      </div>

      {!compact && (
      <div className="mt-auto space-y-2 pt-4">
        {(insights?.reasons ?? ['平台综合匹配模型判定为优质承接方']).slice(0, 2).map((reason, i) => (
          <motion.p
            key={i}
            className="rounded-lg border border-[#d4a74d]/15 bg-[#d4a74d]/[0.06] px-2.5 py-2 text-[9px] leading-relaxed text-[#d4a74d]/90"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.1 }}
          >
            {reason}
          </motion.p>
        ))}
      </div>
      )}
    </div>
  )
}
