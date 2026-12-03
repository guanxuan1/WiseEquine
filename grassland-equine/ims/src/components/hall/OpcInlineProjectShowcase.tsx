import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Entrepreneur, Order } from '@/types'
import type { OpcPortfolio, PortfolioCase } from '@/types/exhibition'
import { resolveCaseMedia } from '@/utils/caseMediaResolver'
import { AutoplayVideo } from './showcase/AutoplayVideo'

interface GallerySlide {
  url: string
  caption?: string
  caseId: string
}

function collectCaseSlides(c: PortfolioCase): GallerySlide[] {
  const media = resolveCaseMedia(c)
  if (media.type === 'gallery' && media.galleryItems?.length) {
    return media.galleryItems.map((item) => ({
      url: item.url,
      caption: item.caption,
      caseId: c.id,
    }))
  }
  return [{ url: c.cover, caption: c.subtitle ?? c.title, caseId: c.id }]
}

function ProjectVideoPreview({
  src,
  poster,
  title,
}: {
  src: string
  poster?: string
  title?: string
}) {
  const [playing, setPlaying] = useState(false)

  if (!playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="relative h-full w-full overflow-hidden"
      >
        {poster ? (
          <img src={poster} alt="" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-black" />
        )}
        <span className="absolute inset-0 bg-black/35" />
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-white/80">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-black/45 text-[13px]">
            ▶
          </span>
          <span className="text-[10px] tracking-wide">播放项目视频</span>
        </span>
        {title && (
          <span className="pointer-events-none absolute bottom-1.5 left-2 text-[8px] text-white/50">
            {title}
          </span>
        )}
      </button>
    )
  }

  return (
    <AutoplayVideo
      src={src}
      className="h-full w-full object-cover"
      fallbackPoster={poster}
      autoPlay
      muted
      preload="metadata"
      controls
      loop
    />
  )
}

interface OpcInlineProjectShowcaseProps {
  entrepreneur: Entrepreneur
  portfolio: OpcPortfolio
  order: Order
  matchPct: number
}

/** 侧栏内 OPC 项目展示：介绍 → 图集切换 → 底部自动播放视频 */
export function OpcInlineProjectShowcase({
  entrepreneur,
  portfolio,
  order,
  matchPct,
}: OpcInlineProjectShowcaseProps) {
  const cases = portfolio.cases
  const [activeCaseId, setActiveCaseId] = useState(cases[0]?.id ?? '')
  const [slideIndex, setSlideIndex] = useState(0)

  const activeCase = cases.find((c) => c.id === activeCaseId) ?? cases[0]
  const slides = useMemo(() => (activeCase ? collectCaseSlides(activeCase) : []), [activeCase])

  const videoCase = useMemo(() => {
    const preferred = cases.find((c) => c.id === activeCaseId && resolveCaseMedia(c).videoSrc)
    if (preferred) return preferred
    return cases.find((c) => resolveCaseMedia(c).videoSrc) ?? null
  }, [cases, activeCaseId])

  const videoMedia = videoCase ? resolveCaseMedia(videoCase) : null
  const orderLabel = order.title.length > 16 ? `${order.title.slice(0, 16)}…` : order.title

  useEffect(() => {
    setActiveCaseId(cases[0]?.id ?? '')
    setSlideIndex(0)
  }, [entrepreneur.id])

  useEffect(() => {
    setSlideIndex(0)
  }, [activeCaseId])

  const prevSlide = () => setSlideIndex((i) => (i - 1 + slides.length) % slides.length)
  const nextSlide = () => setSlideIndex((i) => (i + 1) % slides.length)

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      {/* 介绍信息 */}
      <section className="shrink-0 space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
        <p className="text-[10px] leading-relaxed text-white/55">
          {portfolio.tagline}
        </p>
        <p className="text-[10px] text-white/45">
          匹配「<span className="text-white/80">{orderLabel}</span>」
        </p>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] text-white/35">撮合意向</span>
          <span className="text-[16px] font-light tabular-nums text-[#55efc4]">{matchPct}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#55efc4]/40 via-[#55efc4] to-[#7bed9f]"
            initial={{ width: 0 }}
            animate={{ width: `${matchPct}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {entrepreneur.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded border border-[#55efc4]/15 bg-[#55efc4]/[0.06] px-1.5 py-0.5 text-[8px] text-[#55efc4]/85"
            >
              {skill}
            </span>
          ))}
          <span className="rounded border border-white/[0.08] px-1.5 py-0.5 text-[8px] text-white/40">
            ★ {entrepreneur.rating.toFixed(1)} · {entrepreneur.orderCount}单
          </span>
        </div>
      </section>

      {/* 项目切换 */}
      {cases.length > 1 && (
        <div className="flex shrink-0 gap-1 overflow-x-auto pb-0.5 scrollbar-sidebar">
          {cases.map((c) => {
            const active = c.id === activeCaseId
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCaseId(c.id)}
                className={`shrink-0 rounded-md border px-2 py-1 text-[9px] transition ${
                  active
                    ? 'border-[#55efc4]/40 bg-[#55efc4]/15 text-[#55efc4]'
                    : 'border-white/10 bg-white/[0.03] text-white/45 hover:text-white/70'
                }`}
              >
                {c.title.length > 8 ? `${c.title.slice(0, 8)}…` : c.title}
              </button>
            )
          })}
        </div>
      )}

      {/* 项目图片 */}
      <section className="flex min-h-0 flex-1 flex-col">
        <div className="relative min-h-[108px] flex-1 overflow-hidden rounded-xl border border-[#55efc4]/12 bg-black/40">
          <AnimatePresence mode="wait">
            {slides[slideIndex] && (
              <motion.img
                key={`${activeCaseId}-${slideIndex}`}
                src={slides[slideIndex].url}
                alt=""
                decoding="async"
                className="h-full w-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              />
            )}
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          {activeCase && (
            <div className="absolute bottom-2 left-2 right-2">
              <p className="text-[10px] font-medium text-white/90">{activeCase.title}</p>
              {slides[slideIndex]?.caption && (
                <p className="mt-0.5 text-[8px] text-white/45">{slides[slideIndex].caption}</p>
              )}
            </div>
          )}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="上一张"
                onClick={prevSlide}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[11px] text-white/70 hover:text-white"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="下一张"
                onClick={nextSlide}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[11px] text-white/70 hover:text-white"
              >
                ›
              </button>
              <div className="absolute right-2 top-2 rounded bg-black/50 px-1.5 py-0.5 text-[8px] text-white/50">
                {slideIndex + 1}/{slides.length}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 底部视频 */}
      <section className="flex min-h-0 flex-1 flex-col">
        <p className="mb-1 shrink-0 text-[8px] tracking-[0.2em] text-white/30">项目视频</p>
        <div className="relative min-h-[88px] flex-1 overflow-hidden rounded-xl border border-white/[0.08] bg-black">
          {videoMedia?.videoSrc ? (
            <ProjectVideoPreview
              src={videoMedia.videoSrc}
              poster={videoMedia.poster}
              title={videoCase?.title}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[10px] text-white/35">
              暂无视频案例
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
