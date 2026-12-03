import { useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { CompletedHistoryOrder } from '@/types'
import { AutoplayVideo } from '@/components/hall/showcase/AutoplayVideo'
import { HallHistoryAnalyticsCanvas } from '@/components/hall/HallHistoryAnalyticsCanvas'
import { HallHistoryJourneySpine } from '@/components/hall/HallHistoryJourneySpine'
import { SafeImg } from '@/components/ui/SafeImg'
import {
  formatDealAmount,
  getAmountTierLabel,
  getCycleBandLabel,
} from '@/utils/historyOrderAnalytics'

interface HallHistoryOrderAnalyticsPanelProps {
  order: CompletedHistoryOrder
  onClose: () => void
}

function VisualModule({
  index,
  title,
  en,
  className = '',
  children,
}: {
  index: string
  title: string
  en: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={`relative min-w-0 overflow-hidden rounded-2xl border border-[#60a5fa]/20 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(147,197,253,0.1)] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,130,246,0.12)_0%,transparent_65%)]" />
      <div className="relative border-b border-white/[0.05] px-3 py-2">
        <p className="text-[9px] tracking-[0.28em] text-[#60a5fa]/65">{en}</p>
        <h4 className="text-[12px] font-light text-white/95">
          <span className="mr-1.5 text-[#60a5fa]/55">{index}</span>
          {title}
        </h4>
      </div>
      <div className="relative min-w-0">{children}</div>
    </section>
  )
}

function OrderFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-2">
      <p className="text-[9px] tracking-[0.12em] text-[#93c5fd]/70">{label}</p>
      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/90">{value}</p>
    </div>
  )
}

export function HallHistoryOrderAnalyticsPanel({ order, onClose }: HallHistoryOrderAnalyticsPanelProps) {
  const { analytics } = order
  const [galleryIdx, setGalleryIdx] = useState(0)
  const [useVideo, setUseVideo] = useState(true)
  const isSuccess = analytics.outcome === 'success'
  const preferVideo =
    analytics.demandIndustry === '短视频' ||
    analytics.demandIndustry === '政务类' ||
    analytics.demandIndustry === '活动策划' ||
    /短视频|视频|宣传片/.test(order.orderTitle)

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
    } catch {
      return iso
    }
  }

  const galleryUrls = analytics.galleryUrls?.length
    ? analytics.galleryUrls
    : [analytics.heroPosterUrl]
  const galleryCaptions = analytics.galleryCaptions?.length
    ? analytics.galleryCaptions
    : analytics.deliveryItems

  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col border-l border-[#60a5fa]/30 bg-[#0b1220] shadow-[-16px_0_48px_rgba(0,0,0,0.45)]">
      <div className="relative h-40 shrink-0 overflow-hidden sm:h-44">
        {useVideo && preferVideo ? (
          <AutoplayVideo
            src={analytics.heroVideoUrl}
            fallbackPoster={analytics.heroPosterUrl}
            className="h-full w-full object-cover"
            onLoadError={() => setUseVideo(false)}
          />
        ) : (
          <motion.img
            key={analytics.heroPosterUrl}
            src={analytics.heroPosterUrl}
            alt=""
            className="h-full w-full object-cover"
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 8, ease: 'linear' }}
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.15)_50%,transparent_75%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.12)_0%,transparent_40%)]" />

        <div className="pointer-events-none absolute left-2.5 top-2.5 h-6 w-6 border-l border-t border-[#93c5fd]/45" />
        <div className="pointer-events-none absolute right-2.5 top-2.5 h-6 w-6 border-r border-t border-[#93c5fd]/45" />

        <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-10">
          <p className="text-[9px] tracking-[0.28em] text-[#93c5fd]/55">ORDER CASE REPLAY · 本单回放</p>
          <h3 className="mt-0.5 line-clamp-2 text-[15px] font-extralight leading-snug text-white/95">
            {order.orderTitle}
          </h3>
          <p className="mt-1 line-clamp-1 text-[10px] text-white/45">
            {order.demandParty}
            <span className="mx-1 text-[#60a5fa]/40">→</span>
            {order.supplyParty}
          </p>
        </div>

        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <span className="rounded-full border border-[#60a5fa]/35 bg-black/50 px-2 py-0.5 text-[9px] tracking-wider text-[#93c5fd] backdrop-blur-md">
            {isSuccess ? '已完结' : '未成交'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] text-white/60 backdrop-blur-md transition hover:text-white"
          >
            关闭
          </button>
        </div>

        {preferVideo && (
          <button
            type="button"
            onClick={() => setUseVideo((v) => !v)}
            className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[9px] text-white/50 backdrop-blur-md hover:text-white/80"
          >
            {useVideo ? '切换实景' : '切换视频'}
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden scrollbar-sidebar">
        <div className="space-y-3 px-3 py-3">
          <section className="rounded-xl border border-[#60a5fa]/12 bg-[#60a5fa]/[0.04] p-3">
            <p className="text-[10px] leading-relaxed text-white/55">{analytics.orderDescription}</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <OrderFact label="需求方" value={order.demandParty} />
              <OrderFact label="OPC 服务方" value={order.supplyParty} />
              <OrderFact label="本单成交" value={formatDealAmount(analytics.dealAmount)} />
              <OrderFact label="成交周期" value={`${analytics.dealCycleDays} 天`} />
              <OrderFact label="需求行业" value={analytics.demandIndustry} />
              <OrderFact label="服务领域" value={analytics.supplyIndustry} />
            </div>
          </section>

          <HallHistoryJourneySpine analytics={analytics} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <VisualModule index="01" title="本单供需对照" en="ORDER TWIN" className="sm:col-span-2">
              <div className="grid h-36 grid-cols-2 gap-0.5 p-1">
                <div className="relative min-w-0 overflow-hidden rounded-lg">
                  <SafeImg
                    src={analytics.demandSceneUrl ?? analytics.galleryUrls[0] ?? analytics.heroPosterUrl}
                    alt=""
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-[#2563eb]/20 mix-blend-overlay" />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[9px] text-[#93c5fd]">
                    {analytics.demandSceneLabel ?? `需求 · ${analytics.demandIndustry}`}
                  </span>
                </div>
                <div className="relative min-w-0 overflow-hidden rounded-lg">
                  <SafeImg
                    src={analytics.supplySceneUrl ?? analytics.galleryUrls[1] ?? analytics.heroPosterUrl}
                    alt=""
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-[#6366f1]/15 mix-blend-overlay" />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[9px] text-[#93c5fd]">
                    {analytics.supplySceneLabel ?? `OPC · ${analytics.supplyIndustry}`}
                  </span>
                </div>
              </div>
            </VisualModule>

            <VisualModule index="02-a" title="本单成交指标" en="DEAL METRICS">
              <HallHistoryAnalyticsCanvas
                mode="deal"
                analytics={analytics}
                merchantName={order.supplyParty}
                className="h-36"
              />
              <p className="border-t border-white/[0.04] px-2 py-1.5 text-center text-[9px] text-white/30">
                {getCycleBandLabel(analytics.dealCycleDays)} · {getAmountTierLabel(analytics.amountTier)}
              </p>
            </VisualModule>

            <VisualModule index="02-c" title="同行业参照" en="INDUSTRY BENCHMARK">
              <HallHistoryAnalyticsCanvas
                mode="industry"
                analytics={analytics}
                merchantName={order.supplyParty}
                className="h-36"
              />
            </VisualModule>

            <VisualModule index="03" title={`${order.supplyParty} · 个体画像`} en="OPC PROFILE">
              <HallHistoryAnalyticsCanvas
                mode="merchant"
                analytics={analytics}
                merchantName={order.supplyParty}
                className="h-36"
              />
            </VisualModule>

            <VisualModule index="02-b" title="本单履约实景" en="DELIVERY REEL" className="sm:col-span-2">
              <div className="relative h-40 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={galleryIdx}
                    src={galleryUrls[galleryIdx % galleryUrls.length] ?? analytics.heroPosterUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  />
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-2.5 pt-10">
                  <p className="line-clamp-2 text-[10px] text-white/75">
                    {galleryCaptions[galleryIdx % galleryCaptions.length]}
                  </p>
                  <div className="mt-2 flex justify-center gap-1.5">
                    {galleryUrls.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setGalleryIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === galleryIdx ? 'w-4 bg-[#93c5fd]' : 'w-1.5 bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {!isSuccess && analytics.failureReason && (
                  <p className="absolute left-2 top-2 max-w-[90%] rounded-lg border border-amber-500/30 bg-black/60 px-2 py-1 text-[9px] text-amber-200/90 backdrop-blur-sm">
                    {analytics.failureReason}
                  </p>
                )}
              </div>
            </VisualModule>
          </div>

          {isSuccess ? (
            <section className="rounded-xl border border-[#60a5fa]/10 bg-[#60a5fa]/[0.03] px-3 py-2.5">
              <p className="text-[10px] text-[#93c5fd]/55">本单交付摘要</p>
              <ul className="mt-2 space-y-1.5">
                {analytics.deliveryItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-black/40 px-2 py-1.5 text-[10px] leading-snug text-white/55"
                  >
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#60a5fa]/70" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] px-3 py-2.5">
              <p className="text-[10px] text-amber-200/70">未成交原因</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-amber-100/85">
                {analytics.failureReason ?? '洽谈阶段未达成一致'}
              </p>
            </section>
          )}

          <p className="pb-1 text-center text-[10px] text-white/20">
            完结于 {formatDate(order.completedAt)} · {order.orderTitle}
          </p>
        </div>
      </div>
    </aside>
  )
}
