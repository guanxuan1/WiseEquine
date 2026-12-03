import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { HORSES, geneName, genesOf, type GeneProfile, type HorseProfile } from '@/data/horseIndustry'

/**
 * 基因星图里从个体卡下沿展开的基因档案。
 * 与上面那张横版卡同宽，关掉后个体卡回到正中。
 * 位点编号、基因型和表达档位由在册标记稳定换算，只作演示，不另造病历。
 */

const GOLD = '#dcf09d'
const TEAL = '#6fceba'

type View = 'home' | 'detail' | 'info' | 'plan' | 'compare' | 'risk' | 'topology' | 'traits'

function hash(text: string) {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) {
    n ^= text.charCodeAt(i)
    n = Math.imul(n, 16777619)
  }
  return n >>> 0
}

function locusCode(gene: GeneProfile) {
  return `L-${(hash(gene.id) % 8000) + 1200}`
}

function geneSymbol(gene: GeneProfile) {
  const matched = gene.locus.match(/^([A-Z][A-Z0-9]+)-[A-Z]$/)
  return matched?.[1] ?? gene.locus
}

function genotype(gene: GeneProfile) {
  return (['A/A', 'A/G', 'A/T', 'C/G', 'C/T'] as const)[hash(gene.id) % 5]!
}

function traitOf(gene: GeneProfile) {
  const text = `${gene.name}${gene.effect}${gene.summary}`
  if (/毛色|色素|被毛/.test(text)) return '毛色'
  if (/速度|短途|爆发|快肌/.test(text)) return '速度'
  if (/耐力|有氧|代谢|乳酸|氧耗/.test(text)) return '耐力'
  if (/步态|走马|对侧/.test(text)) return '步态'
  if (/体高|体尺|骨骼|体型/.test(text)) return '体尺'
  if (/神经|气质|稳定/.test(text)) return '气质'
  return '性状'
}

function pathwayOf(gene: GeneProfile) {
  const text = `${gene.locus}${gene.name}${gene.effect}`
  if (/毛色|色素|ASIP|MC1R|TYR/.test(text)) return '色素通路'
  if (/MSTN|肌|速度|爆发/.test(text)) return '肌纤维'
  if (/DMRT3|步态|神经/.test(text)) return '神经调控'
  if (/LCORL|HMGA2|ZFAT|体尺|骨骼/.test(text)) return '体尺发育'
  if (/PDK4|代谢|耐力|乳酸|SLC16|氧耗/.test(text)) return '代谢通路'
  return '性状标记'
}

function evidenceOf(gene: GeneProfile) {
  if (/MSTN|DMRT3|LCORL|HMGA2|ZFAT|PDK4/.test(gene.locus)) return '高证据'
  if (/候选/.test(gene.summary + gene.effect)) return '候选'
  return '中证据'
}

function axisScore(gene: GeneProfile, horse: HorseProfile, name: string) {
  const text = `${gene.effect}${gene.summary}${horse.discipline}${gene.name}`
  const rules: Record<string, RegExp> = {
    速度: /速度|短途|爆发/,
    耐力: /耐力|有氧/,
    爆发: /爆发|快肌|冲刺/,
    体尺: /体尺|体高|骨骼/,
    步态: /步态|走马|对侧/,
    气质: /气质|神经|稳定/,
  }
  const hit = rules[name] ?? /性状/
  let value = 46 + (hash(gene.id + name) % 18)
  if (hit.test(text)) value += 22
  return Math.max(38, Math.min(94, value))
}

function MiniRadar({
  axes,
  className = '',
  delay = 0,
  counterClockwise = false,
  vivid = false,
  flow = false,
}: {
  axes: { name: string; value: number }[]
  className?: string
  delay?: number
  counterClockwise?: boolean
  vivid?: boolean
  flow?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const count = Math.max(axes.length, 3)
  const cx = 50
  const cy = 50
  const radius = 34
  const point = (index: number, scale: number) => {
    const step = (index * 2 * Math.PI) / count
    const angle = counterClockwise ? Math.PI / 2 + step : -Math.PI / 2 + step
    const x = cx + Math.cos(angle) * radius * scale
    const y = counterClockwise ? cy - Math.sin(angle) * radius * scale : cy + Math.sin(angle) * radius * scale
    return [x, y] as const
  }
  const ring = (scale: number) => axes.map((_, index) => point(index, scale).join(',')).join(' ')
  const shape = axes.map((item, index) => point(index, Math.max(0.2, item.value) / 100))
  const path = `M ${shape.map((spot) => spot.join(' ')).join(' L ')} Z`
  if (flow) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden>
        <defs>
          <radialGradient id={`${uid}-fill`} cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="rgba(126,246,234,0.42)" />
            <stop offset="100%" stopColor="rgba(14,86,96,0.08)" />
          </radialGradient>
          <filter id={`${uid}-glow`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[0.45, 0.72, 1].map((scale) => (
          <polygon key={scale} points={ring(scale)} fill="none" stroke="rgba(126,246,234,0.28)" strokeWidth="0.45" />
        ))}
        {axes.map((_, index) => {
          const [x, y] = point(index, 1)
          return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(180,236,220,0.28)" strokeWidth="0.35" />
        })}
        <polygon points={shape.map((spot) => spot.join(',')).join(' ')} fill={`url(#${uid}-fill)`} stroke="rgba(126,246,234,0.8)" strokeWidth="0.7" />
        <path
          d={path}
          fill="none"
          stroke="#fff6d0"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="12 78"
          filter={`url(#${uid}-glow)`}
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-90" dur="3.4s" repeatCount="indefinite" />
        </path>
        {axes.map((item, index) => {
          const [x, y] = point(index, Math.max(0.2, item.value) / 100)
          const [lx, ly] = point(index, 1.18)
          return (
            <g key={item.name}>
              <circle cx={x} cy={y} r="0.9" fill="#f4fff8" />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#d7fff4" fontSize="6.6">
                {item.name}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${uid}-fill`} cx="40%" cy="32%" r="75%">
          <stop offset="0%" stopColor="rgba(255,236,188,0.85)" />
          <stop offset="42%" stopColor="rgba(90,230,210,0.55)" />
          <stop offset="100%" stopColor="rgba(14,86,96,0.05)" />
        </radialGradient>
        <filter id={`${uid}-glow`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation={vivid ? 2.6 : 1.35} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <motion.circle
        cx={cx}
        cy={cy}
        r={vivid ? 16 : 32}
        fill={vivid ? 'rgba(126,246,234,0.22)' : 'rgba(46,190,176,0.06)'}
        stroke="rgba(126,246,234,0.28)"
        strokeWidth="0.45"
        filter={vivid ? `url(#${uid}-glow)` : undefined}
        animate={{ opacity: [0.35, 0.95, 0.35], r: vivid ? [12, 18, 12] : [28, 33, 28] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay }}
      />
      {[0.45, 0.72, 1].map((scale, index) => (
        <motion.polygon
          key={scale}
          points={ring(scale)}
          fill="none"
          stroke="rgba(126,246,234,0.5)"
          strokeWidth="0.6"
          animate={{ opacity: [0.25, 0.95, 0.25] }}
          transition={{ duration: 2.5 + index * 0.45, repeat: Infinity, ease: 'easeInOut', delay: delay + index * 0.16 }}
        />
      ))}
      <g>
        <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur={delay ? '18s' : '14s'} repeatCount="indefinite" />
        <polygon points={ring(1)} fill="none" stroke="#dcf09d" strokeWidth="0.7" strokeDasharray="2.4 3.2" />
      </g>
      {axes.map((_, index) => {
        const [x, y] = point(index, 1)
        return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(180,236,220,0.38)" strokeWidth="0.4" />
      })}
      <motion.polygon
        points={shape.map((spot) => spot.join(',')).join(' ')}
        fill="none"
        stroke="#c5caba"
        strokeWidth="2.4"
        filter={`url(#${uid}-glow)`}
        animate={{ opacity: [0.28, 0.85, 0.28] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay }}
      />
      <motion.polygon
        points={shape.map((spot) => spot.join(',')).join(' ')}
        fill={`url(#${uid}-fill)`}
        stroke="#f3e2b4"
        strokeWidth="1.15"
        filter={`url(#${uid}-glow)`}
        animate={{ opacity: [0.72, 1, 0.72] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay }}
      />
      <circle r="1.7" fill="#fff8dc" filter={`url(#${uid}-glow)`}>
        <animateMotion dur={delay ? '5.4s' : '4.2s'} repeatCount="indefinite" path={path} />
      </circle>
      {axes.map((item, index) => {
        const [x, y] = point(index, Math.max(0.2, item.value) / 100)
        const [lx, ly] = point(index, 1.18)
        return (
          <g key={item.name}>
            <motion.circle
              cx={x}
              cy={y}
              r={1.25}
              fill="#fff6d4"
              stroke="#dcf09d"
              strokeWidth="0.35"
              filter={`url(#${uid}-glow)`}
              animate={{ r: [0.9, 2.1, 0.9], opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut', delay: delay + index * 0.2 }}
            />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#d7fff4" fontSize="6.6">
              {item.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function FlowBar({ width, delay = 0, height = 'h-2', background, glow, sheen }: { width: string; delay?: number; height?: string; background: string; glow: string; sheen: string }) {
  return (
    <span className={`relative mt-1 block overflow-hidden rounded-full bg-white/10 ${height}`}>
      <motion.span
        className="relative block h-full overflow-hidden rounded-full"
        initial={{ width: 0 }}
        animate={{ width }}
        transition={{ duration: 0.8, delay }}
        style={{ background, boxShadow: glow }}
      >
        <motion.span
          className="pointer-events-none absolute inset-y-0 left-0 w-2/5"
          style={{ background: `linear-gradient(90deg, transparent, ${sheen}, transparent)` }}
          animate={{ x: ['-140%', '290%'] }}
          transition={{ duration: 1.45, repeat: Infinity, ease: 'linear', delay: delay + 0.25, repeatDelay: 0.55 }}
        />
      </motion.span>
    </span>
  )
}

function downloadText(filename: string, lines: string[]) {
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function riskOf(gene: GeneProfile, horse: HorseProfile) {
  const count = genesOf(horse).length
  const level = /毛色|色素/.test(gene.effect) ? '低' : count >= 6 ? '中' : '低'
  const advice = level === '低' ? '优先组合位点互补' : '控制同一标记叠得过密'
  return { level, advice }
}

function expressionLevel(gene: GeneProfile, index: number) {
  const band = (hash(gene.id) + index) % 3
  if (band === 0) return { label: '高表达', width: '86%' }
  if (band === 1) return { label: '中表达', width: '62%' }
  return { label: '低表达', width: '40%' }
}

function plansFor(horse: HorseProfile, gene: GeneProfile) {
  return HORSES.filter((item) => item.sex !== horse.sex)
    .map((item) => {
      const shared = item.geneIds.filter((id) => horse.geneIds.includes(id))
      const match = Math.min(96, 54 + shared.length * 7 + (item.geneIds.includes(gene.id) ? 8 : 0))
      const risk = shared.length >= 4 ? '中' : '低'
      return {
        id: item.id,
        title: item.name,
        breed: item.breed,
        loci: (shared.length ? shared : [gene.id]).slice(0, 3).map((id) => geneName(id)),
        match,
        value: Math.max(60, match - 5),
        risk,
      }
    })
    .sort((a, b) => b.match - a.match || a.title.localeCompare(b.title, 'zh'))
    .slice(0, 3)
    .map((item, index) => ({ ...item, label: `组合${'ABC'[index]}` }))
}

function DnaHelix({ turns = 3 }: { turns?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    let alive = true
    let width = 0
    let height = 0
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextW = canvas.clientWidth
      const nextH = canvas.clientHeight
      if (nextW < 2 || nextH < 2) return
      if (nextW === width && nextH === height && canvas.width > 0) return
      width = nextW
      height = nextH
      canvas.width = Math.floor(nextW * dpr)
      canvas.height = Math.floor(nextH * dpr)
    }
    const draw = (time: number) => {
      if (!alive) return
      fit()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = width
      const h = height
      if (w > 2 && h > 2) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)
        const phase = time * 0.0017
        const cx = w * 0.5
        const amp = Math.min(Math.max(15, w * 0.36), h * 0.13)
        const top = h * 0.04
        const span = h * 0.92
        const steps = 90
        const bloom = ctx.createRadialGradient(cx, h * 0.48, amp * 0.15, cx, h * 0.48, amp * 1.85)
        bloom.addColorStop(0, 'rgba(170,255,245,0.28)')
        bloom.addColorStop(0.42, 'rgba(46,190,176,0.1)')
        bloom.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = bloom
        ctx.fillRect(0, 0, w, h)
        const pts = Array.from({ length: steps + 1 }, (_, index) => {
          const t = index / steps
          const y = top + t * span + Math.sin(time * 0.0011) * 3
          const ang = t * Math.PI * 2 * turns + phase
          return {
            y,
            ax: cx + Math.sin(ang) * amp,
            bx: cx + Math.sin(ang + Math.PI) * amp,
            az: Math.cos(ang),
            bz: Math.cos(ang + Math.PI),
          }
        })
        ctx.lineCap = 'round'
        for (let index = 3; index < pts.length; index += 5) {
          const point = pts[index]!
          const open = Math.abs(point.ax - point.bx) / (amp * 2)
          ctx.beginPath()
          ctx.moveTo(point.ax, point.y)
          ctx.lineTo(point.bx, point.y)
          ctx.strokeStyle = open > 0.62 ? 'rgba(246,228,176,0.95)' : 'rgba(190,255,246,0.7)'
          ctx.globalAlpha = 0.12 + open * 0.82
          ctx.lineWidth = 1 + open * 1.15
          ctx.shadowBlur = 6
          ctx.shadowColor = open > 0.62 ? '#dcf09d' : '#c5caba'
          ctx.stroke()
        }
        const segments: { z: number; x1: number; y1: number; x2: number; y2: number }[] = []
        for (let index = 1; index < pts.length; index++) {
          const prev = pts[index - 1]!
          const next = pts[index]!
          segments.push({ z: (prev.az + next.az) / 2, x1: prev.ax, y1: prev.y, x2: next.ax, y2: next.y })
          segments.push({ z: (prev.bz + next.bz) / 2, x1: prev.bx, y1: prev.y, x2: next.bx, y2: next.y })
        }
        segments.sort((a, b) => a.z - b.z)
        for (const seg of segments) {
          const front = (seg.z + 1) / 2
          ctx.beginPath()
          ctx.moveTo(seg.x1, seg.y1)
          ctx.lineTo(seg.x2, seg.y2)
          ctx.lineWidth = 1.2 + front * 2
          ctx.globalAlpha = 0.22 + front * 0.78
          ctx.strokeStyle = front > 0.66 ? '#f7fffd' : front > 0.38 ? '#c5caba' : '#0f6f68'
          ctx.shadowBlur = 5 + front * 8
          ctx.shadowColor = '#c5caba'
          ctx.stroke()
        }
        for (let index = 6; index < pts.length; index += 10) {
          const point = pts[index]!
          const bead = (x: number, z: number) => {
            if (z < 0.2) return
            ctx.beginPath()
            ctx.arc(x, point.y, 1.2 + ((z + 1) / 2) * 1.8, 0, Math.PI * 2)
            ctx.fillStyle = '#f4fff8'
            ctx.globalAlpha = 0.4 + z * 0.45
            ctx.shadowBlur = 14
            ctx.shadowColor = '#d8fff8'
            ctx.fill()
          }
          bead(point.ax, point.az)
          bead(point.bx, point.bz)
        }
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
      }
      frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(canvas)
    frame = requestAnimationFrame(draw)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [turns])
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full"
      style={{ maskImage: 'linear-gradient(transparent, #000 6%, #000 94%, transparent)' }}
      aria-hidden
    />
  )
}

const plateStyle = {
  background: 'linear-gradient(180deg, rgba(10,40,48,0.86), rgba(5,18,24,0.92))',
  boxShadow: '0 0 0 1px rgba(120,236,220,0.62), 0 0 14px rgba(50,200,190,0.22), inset 0 1px 0 rgba(190,255,246,0.18)',
}

function Card({ title, children, className = '', delay = 0, dense = false, fill = false, onClick }: { title: string; children: ReactNode; className?: string; delay?: number; dense?: boolean; fill?: boolean; onClick?: () => void }) {
  const Tag = onClick ? motion.button : motion.section
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{
        opacity: 1,
        y: [0, -4, 0],
        boxShadow: [
          '0 0 0 1px rgba(120,236,220,0.4), 0 8px 16px rgba(0,0,0,0.28), 0 0 8px rgba(60,210,200,0.12)',
          '0 0 0 1px rgba(190,255,246,0.95), 0 16px 28px rgba(0,0,0,0.32), 0 0 22px rgba(90,240,220,0.48)',
          '0 0 0 1px rgba(120,236,220,0.4), 0 8px 16px rgba(0,0,0,0.28), 0 0 8px rgba(60,210,200,0.12)',
        ],
      }}
      transition={{
        opacity: { duration: 0.45, delay },
        y: { duration: 3.6 + delay * 3, repeat: Infinity, ease: 'easeInOut', delay },
        boxShadow: { duration: 2.8 + delay, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      className={`relative block min-w-0 w-full overflow-hidden rounded-xl text-left ${dense ? 'px-1.5 py-1.5' : 'rounded-2xl px-2.5 py-2'} ${fill ? 'flex min-h-0 flex-col' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{ background: plateStyle.background }}
    >
      <motion.span
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        animate={{ x: ['-60%', '220%'] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'linear', delay: delay + 0.4 }}
      />
      <h4 className={`relative flex items-center gap-1 text-[#e7fffb] ${dense ? 'text-[10px]' : 'text-[12px]'}`}>
        <motion.span
          className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#c5caba]"
          style={{ boxShadow: '0 0 6px #c5caba' }}
          animate={{ opacity: [0.45, 1, 0.45], scale: [0.85, 1.2, 0.85] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        {title}
      </h4>
      <div className={fill ? 'relative mt-0.5 flex min-h-0 flex-1 flex-col' : dense ? 'relative mt-0.5' : 'relative mt-2'}>{children}</div>
    </Tag>
  )
}

function Frame({ children, className = '', active = false }: { children: ReactNode; className?: string; active?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: [0, -3, 0],
        boxShadow: active
          ? '0 0 0 1px rgba(228,194,122,0.92), 0 10px 22px rgba(0,0,0,0.32), 0 0 18px rgba(228,194,122,0.34)'
          : [
              '0 0 0 1px rgba(120,236,220,0.42), 0 8px 18px rgba(0,0,0,0.28), 0 0 12px rgba(60,210,200,0.14)',
              '0 0 0 1px rgba(190,255,246,0.88), 0 12px 24px rgba(0,0,0,0.32), 0 0 20px rgba(90,240,220,0.32)',
              '0 0 0 1px rgba(120,236,220,0.42), 0 8px 18px rgba(0,0,0,0.28), 0 0 12px rgba(60,210,200,0.14)',
            ],
      }}
      transition={{
        opacity: { duration: 0.4 },
        y: { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
        boxShadow: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`rounded-2xl px-2.5 py-2.5 ${className}`}
      style={{ background: plateStyle.background }}
    >
      {children}
    </motion.div>
  )
}

function GlowButton({
  children,
  className = '',
  disabled,
  onClick,
}: {
  children: ReactNode
  className?: string
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.04 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`rounded-full border border-[#c5caba]/75 px-3 py-1 text-[12px] tracking-wide text-[#e9fffb] disabled:opacity-40 ${className}`}
      style={{
        background: 'linear-gradient(180deg, rgba(16,60,64,0.15), rgba(6,22,28,0.72))',
        boxShadow: '0 0 14px rgba(90,230,214,0.32), inset 0 0 10px rgba(90,230,214,0.12)',
      }}
    >
      {children}
    </motion.button>
  )
}

const HOME_TOPO_SPOTS = [
  { x: 50, y: 16 },
  { x: 18, y: 46 },
  { x: 82, y: 46 },
  { x: 50, y: 78 },
] as const

const HOME_TOPO_TONES = [
  { from: '#f0d48a', to: '#8a6428', ink: '#1a1408', glow: 'rgba(240,212,138,0.8)' },
  { from: '#3ec8c0', to: '#0e5c62', ink: '#f4fffc', glow: 'rgba(126,246,234,0.7)' },
  { from: '#1f8a80', to: '#0c3e3c', ink: '#f4fffc', glow: 'rgba(80,210,190,0.65)' },
  { from: '#2a6288', to: '#10283a', ink: '#f4fffc', glow: 'rgba(90,160,210,0.6)' },
] as const

function HomeTopoNet({ genes, activeId }: { genes: GeneProfile[]; activeId: string }) {
  return (
    <div className="relative min-h-0 flex-1">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
        {HOME_TOPO_SPOTS.map((spot, index) =>
          genes[index] ? (
            <motion.line
              key={genes[index].id}
              x1="50"
              y1="48"
              x2={spot.x}
              y2={spot.y}
              stroke="#c5caba"
              strokeWidth="0.6"
              strokeDasharray="1.6 1.2"
              animate={{ strokeDashoffset: [0, -8] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear', delay: index * 0.12 }}
            />
          ) : null,
        )}
      </svg>
      <span
        className="pointer-events-none absolute top-[48%] left-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        style={{ filter: 'drop-shadow(0 0 6px rgba(126,246,234,0.8))' }}
      >
        <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="home-topo-core" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1aa8ae" />
              <stop offset="100%" stopColor="#0b3d46" />
            </linearGradient>
          </defs>
          <path d={TABLER_HEX} fill="url(#home-topo-core)" />
        </svg>
        <svg viewBox="0 0 24 24" className="relative h-4 w-4" aria-hidden>
          <g fill="none" stroke="#f7fffd" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3v1c-.01 3.352 -1.68 6.023 -5.008 8.014c-3.328 1.99 3.336 -2 .008 -.014c-3.328 1.99 -5 4.662 -5.008 8.014v1" />
            <path d="M17 21.014v-1c-.01 -3.352 -1.68 -6.023 -5.008 -8.014c-3.328 -1.99 3.336 2 .008 .014c-3.328 -1.991 -5 -4.662 -5.008 -8.014v-1" />
          </g>
          <g fill="none" stroke="#dcf09d" strokeWidth="1.6" strokeLinecap="round">
            <path d="M7 4h10M8 8h8M8 16h8M7 20h10" />
          </g>
        </svg>
      </span>
      {genes.map((item, index) => {
        const spot = HOME_TOPO_SPOTS[index]
        const tone = HOME_TOPO_TONES[index]
        if (!spot || !tone) return null
        const active = item.id === activeId
        return (
          <span key={item.id} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
            <motion.span
              className="relative flex h-9 w-9 items-center justify-center"
              style={{ filter: `drop-shadow(0 0 ${active ? 6 : 3}px ${tone.glow})` }}
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 2.8 + index * 0.25, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  <linearGradient id={`home-topo-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tone.from} />
                    <stop offset="100%" stopColor={tone.to} />
                  </linearGradient>
                </defs>
                <path d={TABLER_HEX} fill={`url(#home-topo-${index})`} />
                {active ? <path d={TABLER_HEX} fill="none" stroke="#fff6d8" strokeWidth="0.8" /> : null}
              </svg>
              <span className="relative max-w-[32px] text-center text-[6.5px] leading-none tracking-tight" style={{ color: tone.ink }}>
                {geneSymbol(item)}
              </span>
            </motion.span>
          </span>
        )
      })}
    </div>
  )
}

function GeneHome({
  gene,
  horse,
  onDetail,
  onInfo,
  onPlan,
  onExpress,
  onRisk,
  onTopology,
  onTraits,
}: {
  gene: GeneProfile
  horse: HorseProfile
  onDetail: () => void
  onInfo: () => void
  onPlan: () => void
  onExpress: () => void
  onRisk: () => void
  onTopology: () => void
  onTraits: () => void
}) {
  const genes = genesOf(horse)
  const shown = [gene, ...genes.filter((item) => item.id !== gene.id)].slice(0, 4)
  const express = genes.slice(0, 4)
  const { level: risk, advice } = riskOf(gene, horse)
  const axes = ['速度', '耐力', '爆发', '体尺', '步态'].map((name) => ({
    name,
    value: axisScore(gene, horse, name),
  }))
  const hold = 88 + (hash(gene.id) % 11)
  const pass = 86 + (hash(gene.id + 'pass') % 12)

  const locusRows = [
    ['位点编号', locusCode(gene)],
    ['基因型', genotype(gene)],
    ['功能注释', traitOf(gene)],
  ]

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 py-1">
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
        <Card title="基因位点" delay={0.05} dense fill className="h-full" onClick={onDetail}>
          <ul className="flex flex-col gap-2 text-[12px] leading-snug text-[#d7fff4]">
            {locusRows.map(([label, value]) => (
              <li key={label}>
                <span className="mr-1 inline-block h-1 w-1 rounded-full bg-[#c5caba]" />
                {label}：{value}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="遗传性状" delay={0.1} dense fill className="h-full" onClick={onTraits}>
          <div className="relative min-h-0 flex-1">
            <MiniRadar axes={axes} counterClockwise flow className="h-full w-full" />
          </div>
          <div className="mt-1 border-t border-[#c5caba]/25 pt-1">
            <p className="text-[11px] leading-snug text-[#d7fff4]">稳定性：{hold}%</p>
            <p className="text-[11px] leading-snug text-[#d7fff4]">连续传递：{pass}%</p>
          </div>
        </Card>
        <Card title="基因脉络" delay={0.14} dense fill className="h-full" onClick={onTopology}>
          <HomeTopoNet genes={shown} activeId={gene.id} />
          <p className="text-center text-[11px] text-[#b7ddd4]">位点脉络</p>
        </Card>
        <Card title="表达谱" delay={0.18} dense fill className="h-full" onClick={onExpress}>
          <ul className="flex min-h-0 flex-1 flex-col justify-between py-0.5">
            {express.map((item, index) => {
              const level = expressionLevel(item, index)
              return (
                <li key={item.id} className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-1 text-[11px] text-[#d7fff4]">
                  <span className="truncate">{level.label}</span>
                  <span className="relative block h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.span
                      className="relative block h-full overflow-hidden rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: level.width }}
                      transition={{ duration: 0.8, delay: 0.15 + index * 0.08 }}
                      style={{ background: 'linear-gradient(90deg, #1f8f62, #3ddea0 58%, #dcf09d)' }}
                    />
                  </span>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>
      <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <Card title="选配风险" delay={0.22} dense className="h-full" onClick={onRisk}>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[12px] text-[#d7fff4]">
            <li className="flex gap-1">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#c5caba]" />
              风险等级：{risk}
            </li>
            <li className="flex gap-1">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#c5caba]" />
              建议对策：{advice}
            </li>
          </ul>
        </Card>
        <div className="flex gap-3">
          <GlowButton onClick={onInfo}>基因详情</GlowButton>
          <GlowButton onClick={onPlan}>选配计划</GlowButton>
        </div>
      </div>
    </div>
  )
}

const INFO_STEPS = [
  { label: '信号通路', mark: '⌁' },
  { label: '转录调控', mark: '▤' },
  { label: '代谢通路', mark: '✦' },
  { label: '神经通路', mark: 'Ψ' },
]

function GeneInfo({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const facts: Array<[string, string]> = [
    ['位点编号', locusCode(gene)],
    ['基因名称', gene.name],
    ['关联性状', traitOf(gene)],
    ['证据等级', evidenceOf(gene)],
    ['基因型', genotype(gene)],
    ['功能等级', pathwayOf(gene)],
  ]
  const exportReport = () => {
    downloadText(`${horse.name}-${gene.name}-基因详情.txt`, [
      `${horse.name} · ${gene.name} 基因详情`,
      ...facts.map(([label, value]) => `${label}：${value}`),
      INFO_STEPS.map((item) => item.label).join(' → '),
      gene.effect,
    ])
  }
  return (
    <div className="space-y-2.5">
      <div className="relative mx-auto h-52 w-28">
        <div className="pointer-events-none absolute -inset-x-6 inset-y-2 rounded-full bg-[#c5caba]/20 blur-2xl" />
        <DnaHelix />
      </div>
      <Frame>
        <h4 className="flex items-center gap-1.5 text-[12px] text-[#e7fffb]">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#c5caba]/50 text-[9px] text-[#c5caba]">◈</span>
          功能通路
        </h4>
        <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10px] text-[#d7fff4]">
          {facts.map(([label, value]) => (
            <li key={label} className="flex gap-1">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#c5caba]" />
              <span>{label}：{value}</span>
            </li>
          ))}
        </ul>
      </Frame>
      <Frame>
        <h4 className="flex items-center gap-1.5 text-[12px] text-[#e7fffb]">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#c5caba]/50 text-[9px] text-[#c5caba]">◈</span>
          功能通路
        </h4>
        <ol className="mt-3 flex items-start justify-between">
          {INFO_STEPS.map((step, index) => (
            <li key={step.label} className="relative flex min-w-0 flex-1 flex-col items-center">
              {index < INFO_STEPS.length - 1 && (
                <span className="absolute top-4 left-1/2 h-px w-full bg-[#c5caba]/45" />
              )}
              <span
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#c5caba]/70 bg-[#0c2428] text-[12px] text-[#d9fff8]"
                style={{ boxShadow: '0 0 12px rgba(126,246,234,0.35)' }}
              >
                {step.mark}
              </span>
              <span className="mt-1.5 text-center text-[9px] text-[#d7fff4]">{step.label}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex justify-center">
          <GlowButton onClick={exportReport}>导出基因报告</GlowButton>
        </div>
      </Frame>
    </div>
  )
}

function GeneDetail({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const rows = genesOf(horse)
  const [picked, setPicked] = useState(gene.id)
  const current = rows.find((item) => item.id === picked) ?? gene
  const exportReport = () => {
    downloadText(`${horse.name}-基因位点报告.txt`, [
      `${horse.name} 基因位点明细`,
      '位点编号\t基因名称\t基因型\t性状影响\t功能通路\t证据等级',
      ...rows.map((item) => [locusCode(item), item.name, genotype(item), traitOf(item), pathwayOf(item), evidenceOf(item)].join('\t')),
    ])
  }
  return (
    <Frame className="flex h-full min-h-0 flex-col">
      <h4 className="shrink-0 text-center text-[13px] tracking-wide text-[#e7fffb]">基因位点明细</h4>
      <ul className="scrollbar-sidebar mt-1.5 min-h-0 shrink space-y-1 overflow-y-auto pr-0.5">
        {rows.map((item) => {
          const on = item.id === picked
          const evidence = evidenceOf(item)
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setPicked(item.id)}
                className="w-full rounded-lg px-1.5 py-1.5 text-left"
                style={{ background: on ? 'rgba(126,246,234,0.16)' : 'transparent', boxShadow: on ? 'inset 0 0 0 1px rgba(126,246,234,0.45)' : undefined }}
              >
                <span className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-[#8fd9cf]">{locusCode(item)}</span>
                  <span className="truncate text-[#f4fff8]">{item.name}</span>
                  <span className="text-white/70">{genotype(item)}</span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-1 text-[10px] text-white/55">
                  <span className="truncate">{traitOf(item)} · {pathwayOf(item)}</span>
                  <span className={evidence === '高证据' ? 'text-[#dcf09d]' : 'text-[#9adfd4]'}>{evidence}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-1.5 shrink-0 rounded-xl border border-[#c5caba]/45 px-2.5 py-2">
        <h4 className="text-center text-[12px] text-[#e7fffb]">位点详情</h4>
        <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[#d7fff4]">
          <li>位点：{locusCode(current)}</li>
          <li>基因：{current.name}</li>
          <li>基因型：{genotype(current)}</li>
          <li>功能描述：{current.effect}</li>
          <li>关联性状：{traitOf(current)}</li>
        </ul>
      </div>
      <div className="mt-2 flex shrink-0 justify-center">
        <GlowButton onClick={exportReport}>导出位点报告</GlowButton>
      </div>
    </Frame>
  )
}

function MatePlan({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const cards = useMemo(() => plansFor(horse, gene), [horse, gene])
  const [picked, setPicked] = useState<string[]>([])
  const [confirmed, setConfirmed] = useState(false)
  const chosen = cards.filter((item) => picked.includes(item.id))
  const toggle = (id: string) => {
    setConfirmed(false)
    setPicked((curr) => (curr.includes(id) ? curr.filter((item) => item !== id) : [...curr, id]))
  }
  return (
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(96px,0.85fr)] items-start gap-1.5">
      <div className="space-y-1.5">
        {cards.map((item) => {
          const on = picked.includes(item.id)
          return (
            <Frame key={item.id} active={on}>
              <h4 className="text-[14px] font-light tracking-wide text-[#f7fffc]">{item.label}</h4>
              <p className="mt-0.5 text-[9px] text-white/45">{item.title} · {item.breed}</p>
              <p className="mt-1.5 text-[10px] leading-snug text-[#d7fff4]">关键位点：{item.loci.join('、')}</p>
              <p className="mt-1 text-[10px] text-[#d7fff4]">性状匹配：{item.match}%</p>
              <p className="text-[10px] text-[#d7fff4]">育种价值：{item.value}%　风险：{item.risk}</p>
              <GlowButton className="mt-2 w-full" onClick={() => toggle(item.id)}>
                {on ? '已加入' : '加入计划'}
              </GlowButton>
            </Frame>
          )
        })}
      </div>
      <Frame>
        <h4 className="text-[12px] text-[#e7fffb]">当前选配计划</h4>
        <div className="mt-2 space-y-2">
          {chosen.length === 0 && <p className="text-[10px] text-white/40">还没有加入组合。</p>}
          {chosen.map((item) => (
            <div key={item.id} className="border-l-2 border-[#c5caba] pl-1.5 text-[10px] text-[#f4fff8]">
              <p>{item.label}</p>
              <p className="text-[#9adfd4]">性状匹配 {item.match}%</p>
              <p className="text-white/70">育种价值 {item.value}%</p>
            </div>
          ))}
        </div>
        <GlowButton className="mt-3 w-full" disabled={chosen.length === 0} onClick={() => setConfirmed(true)}>
          {confirmed ? '计划已确认' : '确认计划'}
        </GlowButton>
      </Frame>
    </div>
  )
}

function CompareScreen({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const rows = genesOf(horse).slice(0, 4)
  const upper = [
    { name: '速度', value: axisScore(gene, horse, '速度') },
    { name: '耐力', value: axisScore(gene, horse, '耐力') },
    { name: '爆发', value: axisScore(gene, horse, '爆发') },
  ]
  const lower = [
    { name: '耐力', value: axisScore(gene, horse, '耐力') },
    { name: '爆发', value: axisScore(gene, horse, '爆发') },
    { name: '抗病', value: 42 + (hash(gene.id + 'guard') % 40) },
    { name: '骨骼', value: axisScore(gene, horse, '体尺') },
  ]
  const best = useMemo(() => plansFor(horse, gene)[0], [horse, gene])
  const bands = ['显性风险', '隐性风险', '连锁风险', '表达风险'].map((name) => {
    const n = hash(gene.id + name) % 100
    return { name, level: n < 55 ? '低' : '中', width: `${34 + (n % 48)}%` }
  })
  const exportReport = () => {
    downloadText(`${horse.name}-数据对比.txt`, [
      `${horse.name} 数据对比`,
      `对照：${best ? best.label : '暂无'}`,
      ...rows.map((item, index) => `${item.name}\t${expressionLevel(item, index).label}`),
      ...upper.map((item) => `${item.name}\t${item.value}`),
      ...lower.map((item) => `${item.name}\t${item.value}`),
      best ? `${best.label}在性状匹配与位点互补上更均衡，建议作为优先对照。匹配 ${best.match}%。` : '位点较少，建议先补表达档位再对照。',
    ])
  }
  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <Frame className="flex h-[53.333%] min-h-0 shrink-0 flex-col">
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.82fr)_minmax(0,1.36fr)_minmax(0,0.82fr)] gap-1">
          <div className="flex min-h-0 min-w-0 flex-col">
            <h4 className="text-center text-[11px] text-[#e7fffb]">位点谱对比</h4>
            <ul className="mt-2 flex min-h-0 flex-1 flex-col justify-between">
              {rows.map((item, index) => {
                const level = expressionLevel(item, index)
                const alt = `${Math.max(28, Number.parseInt(level.width, 10) - 18)}%`
                return (
                  <li key={item.id}>
                    <p className="truncate text-[9px] text-[#d7fff4]">{item.name}</p>
                    <FlowBar
                      width={level.width}
                      delay={index * 0.08}
                      background="linear-gradient(90deg,#147a86,#3ddea0 70%,#dcf09d)"
                      glow="0 0 8px rgba(126,246,234,0.45)"
                      sheen="rgba(226,255,248,0.92)"
                    />
                    <FlowBar
                      width={alt}
                      delay={0.12 + index * 0.08}
                      height="h-1.5"
                      background="linear-gradient(90deg,#1f8f8a,#c5caba)"
                      glow="0 0 6px rgba(126,246,234,0.35)"
                      sheen="rgba(214,255,250,0.9)"
                    />
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="flex min-h-0 min-w-0 flex-col border-x border-[#c5caba]/15 px-0.5">
            <h4 className="text-center text-[11px] text-[#e7fffb]">性状谱对比</h4>
            <MiniRadar axes={upper} delay={0} className="mx-auto block h-full min-h-[104px] w-full min-w-0 flex-1" />
            <MiniRadar axes={lower} delay={0.7} className="mx-auto block h-full min-h-[112px] w-full min-w-0 flex-1" />
            <p className="pb-0.5 text-center text-[9px] text-[#b7ddd4]">遗传稳定性</p>
          </div>
          <div className="flex min-h-0 min-w-0 flex-col">
            <h4 className="text-center text-[11px] text-[#e7fffb]">风险谱对比</h4>
            <ul className="mt-2 flex min-h-0 flex-1 flex-col justify-between">
              {bands.map((item, index) => (
                <li key={item.name}>
                  <p className="text-[9px] leading-tight text-[#d7fff4]">{item.name}：{item.level}</p>
                  <FlowBar
                    width={item.width}
                    delay={0.1 + index * 0.06}
                    background={item.level === '中' ? 'linear-gradient(90deg,#3d6f8a,#dcf09d)' : 'linear-gradient(90deg,#1f8f8a,#c5caba)'}
                    glow={item.level === '中' ? '0 0 8px rgba(228,194,122,0.4)' : '0 0 8px rgba(126,246,234,0.4)'}
                    sheen={item.level === '中' ? 'rgba(255,236,188,0.92)' : 'rgba(214,255,250,0.9)'}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Frame>
      <Frame className="shrink-0">
        <h4 className="text-[13px] text-[#e7fffb]">对比结论</h4>
        <p className="mt-2 text-[11px] leading-relaxed text-[#d7fff4]">
          {best ? `${best.label}在性状匹配与遗传互补上更均衡，建议作为优先选配对象。` : '当前可对照的组合不多，建议先补齐表达档位。'}
        </p>
        <div className="mt-3 flex justify-center">
          <GlowButton onClick={exportReport}>导出对比报告</GlowButton>
        </div>
      </Frame>
    </div>
  )
}

function RiskScreen({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const cards = useMemo(() => plansFor(horse, gene), [horse, gene])
  const best = cards[0]
  const { level, advice } = riskOf(gene, horse)
  const [pickedId, setPickedId] = useState(best?.id ?? '')
  const [made, setMade] = useState(false)
  const chosen = cards.find((item) => item.id === pickedId) ?? best
  const cols = ['显性', '隐性', '连锁', '表达']
  const hot = level === '低' ? 0.22 : 0.46
  const ring = 2 * Math.PI * 34
  return (
    <div className="space-y-3">
      <Frame>
        <div className="mb-3 flex justify-center gap-3 text-[10px] text-[#d7fff4]">
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#1c7c86]" />低</span>
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#3d7eab]" />中低</span>
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#c6a15a]" />中高</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-2">
        <div>
        <div className="grid grid-cols-[22px_repeat(4,minmax(0,1fr))] gap-1 text-center text-[8px] text-white/55">
          <span />
          {cols.map((col) => <span key={col}>{col}</span>)}
        </div>
        <div className="mt-2 space-y-2.5">
          {cards.map((item, row) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPickedId(item.id)
                setMade(false)
              }}
              className={`grid w-full grid-cols-[22px_repeat(4,minmax(0,1fr))] items-center gap-1 rounded-md ${item.id === chosen?.id ? 'ring-1 ring-[#c5caba]/70' : ''}`}
            >
              <span className="text-[9px] text-[#d7fff4]">{item.label.replace('组合', '')}</span>
              {cols.map((col, index) => {
                const n = hash(`${item.id}:${col}:${row}`) % 100
                const tone = n < 34
                  ? { deep: '#0c3c44', mid: '#1a7f88', glow: 'rgba(96,232,214,0.72)', sheen: 'rgba(190,255,246,0.8)' }
                  : n < 67
                    ? { deep: '#143858', mid: '#327eae', glow: 'rgba(130,196,245,0.68)', sheen: 'rgba(214,238,255,0.75)' }
                    : { deep: '#6a4e1e', mid: '#c6a15a', glow: 'rgba(236,198,112,0.75)', sheen: 'rgba(255,236,188,0.82)' }
                const pace = 1.7 + (n % 9) * 0.34
                return (
                  <motion.span
                    key={col}
                    className="relative block aspect-[1/2] w-full overflow-hidden rounded-md"
                    style={{ background: `linear-gradient(180deg, ${tone.mid} 0%, ${tone.deep} 100%)` }}
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      boxShadow: [
                        `0 0 5px ${tone.glow}, inset 0 0 8px rgba(255,255,255,0.05)`,
                        `0 0 14px ${tone.glow}, inset 0 10px 14px rgba(255,255,255,0.18)`,
                        `0 0 5px ${tone.glow}, inset 0 0 8px rgba(255,255,255,0.05)`,
                      ],
                    }}
                    transition={{
                      opacity: { duration: 0.35, delay: 0 },
                      boxShadow: { duration: pace, repeat: Infinity, ease: 'easeInOut', delay: 0 },
                    }}
                  >
                    <motion.span
                      className="absolute inset-0"
                      style={{ background: `radial-gradient(circle at 50% 16%, ${tone.sheen}, transparent 64%)` }}
                      animate={{ opacity: [0.15, 0.95, 0.15] }}
                      transition={{ duration: pace * 0.86, repeat: Infinity, ease: 'easeInOut', delay: 0 }}
                    />
                    <motion.span
                      className="absolute top-0 left-0 h-2/5 w-full"
                      style={{ background: `linear-gradient(180deg, transparent, ${tone.sheen}, transparent)` }}
                      initial={{ y: '-140%' }}
                      animate={{ y: ['-140%', '280%'] }}
                      transition={{ duration: pace * 1.15, repeat: Infinity, ease: 'easeInOut', delay: 0, repeatDelay: 0.45 }}
                    />
                  </motion.span>
                )
              })}
            </button>
          ))}
        </div>
        </div>
        <div className="flex flex-col items-center gap-2.5">
          <svg viewBox="0 0 100 100" className="h-[108px] w-[108px] shrink-0" aria-hidden>
            <defs>
              <linearGradient id="riskArc" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c5caba" />
                <stop offset="0.72" stopColor="#2f9e96" />
                <stop offset="1" stopColor="#dcf09d" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(126,246,234,0.16)" strokeWidth="8" />
            <motion.circle
              cx="50"
              cy="50"
              r="34"
              fill="none"
              stroke="url(#riskArc)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${ring * (1 - hot)} ${ring * hot}`}
              transform="rotate(-90 50 50)"
              initial={{ opacity: 0.2 }}
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text x="50" y="46" textAnchor="middle" fill="#c9fff6" fontSize="8">风险等级</text>
            <text x="50" y="62" textAnchor="middle" fill="#f7fffc" fontSize="14">{level}</text>
          </svg>
          <ul className="space-y-1.5 text-[10px] text-[#d7fff4]">
            <li className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#c5caba]" />遗传互补：{best?.match ?? 80}%</li>
            <li className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#dcf09d]" />风险概率：{level === '低' ? 6 + (hash(gene.id) % 10) : 18 + (hash(gene.id) % 12)}%</li>
            <li className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[#c5caba]" />育种价值：{best?.value ?? 76}%</li>
          </ul>
        </div>
        </div>
      </Frame>
      <Frame>
        <h4 className="text-[13px] text-[#e7fffb]">建议对策</h4>
        <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] leading-relaxed text-[#d7fff4]">
          <li>· 优先选择位点互补组合</li>
          <li>· 验证关键基因型</li>
          <li className="col-span-2">· {advice}</li>
        </ul>
        <div className="mt-3 flex justify-center">
          <GlowButton onClick={() => setMade(true)} disabled={!chosen}>生成选配方案</GlowButton>
        </div>
        {made && chosen && (
          <div className="mt-3 rounded-xl border border-[#c5caba]/40 bg-[#04161c]/80 px-2.5 py-2 text-left text-[11px] leading-relaxed text-[#d7fff4]">
            <p className="text-[#e7fffb]">按照{chosen.label}生成</p>
            <p className="mt-1">方案：{horse.name} × {chosen.title}（{chosen.breed}）</p>
            <p>关键位点：{chosen.loci.join('、')}</p>
            <p>性状匹配 {chosen.match}% · 育种价值 {chosen.value}% · 风险 {chosen.risk}</p>
            <p>建议：{advice}</p>
          </div>
        )}
      </Frame>
    </div>
  )
}

/** Tabler Icons (MIT): filled hexagon, dna-2, mountain. */
const TABLER_HEX =
  'M10.425 1.414l-6.775 3.996a3.21 3.21 0 0 0 -1.65 2.807v7.285a3.226 3.226 0 0 0 1.678 2.826l6.695 4.237c1.034 .57 2.22 .57 3.2 .032l6.804 -4.302c.98 -.537 1.623 -1.618 1.623 -2.793v-7.284l-.005 -.204a3.223 3.223 0 0 0 -1.284 -2.39l-.107 -.075l-.007 -.007a1.074 1.074 0 0 0 -.181 -.133l-6.776 -3.995a3.33 3.33 0 0 0 -3.216 0z'

const TOPO_HEXES = [
  { key: 'A', x: 50, y: 13, from: '#cbb56a', to: '#5c4a22', color: '#1a1408', glow: 'rgba(228,194,122,0.75)' },
  { key: 'B', x: 16, y: 36, from: '#f0d48a', to: '#b8893a', color: '#1a1408', glow: 'rgba(240,212,138,0.8)' },
  { key: 'C', x: 84, y: 36, from: '#3ec8c0', to: '#0e5c62', color: '#f4fffc', glow: 'rgba(126,246,234,0.7)' },
  { key: 'D', x: 20, y: 66, from: '#1f8a80', to: '#0c3e3c', color: '#f4fffc', glow: 'rgba(80,210,190,0.65)' },
  { key: 'E', x: 80, y: 66, from: '#2a6288', to: '#10283a', color: '#f4fffc', glow: 'rgba(90,160,210,0.6)' },
] as const

const TOPO_EDGES: Array<[number, number | 'core']> = [
  [0, 1],
  [0, 2],
  [1, 'core'],
  [2, 'core'],
  [1, 3],
  [2, 4],
  [3, 'core'],
  [4, 'core'],
]

function TopologyScreen({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const owned = genesOf(horse)
  const head = owned.find((item) => item.id === gene.id) ?? gene
  const nodes = [head, ...owned.filter((item) => item.id !== head.id)].slice(0, 5)
  const [picked, setPicked] = useState(head.id)
  const current = nodes.find((item) => item.id === picked) ?? head
  const core = current.id === gene.id
  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="relative min-h-[250px] flex-[1.15]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
          {TOPO_EDGES.map(([from, to], index) => {
            const start = TOPO_HEXES[from]
            const end = to === 'core' ? { x: 50, y: 46 } : TOPO_HEXES[to]
            if (!start || !end || !nodes[from] || (to !== 'core' && !nodes[to])) return null
            return (
              <motion.line
                key={`${from}-${to}`}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="#c5caba"
                strokeWidth="0.45"
                strokeDasharray="1.4 1"
                animate={{ strokeDashoffset: [0, -8] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear', delay: index * 0.08 }}
              />
            )
          })}
          <motion.line
            x1="50"
            y1="46"
            x2="50"
            y2="97"
            stroke="#c5caba"
            strokeWidth="0.4"
            strokeDasharray="1.2 0.9"
            animate={{ strokeDashoffset: [0, -8] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          />
          <circle cx="50" cy="78" r="1.1" fill="#c5caba" />
        </svg>
        <span
          className="pointer-events-none absolute top-[46%] left-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          style={{ filter: 'drop-shadow(0 0 8px rgba(126,246,234,0.85))' }}
        >
          <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="topo-core" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1aa8ae" />
                <stop offset="100%" stopColor="#0b3d46" />
              </linearGradient>
            </defs>
            <path d={TABLER_HEX} fill="url(#topo-core)" />
          </svg>
          <svg viewBox="0 0 24 24" className="relative h-7 w-7" aria-hidden>
            <g fill="none" stroke="#f7fffd" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3v1c-.01 3.352 -1.68 6.023 -5.008 8.014c-3.328 1.99 3.336 -2 .008 -.014c-3.328 1.99 -5 4.662 -5.008 8.014v1" />
              <path d="M17 21.014v-1c-.01 -3.352 -1.68 -6.023 -5.008 -8.014c-3.328 -1.99 3.336 2 .008 .014c-3.328 -1.991 -5 -4.662 -5.008 -8.014v-1" />
            </g>
            <g fill="none" stroke="#dcf09d" strokeWidth="1.6" strokeLinecap="round">
              <path d="M7 4h10" />
              <path d="M7 20h10" />
              <path d="M8 8h8" />
              <path d="M8 16h8" />
            </g>
          </svg>
        </span>
        {nodes.map((item, index) => {
          const spot = TOPO_HEXES[index]
          if (!spot) return null
          const active = item.id === picked
          return (
            <span key={item.id} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
              <motion.button
                type="button"
                onClick={() => setPicked(item.id)}
                className="relative flex h-[58px] w-[58px] items-center justify-center bg-transparent"
                style={{ filter: `drop-shadow(0 0 ${active ? 7 : 4}px ${spot.glow})` }}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.6 + index * 0.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <svg viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                  <defs>
                    <linearGradient id={`topo-hex-${spot.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={spot.from} />
                      <stop offset="100%" stopColor={spot.to} />
                    </linearGradient>
                  </defs>
                  <path d={TABLER_HEX} fill={`url(#topo-hex-${spot.key})`} />
                  {active ? <path d={TABLER_HEX} fill="none" stroke="rgba(255,248,220,0.9)" strokeWidth="0.7" /> : null}
                </svg>
                <span
                  className={`relative text-center leading-none tracking-tight ${geneSymbol(item).length > 7 ? 'text-[7px]' : geneSymbol(item).length > 5 ? 'text-[8px]' : 'text-[10px]'}`}
                  style={{ color: spot.color }}
                >
                  {geneSymbol(item)}
                </span>
              </motion.button>
            </span>
          )
        })}
        <p className="absolute bottom-1 left-0 right-0 text-center text-[11px] text-[#d7fff4]">位点脉络</p>
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2">
        <Frame>
          <ul className="space-y-1.5 text-[10px] leading-relaxed text-[#d7fff4]">
            <li>· 当前节点：{geneSymbol(current)}</li>
            <li>· 中文名：{current.name}</li>
            <li>· 位点：<span className="text-[#c5caba]">{current.locus}</span></li>
            <li>· 证据等级：{evidenceOf(current)}</li>
            <li>· 功能描述：参与{pathwayOf(current)}</li>
          </ul>
        </Frame>
        <Frame>
          <ul className="space-y-1.5 text-[10px] leading-relaxed text-[#dcf09d]">
            {nodes.map((item) => (
              <li key={item.id} className={item.id === picked ? 'text-[#f6edd8]' : ''}>
                {geneSymbol(item)} · {item.name}
              </li>
            ))}
          </ul>
        </Frame>
      </div>
      <Frame className="shrink-0">
        <h4 className="flex items-center gap-1 text-[12px] text-[#e7fffb]">
          <i className="h-1.5 w-1.5 rotate-45 bg-[#c5caba]" />
          分析结论
        </h4>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#d7fff4]">
          {core
            ? `${current.name}（${current.locus}）是当前打开的标记，建议作为重点验证对象。`
            : `${current.name}（${current.locus}）与${gene.name}同在${horse.name}的在册标记里，建议对照表达档位后再纳入选配。`}
        </p>
      </Frame>
    </div>
  )
}

function posterGrade(score: number) {
  if (score >= 84) return '高'
  if (score >= 72) return '中高'
  if (score >= 60) return '中'
  if (score >= 48) return '良好'
  return '稳定'
}

function LivePentagon({ axes }: { axes: { name: string; value: number }[] }) {
  const cx = 100
  const cy = 98
  const radius = 52
  const point = (index: number, scale: number) => {
    const theta = (index * 2 * Math.PI) / axes.length
    return [cx + Math.sin(theta) * radius * scale, cy - Math.cos(theta) * radius * scale] as const
  }
  const ring = (scale: number) => axes.map((_, index) => point(index, scale).join(',')).join(' ')
  const shape = axes.map((item, index) => point(index, Math.max(0.22, item.value) / 100))
  const path = `M ${shape.map((spot) => spot.join(' ')).join(' L ')} Z`
  return (
    <svg viewBox="0 0 200 196" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="pentFill" cx="38%" cy="32%" r="78%">
          <stop offset="0%" stopColor="rgba(228,194,122,0.62)" />
          <stop offset="46%" stopColor="rgba(46,190,176,0.55)" />
          <stop offset="100%" stopColor="rgba(14,86,96,0.08)" />
        </radialGradient>
        <filter id="pentGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <motion.circle
        cx={cx}
        cy={cy}
        r={68}
        fill="rgba(46,190,176,0.05)"
        stroke="rgba(126,246,234,0.2)"
        strokeWidth="0.6"
        animate={{ opacity: [0.35, 0.85, 0.35], r: [64, 72, 64] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {[0.4, 0.66, 0.86].map((scale, index) => (
        <motion.polygon
          key={scale}
          points={ring(scale)}
          fill="none"
          stroke="rgba(126,246,234,0.4)"
          strokeWidth="0.7"
          animate={{ opacity: [0.35, 0.9, 0.35] }}
          transition={{ duration: 2.8 + index * 0.45, repeat: Infinity, ease: 'easeInOut', delay: index * 0.2 }}
        />
      ))}
      <motion.g
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      >
        <polygon points={ring(1)} fill="rgba(40,170,160,0.08)" stroke="#dcf09d" strokeWidth="0.9" strokeDasharray="7 9" />
      </motion.g>
      {axes.map((_, index) => {
        const [x, y] = point(index, 1)
        return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(180,236,220,0.4)" strokeWidth="0.55" />
      })}
      <motion.polygon
        points={shape.map((spot) => spot.join(',')).join(' ')}
        fill="url(#pentFill)"
        stroke="#f3e2b4"
        strokeWidth="1.4"
        filter="url(#pentGlow)"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle r="2.2" fill="#f7fffd" filter="url(#pentGlow)">
        <animateMotion dur="4.8s" repeatCount="indefinite" path={path} />
      </circle>
      {axes.map((item, index) => {
        const [x, y] = point(index, Math.max(0.22, item.value) / 100)
        const [lx, ly] = point(index, 1.38)
        return (
          <g key={item.name}>
            <motion.circle
              cx={x}
              cy={y}
              r={2}
              fill="#f4fff8"
              stroke="#dcf09d"
              strokeWidth="0.55"
              animate={{ r: [1.5, 2.6, 1.5], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut', delay: index * 0.28 }}
            />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#e7fff8" fontSize="8">
              {item.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function TraitScreen({ horse, gene }: { horse: HorseProfile; gene: GeneProfile }) {
  const rows = [
    { name: '速度', value: axisScore(gene, horse, '速度') },
    { name: '耐力', value: axisScore(gene, horse, '耐力') },
    { name: '爆发力', value: axisScore(gene, horse, '爆发') },
    { name: '抗病力', value: 48 + (hash(gene.id + 'guard') % 40) },
    { name: '骨骼性状', value: axisScore(gene, horse, '体尺') },
    { name: '遗传性状', value: axisScore(gene, horse, '气质') },
  ]
  const spokes = [rows[0]!, rows[1]!, rows[2]!, rows[4]!, rows[5]!]
  const hold = 88 + (hash(gene.id) % 11)
  const pass = 86 + (hash(gene.id + 'pass') % 12)
  const worth = 76 + (hash(gene.id + 'worth') % 16)
  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="relative min-h-[240px] flex-[1.25]">
        <span
          className="absolute top-0 right-0 z-10 inline-flex items-center gap-1 rounded-full border border-[#c5caba]/75 bg-[#0c2428]/75 px-2 py-0.5 text-[10px] text-[#e7fff8]"
          style={{ boxShadow: '0 0 12px rgba(126,246,234,0.4)' }}
        >
          <i className="h-1.5 w-1.5 rotate-45 bg-[#c5caba]" style={{ boxShadow: '0 0 6px #c5caba' }} />
          遗传稳定性
        </span>
        <div className="absolute inset-0">
          <LivePentagon axes={spokes} />
        </div>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-stretch gap-2">
        <Frame className="h-full">
          <ul className="flex h-full flex-col justify-between gap-1.5 text-[11px] leading-relaxed text-[#d7fff4]">
            {rows.map((item) => (
              <li key={item.name} className="flex items-center gap-1.5">
                <i className="h-1 w-1 shrink-0 rotate-45 bg-[#c5caba]" />
                <span>{item.name}：</span>
                <span className={item.value >= 72 ? 'text-[#dcf09d]' : 'text-[#c5caba]'}>{posterGrade(item.value)}</span>
              </li>
            ))}
          </ul>
        </Frame>
        <div className="flex min-h-0 flex-col gap-2">
          <Frame>
            <p className="flex items-center gap-1 text-[12px] text-[#e7fffb]">
              <i className="h-1.5 w-1.5 rotate-45 bg-[#c5caba]" />
              遗传稳定性
            </p>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[#d7fff4]">
              <li className="flex gap-1"><i className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#c5caba]" />遗传稳定性：<span className="text-[#c5caba]">{hold}%</span></li>
              <li className="flex gap-1"><i className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#c5caba]" />连续传递：<span className="text-[#c5caba]">{pass}%</span></li>
              <li className="flex gap-1"><i className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#dcf09d]" />育种价值：<span className="text-[#dcf09d]">{worth}%</span></li>
            </ul>
          </Frame>
          <Frame className="flex-1">
            <h4 className="flex items-center gap-1 text-[12px] text-[#e7fffb]">
              <i className="h-1.5 w-1.5 rotate-45 bg-[#c5caba]" />
              建议对策
            </h4>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[#d7fff4]">
              <li>· 优先选择性状互补组合</li>
              <li>· 关注遗传稳定性</li>
              <li>· 验证关键基因型</li>
            </ul>
          </Frame>
        </div>
      </div>
    </div>
  )
}

export function GeneArchiveModal({
  gene,
  horse,
  onClose,
  frame,
  offsetY,
  panelHeight,
}: {
  gene: GeneProfile
  horse: HorseProfile
  onClose: () => void
  frame: { left: number; width: number }
  offsetY: number
  panelHeight: number
}) {
  const [view, setView] = useState<View>('home')
  const scrollerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 })
  }, [view])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (view !== 'home') setView('home')
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, onClose])

  const heading: Record<View, [string, string]> = {
    home: ['基因档案', '位点分析・性状预测・选配评估'],
    detail: ['基因位点明细', '位点编号・基因型・证据等级'],
    info: ['基因详情', '位点编号・基因型・功能注释'],
    plan: ['选配计划', '候选组合・性状匹配・育种价值'],
    compare: ['数据对比', '位点谱・性状谱・风险谱'],
    risk: ['选配风险评估', '组合概率・风险等级・育种建议'],
    topology: ['基因脉络', '位点脉络・性状相承・牵系深浅'],
    traits: ['遗传性状', '性状谱・遗传稳定性・连续传递'],
  }
  const [title, subtitle] = heading[view]
  const reduced = useReducedMotion()
  const settled = { opacity: 1, x: '0px', y: offsetY, scaleY: 1 }
  const folded = { opacity: 0, x: '0px', y: offsetY - 28, scaleY: 0.2 }

  return (
    <motion.aside
      initial={reduced ? settled : folded}
      animate={settled}
      exit={reduced ? { opacity: 0, x: '0px', y: offsetY } : folded}
      transition={reduced ? { duration: 0.01 } : { duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="基因档案"
      style={{ left: frame.left, width: frame.width, height: panelHeight, transformOrigin: 'top center' }}
      className="pointer-events-auto absolute top-1/2 z-30 flex flex-col overflow-hidden rounded-[14px] border border-[#f6f5e9]/16 bg-[#1c2619] text-[#f6f5e9] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
    >
        <header className="flex items-center justify-between px-4 pt-3 pb-1">
          {view === 'home' ? (
            <p className="text-[12px] tracking-[0.14em] text-[#c5caba]">{title}</p>
          ) : (
            <button type="button" onClick={() => setView('home')} className="text-[13px] text-[#dcf09d]">
              返回
            </button>
          )}
          {view !== 'home' && <h3 className="truncate text-[15px] font-bold text-[#f6f5e9]">{title}</h3>}
          <button type="button" aria-label="关闭" onClick={onClose} className="text-[20px] leading-none text-[#c5caba]">
            ×
          </button>
        </header>
        {view === 'home' && <p className="px-4 pb-1 text-[12px] text-[#c5caba]">{subtitle}</p>}
        <div ref={scrollerRef} className={`scrollbar-sidebar relative flex min-h-0 flex-1 flex-col px-2.5 pt-2 pb-4 ${view === 'detail' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={view === 'home' || view === 'compare' || view === 'traits' || view === 'topology' || view === 'detail' ? 'flex h-full min-h-0 flex-1 flex-col' : 'pb-2'}
          >
            {view === 'home' && (
              <GeneHome
                gene={gene}
                horse={horse}
                onDetail={() => setView('detail')}
                onInfo={() => setView('info')}
                onPlan={() => setView('plan')}
                onExpress={() => setView('compare')}
                onRisk={() => setView('risk')}
                onTopology={() => setView('topology')}
                onTraits={() => setView('traits')}
              />
            )}
            {view === 'detail' && <GeneDetail horse={horse} gene={gene} />}
            {view === 'info' && <GeneInfo horse={horse} gene={gene} />}
            {view === 'plan' && <MatePlan horse={horse} gene={gene} />}
            {view === 'compare' && <CompareScreen horse={horse} gene={gene} />}
            {view === 'risk' && <RiskScreen horse={horse} gene={gene} />}
            {view === 'topology' && <TopologyScreen horse={horse} gene={gene} />}
            {view === 'traits' && <TraitScreen horse={horse} gene={gene} />}
          </motion.div>
        </div>
    </motion.aside>
  )
}
