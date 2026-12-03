interface TwinSceneFooterProps {
  title: string
  narrative: string
  hint?: string
}

/** 底部信息条：与四角标签分区，避免左下遮挡 */
export function TwinSceneFooter({
  title,
  narrative,
  hint,
  compact = false,
}: TwinSceneFooterProps & { compact?: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/75 to-transparent ${
        compact ? 'px-3 pb-3 pt-8' : 'px-5 pb-4 pt-10'
      }`}
    >
      <p className={`tracking-[0.28em] text-white/35 ${compact ? 'text-[8px]' : 'text-[10px]'}`}>
        DIGITAL TWIN
      </p>
      <p
        className={`mt-0.5 font-extralight text-white/90 ${
          compact ? 'text-[13px] leading-snug' : 'text-base sm:text-lg'
        }`}
      >
        {title}
      </p>
      <p
        className={`mt-0.5 max-w-[min(100%,520px)] leading-relaxed text-white/50 ${
          compact ? 'line-clamp-2 text-[10px]' : 'text-[11px] sm:text-[12px]'
        }`}
      >
        {narrative}
      </p>
      {hint && (
        <p className={`mt-1.5 text-white/30 ${compact ? 'text-[8px]' : 'text-[9px]'}`}>{hint}</p>
      )}
    </div>
  )
}

export function TwinSceneBadge({
  title,
  sub,
  accent,
  compact = false,
}: {
  title: string
  sub: string
  accent: string
  compact?: boolean
}) {
  return (
    <div
      className={`pointer-events-none absolute z-20 rounded-lg border border-white/10 bg-black/60 backdrop-blur-sm ${
        compact ? 'right-2 top-2 px-2 py-1' : 'right-4 top-4 px-2.5 py-1.5'
      }`}
    >
      <p className="text-[8px] tracking-[0.2em] text-white/40">{title}</p>
      <p className="text-[9px]" style={{ color: accent }}>
        {sub}
      </p>
    </div>
  )
}
