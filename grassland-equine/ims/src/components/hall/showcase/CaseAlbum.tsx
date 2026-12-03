import { motion } from 'framer-motion'
import type { PortfolioCase } from '@/types/exhibition'
import { CASE_MEDIA_LABEL, inferCaseMediaType, resolveCaseMedia } from '@/utils/caseMediaResolver'
import { AutoplayVideo } from './AutoplayVideo'
import { SafeImg } from '@/components/ui/SafeImg'

interface CaseAlbumProps {
  cases: PortfolioCase[]
  activeCaseId: string | null
  onSelectCase: (caseId: string) => void
  onEnterTheater?: (caseId: string) => void
  compact?: boolean
}

export function CaseAlbum({
  cases,
  activeCaseId,
  onSelectCase,
  onEnterTheater,
  compact = false,
}: CaseAlbumProps) {
  const activeIdx = cases.findIndex((c) => c.id === activeCaseId)
  const resolvedIdx = activeIdx >= 0 ? activeIdx : 0
  const activeCase = cases[resolvedIdx]

  return (
    <div className={`relative flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-r from-[#080810] via-[#0a0a12] to-[#080810] ${compact ? 'border-[#38bdf8]/15' : ''}`}>
      <div className={`flex shrink-0 items-center justify-between border-b border-white/[0.05] ${compact ? 'px-2.5 py-1.5' : 'px-4 py-2'}`}>
        <div>
          <p className="text-[8px] tracking-[0.22em] text-[#60a5fa]/80">CASE ALBUM</p>
          {!compact && (
          <p className="text-[11px] text-white/40">{cases.length} 个案例 · 视频 / 图文 / 图集</p>
          )}
        </div>
        {activeCase && onEnterTheater && (
          <motion.button
            type="button"
            className="rounded-full border border-[#60a5fa]/35 bg-[#60a5fa]/10 px-2.5 py-0.5 text-[9px] text-[#93c5fd] hover:bg-[#60a5fa]/20"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onEnterTheater(activeCase.id)}
          >
            进入案例剧场 →
          </motion.button>
        )}
      </div>

      <div className={`relative min-h-0 flex-1 overflow-hidden ${compact ? 'px-1 py-1' : 'px-2 py-3'}`}>
        <div className="flex h-full items-center justify-center gap-3 overflow-x-auto px-2 pb-1 [perspective:1000px]">
          {cases.map((c, i) => {
            const isActive = c.id === (activeCaseId ?? cases[0]?.id)
            const offset = i - resolvedIdx
            const mediaType = inferCaseMediaType(c)
            const media = resolveCaseMedia(c)
            const previewVideo = mediaType === 'video' ? media.videoSrc : undefined

            return (
              <motion.button
                key={c.id}
                type="button"
                className="group relative shrink-0 cursor-pointer"
                style={{ zIndex: isActive ? 20 : 10 - Math.abs(offset) }}
                initial={{ opacity: 0, y: 24, rotateY: offset * 12 }}
                animate={{
                  opacity: isActive ? 1 : 0.55,
                  y: isActive ? -6 : 0,
                  rotateY: offset * 8,
                  scale: isActive ? 1 : 0.88,
                }}
                transition={{ delay: 0.15 + i * 0.06, duration: 0.45 }}
                onClick={() => onSelectCase(c.id)}
              >
                {isActive && (
                  <div className="pointer-events-none absolute -inset-2 rounded-2xl bg-[#60a5fa]/12 blur-xl" />
                )}
                <div
                  className={`relative overflow-hidden rounded-xl border shadow-2xl transition-shadow ${
                    isActive
                      ? 'border-[#60a5fa]/50 shadow-[0_0_30px_rgba(96,165,250,0.2)]'
                      : 'border-white/10 group-hover:border-white/25'
                  }`}
                >
                  {isActive && previewVideo ? (
                    <AutoplayVideo
                      src={previewVideo}
                      poster={media.poster}
                      fallbackPoster={media.poster}
                      className={isActive ? (compact ? 'h-[96px] w-[72px] object-cover' : 'h-[130px] w-[96px] object-cover') : undefined}
                    />
                  ) : (
                    <SafeImg
                      src={media.poster ?? c.cover}
                      alt={c.title}
                      className={`object-cover transition-all ${
                        isActive
                          ? compact
                            ? 'h-[96px] w-[72px]'
                            : 'h-[130px] w-[96px]'
                          : compact
                            ? 'h-[84px] w-[62px]'
                            : 'h-[110px] w-[78px]'
                      }`}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[8px] text-[#93c5fd]">
                    {CASE_MEDIA_LABEL[mediaType]}
                  </span>
                  {mediaType === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-black/45 text-[10px] text-white/90">
                        ▶
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2">
                    <p
                      className={`truncate text-[10px] font-medium ${
                        isActive ? 'text-[#93c5fd]' : 'text-white/70'
                      }`}
                    >
                      {c.title}
                    </p>
                    {c.subtitle && (
                      <p className="mt-0.5 truncate text-[9px] text-white/40">{c.subtitle}</p>
                    )}
                  </div>
                </div>
                {isActive && (
                  <motion.div
                    className="mx-auto mt-1 h-3 w-[70%] rounded-full bg-gradient-to-b from-white/10 to-transparent opacity-40"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                  />
                )}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
