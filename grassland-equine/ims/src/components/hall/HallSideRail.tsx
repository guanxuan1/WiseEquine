import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { HALL_DOCKED_PANEL_WIDTH_CSS } from '@/utils/hallLayout'

export function HallSideRail({
  children,
  title,
  subtitle,
  onExpand,
  onClose,
  expandLabel,
  accent,
  side,
  label,
  showExpand = true,
  docked = false,
}: {
  children: ReactNode
  title: string
  subtitle?: string
  onExpand?: () => void
  onClose: () => void
  expandLabel?: string
  accent: string
  side: 'left' | 'right'
  label: string
  showExpand?: boolean
  /** 首页图谱两侧预览：固定贴边悬浮 */
  docked?: boolean
}) {
  const borderSide = side === 'left' ? 'border-r' : 'border-l'
  const edgeGlow =
    side === 'left'
      ? `linear-gradient(90deg, ${accent}18 0%, transparent 100%)`
      : `linear-gradient(270deg, ${accent}18 0%, transparent 100%)`

  return (
    <motion.aside
      initial={{ opacity: 0, x: side === 'left' ? -24 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: side === 'left' ? -16 : 16 }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      className={`pointer-events-auto flex min-h-0 flex-col overflow-hidden backdrop-blur-md ${borderSide} border-white/[0.08] ${
        docked ? 'absolute top-[5.5rem] bottom-8' : 'h-full'
      }`}
      style={{
        width: docked ? HALL_DOCKED_PANEL_WIDTH_CSS : undefined,
        left: docked && side === 'left' ? 0 : undefined,
        right: docked && side === 'right' ? 0 : undefined,
        background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, rgba(6,8,14,0.72) 0%, rgba(4,4,8,0.45) 55%, transparent 100%)`,
        boxShadow: side === 'left' ? 'inset -1px 0 0 rgba(255,255,255,0.04)' : 'inset 1px 0 0 rgba(255,255,255,0.04)',
      }}
    >
      <div
        className="pointer-events-none absolute inset-y-0 w-24"
        style={{
          left: side === 'left' ? 0 : undefined,
          right: side === 'right' ? 0 : undefined,
          background: edgeGlow,
        }}
      />

      <header className="relative shrink-0 px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[8px] tracking-[0.3em] text-white/30">{label}</p>
            <h3 className="mt-1 line-clamp-2 text-[15px] font-extralight leading-snug text-white/92">{title}</h3>
            {subtitle && (
              <p className="mt-1 line-clamp-2 text-[11px] text-white/48">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="关闭"
            onClick={onClose}
            className="shrink-0 text-[18px] leading-none text-white/30 transition hover:text-white/70"
          >
            ×
          </button>
        </div>
        {showExpand && onExpand && expandLabel && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onExpand()
            }}
            className="mt-3 w-full rounded-lg border px-3 py-2 text-[11px] tracking-wide transition hover:brightness-110"
            style={{
              borderColor: `${accent}44`,
              color: accent,
              background: `${accent}0c`,
            }}
          >
            {expandLabel}
          </button>
        )}
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 pb-4 scrollbar-sidebar">
        {children}
      </div>
    </motion.aside>
  )
}
