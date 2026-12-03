import { useRef, useEffect } from 'react'
import type { HistoryOrderAnalytics } from '@/types'
import { formatDealAmount } from '@/utils/historyOrderAnalytics'

export type HistoryAnalyticsCanvasMode = 'deal' | 'industry' | 'merchant'

interface HallHistoryAnalyticsCanvasProps {
  mode: HistoryAnalyticsCanvasMode
  analytics: HistoryOrderAnalytics
  merchantName: string
  className?: string
  /** industry 模式：主题色与扩展指标 */
  industryExtras?: {
    accentColor: string
    successCount: number
    failCount: number
    avgDealAmount: number
    avgCycleDays: number
    opcCount: number
  }
}

export function HallHistoryAnalyticsCanvas({
  mode,
  analytics,
  merchantName,
  className = '',
  industryExtras,
}: HallHistoryAnalyticsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    if (mode !== 'merchant') return
    const img = new Image()
    img.src = analytics.merchantAvatarUrl
    img.onload = () => {
      avatarRef.current = img
    }
  }, [mode, analytics.merchantAvatarUrl])

  useEffect(() => {
    const el = containerRef.current
    const canvas = canvasRef.current
    if (!el || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      const h = entry.contentRect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
    })
    ro.observe(el)

    const draw = (time: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w <= 0 || h <= 0) {
        raf = requestAnimationFrame(draw)
        return
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      if (mode === 'deal') drawDealSpectrum(ctx, w, h, analytics, time)
      if (mode === 'industry') drawIndustryOrbit(ctx, w, h, analytics, time, industryExtras)
      if (mode === 'merchant') drawMerchantHalo(ctx, w, h, analytics, merchantName, avatarRef.current, time)

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [mode, analytics, merchantName, industryExtras])

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}

function drawDealSpectrum(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  a: HistoryOrderAnalytics,
  time: number,
) {
  const cx = w * 0.5
  const cy = h * 0.55
  const pulse = 0.85 + Math.sin(time * 0.002) * 0.15

  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI * 0.75 + (i / 4) * Math.PI * 1.5
    const len = 40 + (a.dealCycleDays / 30) * 55 * pulse
    const x2 = cx + Math.cos(angle) * len
    const y2 = cy + Math.sin(angle) * len * 0.55
    const grad = ctx.createLinearGradient(cx, cy, x2, y2)
    grad.addColorStop(0, 'rgba(96,165,250,0.85)')
    grad.addColorStop(1, 'rgba(59,130,246,0.05)')
    ctx.strokeStyle = grad
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  const cycleH = (a.dealCycleDays / 30) * h * 0.42
  const amountH = Math.min(h * 0.48, (a.dealAmount / 100000) * h * 0.5)
  drawGlowBar(ctx, w * 0.32, cy, 18, cycleH, '#38bdf8', time)
  drawGlowBar(ctx, w * 0.68, cy, 18, amountH, '#818cf8', time + 400)

  ctx.font = '300 11px system-ui,sans-serif'
  ctx.fillStyle = 'rgba(147,197,253,0.7)'
  ctx.textAlign = 'center'
  ctx.fillText(`${a.dealCycleDays} 天`, w * 0.32, cy + 16)
  ctx.fillText(formatDealAmount(a.dealAmount), w * 0.68, cy + 16)
}

function drawGlowBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  width: number,
  height: number,
  color: string,
  time: number,
) {
  const top = baseY - height
  const grad = ctx.createLinearGradient(x, top, x, baseY)
  grad.addColorStop(0, color)
  grad.addColorStop(1, 'rgba(59,130,246,0.08)')
  ctx.fillStyle = grad
  ctx.shadowBlur = 14
  ctx.shadowColor = color
  ctx.fillRect(x - width / 2, top, width, height)
  ctx.shadowBlur = 0
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.beginPath()
  ctx.arc(x, top + Math.sin(time * 0.003) * 2, 4, 0, Math.PI * 2)
  ctx.fill()
}

/** 等比裁切填满目标框，竖图靠上对齐，避免全身照被压扁 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (iw <= 0 || ih <= 0) return
  const scale = Math.max(dw / iw, dh / ih)
  const sw = dw / scale
  const sh = dh / scale
  const sx = (iw - sw) / 2
  const sy = ih > iw ? 0 : (ih - sh) / 2
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

function drawIndustryOrbit(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  a: HistoryOrderAnalytics,
  time: number,
  extras?: {
    accentColor: string
    successCount: number
    failCount: number
    avgDealAmount: number
    avgCycleDays: number
    opcCount: number
  },
) {
  const accent = extras?.accentColor ?? '#60a5fa'
  const cx = w * 0.5
  const cy = h * 0.5
  const rx = Math.min(w * 0.38, h * 0.42)
  const ry = rx * 0.62
  const rate = a.industrySuccessRate
  const pulse = 0.94 + Math.sin(time * 0.002) * 0.06

  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.55)
  bg.addColorStop(0, `${accent}14`)
  bg.addColorStop(0.55, 'rgba(8,12,24,0.35)')
  bg.addColorStop(1, 'rgba(4,6,12,0.75)')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  for (let i = 2; i <= 3; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.04 + i * 0.01})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx * (i / 3), ry * (i / 3), 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.setLineDash([5, 8])
  ctx.strokeStyle = `${accent}28`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = `${accent}99`
  ctx.lineWidth = 3
  ctx.shadowBlur = 10
  ctx.shadowColor = accent
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rate * pulse)
  ctx.stroke()
  ctx.shadowBlur = 0

  if (extras && extras.failCount > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2 + Math.PI * 2 * rate, -Math.PI / 2 + Math.PI * 2)
    ctx.stroke()
  }

  const dotCount = 18
  for (let i = 0; i < dotCount; i++) {
    const angle = (i / dotCount) * Math.PI * 2 + time * 0.0003
    const lane = 0.72
    const px = cx + Math.cos(angle) * rx * lane
    const py = cy + Math.sin(angle) * ry * lane
    const isSuccessDot = i / dotCount < rate
    ctx.fillStyle = isSuccessDot ? `${accent}99` : 'rgba(255,255,255,0.15)'
    ctx.beginPath()
    ctx.arc(px, py, isSuccessDot ? 2 : 1.2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.font = '200 32px system-ui,sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.96)'
  ctx.textAlign = 'center'
  ctx.fillText(`${Math.round(rate * 100)}%`, cx, cy + 2)
  ctx.font = '300 11px system-ui,sans-serif'
  ctx.fillStyle = `${accent}cc`
  ctx.fillText(a.demandIndustry, cx, cy + 26)
}

function drawMerchantHalo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  a: HistoryOrderAnalytics,
  merchantName: string,
  avatar: HTMLImageElement | null,
  time: number,
) {
  const cx = w * 0.5
  const cy = h * 0.48
  const successRate =
    a.merchantTotalDeals > 0
      ? (a.merchantTotalDeals - a.merchantFailedDeals) / a.merchantTotalDeals
      : 0.8

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + time * 0.0008
    const dist = 52 + Math.sin(time * 0.002 + i) * 6
    const px = cx + Math.cos(angle) * dist
    const py = cy + Math.sin(angle) * dist * 0.75
    const isSuccess = i / 8 < successRate
    ctx.fillStyle = isSuccess ? 'rgba(96,165,250,0.85)' : 'rgba(255,255,255,0.15)'
    ctx.shadowBlur = isSuccess ? 10 : 0
    ctx.shadowColor = '#60a5fa'
    ctx.beginPath()
    ctx.arc(px, py, isSuccess ? 3.5 : 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }

  const ringR = 36
  ctx.strokeStyle = 'rgba(96,165,250,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2)
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, ringR - 2, 0, Math.PI * 2)
  ctx.clip()
  if (avatar?.complete && avatar.naturalWidth > 0) {
    drawImageCover(ctx, avatar, cx - ringR, cy - ringR, ringR * 2, ringR * 2)
  } else {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, ringR)
    g.addColorStop(0, '#93c5fd')
    g.addColorStop(1, '#1e3a8a')
    ctx.fillStyle = g
    ctx.fillRect(cx - ringR, cy - ringR, ringR * 2, ringR * 2)
  }
  ctx.restore()

  ctx.font = '300 11px system-ui,sans-serif'
  ctx.fillStyle = 'rgba(191,219,254,0.85)'
  ctx.textAlign = 'center'
  ctx.fillText(merchantName, cx, cy + ringR + 18)
  ctx.fillStyle = 'rgba(251,191,36,0.9)'
  ctx.fillText(`${a.merchantRating} ★`, cx, cy + ringR + 32)
}
