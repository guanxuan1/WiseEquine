import { useRef, useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { PortfolioCase, CaseGalleryItem } from '@/types/exhibition'
import { CASE_MEDIA_LABEL, resolveCaseMedia } from '@/utils/caseMediaResolver'
import { ShowcaseBackdrop } from './ShowcaseBackdrop'
import { AutoplayVideo } from './AutoplayVideo'

interface CaseTheaterViewProps {
  portfolioCase: PortfolioCase
  onBack: () => void
}

const GALLERY_IMAGE_FALLBACK = '/media/avatars/placeholder.svg'

function ResilientImg({
  src,
  fallback = GALLERY_IMAGE_FALLBACK,
  className,
  alt,
  loading,
}: {
  src: string
  fallback?: string
  className?: string
  alt: string
  loading?: 'lazy' | 'eager'
}) {
  const [url, setUrl] = useState(src)
  useEffect(() => setUrl(src), [src])

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => {
        if (url !== fallback) setUrl(fallback)
      }}
    />
  )
}

function CaseGallery({ items, title }: { items: CaseGalleryItem[]; title: string }) {
  const [idx, setIdx] = useState(0)
  const current = items[idx]

  return (
    <div className="relative flex h-full w-full flex-col bg-black">
      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.url}
            className="h-full w-full"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            <ResilientImg
              src={current.url}
              alt={current.caption ?? `${title} ${idx + 1}`}
              className="h-full w-full object-contain"
            />
          </motion.div>
        </AnimatePresence>
        {current.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-5 pb-4 pt-10">
            <p className="text-[13px] font-medium text-white/90">{current.caption}</p>
          </div>
        )}
      </div>

      {items.length > 1 && (
        <>
          <div className="scrollbar-thin flex shrink-0 gap-2 overflow-x-auto border-t border-white/[0.06] bg-black/90 px-3 py-2">
            {items.map((item, i) => (
              <button
                key={`${item.url}-${i}`}
                type="button"
                onClick={() => setIdx(i)}
                className={`relative shrink-0 overflow-hidden rounded-lg border transition ${
                  i === idx
                    ? 'border-[#60a5fa]/60 ring-1 ring-[#60a5fa]/30'
                    : 'border-white/10 opacity-60 hover:opacity-90'
                }`}
              >
                <ResilientImg src={item.url} alt="" className="h-14 w-20 object-cover" loading="lazy" />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.06] bg-black/80 px-4 py-2.5">
            <button
              type="button"
              className="rounded-lg border border-white/15 px-3 py-1.5 text-[12px] text-white/70 hover:text-white disabled:opacity-30"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
            >
              ← 上一张
            </button>
            <span className="text-[11px] tabular-nums text-white/40">
              {idx + 1} / {items.length}
            </span>
            <button
              type="button"
              className="rounded-lg border border-white/15 px-3 py-1.5 text-[12px] text-white/70 hover:text-white disabled:opacity-30"
              disabled={idx >= items.length - 1}
              onClick={() => setIdx((i) => Math.min(items.length - 1, i + 1))}
            >
              下一张 →
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function CaseTheaterView({ portfolioCase, onBack }: CaseTheaterViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const media = resolveCaseMedia(portfolioCase)
  const typeLabel = CASE_MEDIA_LABEL[media.type]

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (v.paused) void v.play().catch(() => {})
  }, [])

  return (
    <div className="relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-black shadow-[inset_0_0_60px_rgba(56,189,248,0.05)]">
      <ShowcaseBackdrop />

      <div className="relative z-10 flex shrink-0 items-start justify-between bg-gradient-to-b from-black/85 to-transparent px-4 py-3">
        <div className="min-w-0 pr-4">
          <p className="text-[10px] tracking-[0.22em] text-[#60a5fa]/80">
            CASE THEATER · {typeLabel}案例
          </p>
          <p className="mt-0.5 truncate text-base font-light text-white/92">{portfolioCase.title}</p>
          {portfolioCase.subtitle && (
            <p className="mt-0.5 text-[12px] text-white/45">{portfolioCase.subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="shrink-0 rounded-lg border border-white/15 bg-black/50 px-3 py-1.5 text-[12px] text-white/70 backdrop-blur-sm hover:text-white"
        >
          ← 返回展厅
        </button>
      </div>

      <div className="relative z-10 min-h-0 flex-1 px-3 pb-3 pt-1">
        <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.06]">
          {media.type === 'video' && media.videoSrc && (
            <>
              <AutoplayVideo
                ref={videoRef}
                key={media.videoSrc}
                className="h-full w-full object-contain"
                src={media.videoSrc}
                poster={media.poster}
                fallbackPoster={media.poster}
                controls
                loop
                muted={muted}
              />
              <button
                type="button"
                onClick={toggleMute}
                className="absolute right-3 top-3 rounded-lg border border-white/15 bg-black/60 px-3 py-1.5 text-[11px] text-white/75 backdrop-blur-sm hover:text-white"
              >
                {muted ? '🔇 开启声音' : '🔊 静音'}
              </button>
            </>
          )}

          {media.type === 'image' && media.imageSrc && (
            <div className="scrollbar-sidebar h-full overflow-y-auto">
              <img
                src={media.imageSrc}
                alt={portfolioCase.title}
                className="mx-auto min-h-full w-full object-contain"
              />
            </div>
          )}

          {media.type === 'gallery' && media.galleryItems && (
            <CaseGallery items={media.galleryItems} title={portfolioCase.title} />
          )}

          {media.type === 'link' && (
            <div className="flex h-full flex-col">
              {media.imageSrc && (
                <img
                  src={media.imageSrc}
                  alt={portfolioCase.title}
                  className="min-h-0 flex-1 object-contain opacity-90"
                />
              )}
              {media.linkUrl && (
                <div className="flex shrink-0 justify-center border-t border-white/[0.06] bg-black/80 px-4 py-4">
                  <a
                    href={media.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#60a5fa]/40 bg-[#60a5fa]/10 px-6 py-2.5 text-[13px] text-[#93c5fd] hover:bg-[#60a5fa]/20"
                  >
                    {media.linkLabel} ↗
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
