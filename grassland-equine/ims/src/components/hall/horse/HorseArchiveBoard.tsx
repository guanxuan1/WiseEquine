import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HORSES, genesOf, type HorseProfile } from '@/data/horseIndustry'
/**
 * 基因星图正中空隙里的马匹档案，横版。照片在左，字段在右。
 * 卡片停在左右星团之间，不盖住后面的圆点。
 * 点开相连性状时，基因档案从这张卡下沿展开。
 * 马匹照片按名册顺序循环使用同一组十张图。
 */

const GOLD = '#dcf09d'

const shellBackground = `
  radial-gradient(90% 42% at 12% -8%, rgba(220,240,157,0.22), transparent 58%),
  radial-gradient(70% 36% at 100% 8%, rgba(246,245,233,0.1), transparent 62%),
  linear-gradient(185deg, #222c1f 0%, #11160f 52%, #1a2218 100%)
`

const cardStyle = {
  background: 'linear-gradient(180deg, rgba(34,44,31,0.88), rgba(17,22,15,0.94))',
  boxShadow: 'inset 0 0 0 1px rgba(220,240,157,0.35), inset 0 1px 0 rgba(246,245,233,0.12), 0 8px 18px rgba(0,0,0,0.22)',
}

type View = 'home' | 'detail' | 'blood' | 'health' | 'train' | 'trace' | 'exam' | 'workout'

const HORSE_PHOTOS = [
  { src: '/media/horses/photos/pack-01.jpg', focus: 'center 42%' },
  { src: '/media/horses/photos/pack-02.jpg', focus: 'center 46%' },
  { src: '/media/horses/photos/pack-03.jpg', focus: 'center 48%' },
  { src: '/media/horses/photos/pack-04.jpg', focus: 'center 40%' },
  { src: '/media/horses/photos/pack-05.jpg', focus: 'center 42%' },
  { src: '/media/horses/photos/pack-06.webp', focus: 'center 46%' },
  { src: '/media/horses/photos/pack-07.webp', focus: 'center 48%' },
  { src: '/media/horses/photos/pack-08.webp', focus: 'center 38%' },
  { src: '/media/horses/photos/pack-09.webp', focus: 'center 42%' },
  { src: '/media/horses/photos/pack-10.webp', focus: 'center 40%' },
] as const

function hash(text: string) {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) {
    n ^= text.charCodeAt(i)
    n = Math.imul(n, 16777619)
  }
  return n >>> 0
}

function ageNumber(horse: HorseProfile) {
  const n = Number.parseInt(horse.age, 10)
  return Number.isFinite(n) ? n : 6
}

function heightCm(horse: HorseProfile) {
  const cm = Number.parseFloat(horse.height)
  return Number.isFinite(cm) ? cm : 150
}

function heightText(horse: HorseProfile) {
  return `${heightCm(horse)}cm`
}

function weightKg(horse: HorseProfile) {
  const cm = heightCm(horse)
  const factor = /温血|纯血/.test(horse.breed) ? 3.05 : /蒙古/.test(horse.breed) ? 2.84 : 2.92
  const jitter = (hash(`${horse.id}:w`) % 15) - 7
  return Math.round(cm * factor + jitter)
}

function breedGrade(horse: HorseProfile) {
  const placed = horse.competitions.some((item) => /冠军|第一|亚军|季军|优良|一级/.test(item.result))
  if (horse.geneIds.length >= 5 && placed) return '优'
  if (horse.geneIds.length >= 3 || placed) return '良'
  return '中'
}

function bloodline(horse: HorseProfile) {
  return horse.name === '吉祥如意' ? '公开报道种公马' : '白音锡勒演示个体'
}

function meters(horse: HorseProfile) {
  const grade = breedGrade(horse)
  return {
    health: horse.achievements.length ? '良好' : '观察',
    train: horse.competitions.length >= 2 ? '稳定' : horse.competitions.length ? '跟训' : '待训',
    breed: grade === '优' ? '优秀' : grade === '良' ? '良好' : '中等',
    healthPct: 68 + (hash(`${horse.id}:hp`) % 18),
    trainPct: 52 + (hash(`${horse.id}:tp`) % 24),
    breedPct: grade === '优' ? 80 + (hash(`${horse.id}:bp`) % 14) : grade === '良' ? 66 : 48,
  }
}

function ymd(id: string, month: number) {
  const day = (hash(`${id}:${month}`) % 27) + 1
  return `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function wave(id: string, salt: string, start: number, lift: number) {
  let value = start
  return Array.from({ length: 7 }, (_, index) => {
    value = Math.max(3, Math.min(31, value + ((hash(`${id}:${salt}:${index}`) % 9) - 3) + (index % 3 === 0 ? lift : 0)))
    return value
  })
}

function photoFocus(src: string) {
  return HORSE_PHOTOS.find((item) => item.src === src)?.focus ?? 'center'
}

function horsePhotos(horse: HorseProfile) {
  const index = HORSES.findIndex((item) => item.id === horse.id)
  const slot = (index < 0 ? hash(horse.id) : index) % HORSE_PHOTOS.length
  return {
    body: HORSE_PHOTOS[slot]!,
  }
}

function pickKin(anchor: HorseProfile, sex: HorseProfile['sex'], salt: string, used: Set<string>) {
  const sameBreed = HORSES.filter((item) => item.sex === sex && item.breed === anchor.breed && !used.has(item.id))
  const pool = sameBreed.length ? sameBreed : HORSES.filter((item) => item.sex === sex && !used.has(item.id))
  if (!pool.length) return null
  const chosen = pool[hash(`${anchor.id}:${salt}`) % pool.length]!
  used.add(chosen.id)
  return chosen
}

function buildTree(subject: HorseProfile) {
  const used = new Set<string>([subject.id])
  const sire = pickKin(subject, '公马', 'sire', used)
  const dam = pickKin(subject, '母马', 'dam', used)
  return { subject, sire, dam }
}

function siblingsOf(horse: HorseProfile) {
  const same = HORSES.filter((item) => item.id !== horse.id && item.breed === horse.breed)
  const pool = same.length >= 2 ? same : HORSES.filter((item) => item.id !== horse.id)
  const left = pool[hash(`${horse.id}:sib`) % pool.length]!
  const right = pool.find((item) => item.id !== left.id) ?? left
  return [left, right] as const
}

function traitAxes(horse: HorseProfile) {
  const text = `${horse.discipline} ${horse.summary} ${horse.competitions.map((item) => item.result).join(' ')}`
  const rules: Record<string, RegExp> = {
    爆发力: /短途|绕桶|速度|爆发/,
    耐力: /耐力|长途|草原|中距离/,
    抗病力: /恢复|转场|卫戍/,
    遗传性状: /种|繁育|血统|标记/,
    骨骼性状: /骨|障碍|体尺|蹄/,
    体定力: /走马|气质|稳定|盛装|步态/,
  }
  return ['爆发力', '耐力', '抗病力', '遗传性状', '骨骼性状', '体定力'].map((name) => {
    let value = 62 + (hash(`${horse.id}:${name}`) % 16)
    if (rules[name]?.test(text)) value += 14
    if (horse.geneIds.length >= 5) value += 4
    if (/冠军|第一/.test(text)) value += 5
    return { name, value: Math.max(48, Math.min(94, value)) }
  })
}

function traceOf(horse: HorseProfile) {
  const birthYear = 2026 - ageNumber(horse)
  const day = String((hash(`${horse.id}:bd`) % 27) + 1).padStart(2, '0')
  const status = meters(horse)
  return [
    { title: '出生登记', detail: `出生日期：${birthYear}-05-${day}`, icon: 'doc' },
    { title: '初次检疫', detail: '检疫结果：合格', icon: 'user' },
    { title: '体尺测定', detail: `体高测定：${heightText(horse)}`, icon: 'ruler' },
    { title: '训练记录', detail: `训练状态：${status.train}`, icon: 'board' },
    { title: '年度体检', detail: `体检结论：${status.health}`, icon: 'doc' },
    { title: '繁育记录', detail: `繁育状态：${status.breed === '优秀' ? '待配种' : '观察中'}`, icon: 'heart' },
  ]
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

function Atmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgba(150,230,210,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(150,230,210,0.07) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          maskImage: 'linear-gradient(#000 0%, transparent 78%)',
        }}
      />
      <div className="absolute -top-10 left-6 h-32 w-32 rounded-full bg-[#3dbea4]/25 blur-3xl" />
      <div className="absolute right-0 bottom-8 h-28 w-28 rounded-full bg-[#dcf09d]/18 blur-3xl" />
      <motion.div
        className="absolute inset-x-0 h-14"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(190,255,230,0.1), transparent)' }}
        animate={{ top: ['-16%', '108%'] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: 'linear' }}
      />
      {[
        [12, 8, '#7ef6ea', 9],
        [28, 5, '#dcf09d', 12],
        [46, 7, '#fff1c4', 8],
        [63, 4, '#9cf6ee', 11],
        [78, 6, '#dcf09d', 10],
        [90, 3, '#f4fff8', 13],
      ].map(([left, size, color, duration], index) => (
        <motion.span
          key={`${left}-${index}`}
          className="absolute rounded-full"
          style={{
            left: `${left}%`,
            bottom: -12,
            width: size,
            height: size,
            background: color,
            boxShadow: `0 0 10px ${color}`,
          }}
          animate={{ y: [0, -720], opacity: [0, 0.9, 0.85, 0] }}
          transition={{ duration: Number(duration), repeat: Infinity, ease: 'linear', delay: index * 0.8 }}
        />
      ))}
    </div>
  )
}

function HorseShot({ src, alt, className, position }: { src: string; alt: string; className?: string; position?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={`${className ?? ''} bg-[#10241c]`} />
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={{ objectPosition: position ?? photoFocus(src) }}
      onError={() => setFailed(true)}
    />
  )
}

function Icon({ name }: { name: string }) {
  const common = { fill: 'none', stroke: GOLD, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (name === 'doc') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M3.2 1.8h5.2l2.4 2.4v8H3.2z" {...common} />
        <path d="M8.2 1.8v2.6h2.6M5 7.2h4M5 9.2h3" {...common} />
      </svg>
    )
  }
  if (name === 'link') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M5.2 8.8 8.8 5.2" {...common} />
        <path d="M6.1 3.4 7.2 2.3a2.3 2.3 0 0 1 3.2 3.2L9.3 6.6" {...common} />
        <path d="M7.9 10.6 6.8 11.7a2.3 2.3 0 0 1-3.2-3.2l1.1-1.1" {...common} />
      </svg>
    )
  }
  if (name === 'out') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M7 2.2v6.2M4.6 4.6 7 2.2l2.4 2.4" {...common} />
        <path d="M3 8.2v2.6h8V8.2" {...common} />
      </svg>
    )
  }
  if (name === 'user') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <circle cx="7" cy="5" r="2" {...common} />
        <path d="M3.2 11.4c.6-1.8 2-2.6 3.8-2.6s3.2.8 3.8 2.6" {...common} />
      </svg>
    )
  }
  if (name === 'ruler') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M2.4 9.6 9.6 2.4l2 2-7.2 7.2z" {...common} />
        <path d="M4.2 7.8 5.4 9M6 6l1.2 1.2M7.8 4.2 9 5.4" {...common} />
      </svg>
    )
  }
  if (name === 'board') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <rect x="2.4" y="2.2" width="9.2" height="9.6" rx="1.2" {...common} />
        <path d="M5 1.8v1.6M9 1.8v1.6M4.4 6.2h5.2M4.4 8.4h3.4" {...common} />
      </svg>
    )
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <path d="M7 11.2S2.8 8.4 2.8 5.6A2.3 2.3 0 0 1 7 4.4a2.3 2.3 0 0 1 4.2 1.2c0 2.8-4.2 5.6-4.2 5.6z" {...common} />
    </svg>
  )
}

function PillButton({ children, icon, onClick }: { children: ReactNode; icon: string; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.035 }}
      whileTap={{ scale: 0.97 }}
      className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#dcf09d]/75 py-1.5 text-[13px] tracking-wide text-[#fff6e4]"
      style={{
        background: 'linear-gradient(180deg, rgba(46,110,88,0.55), rgba(8,26,22,0.88))',
        boxShadow: '0 0 16px rgba(228,194,122,0.28), inset 0 0 12px rgba(110,220,180,0.14)',
      }}
    >
      <Icon name={icon} />
      {children}
    </motion.button>
  )
}

function Radar({ axes }: { axes: { name: string; value: number }[] }) {
  const cx = 80
  const cy = 78
  const radius = 44
  const point = (index: number, scale: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length
    return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale] as const
  }
  const ring = (scale: number) => axes.map((_, index) => point(index, scale).join(',')).join(' ')
  const shape = axes.map((item, index) => point(index, item.value / 100).join(',')).join(' ')
  return (
    <svg viewBox="0 0 160 156" className="h-full w-full" aria-hidden>
      {[0.38, 0.68, 1].map((scale) => (
        <polygon key={scale} points={ring(scale)} fill={scale === 1 ? 'rgba(70,210,190,0.08)' : 'none'} stroke="rgba(126,246,234,0.45)" strokeWidth="0.7" />
      ))}
      {axes.map((_, index) => {
        const [x, y] = point(index, 1)
        return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(126,246,234,0.35)" strokeWidth="0.6" />
      })}
      <motion.polygon
        points={shape}
        fill="rgba(46,190,176,0.38)"
        stroke="#b8fff4"
        strokeWidth="1.2"
        initial={{ opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      {axes.map((item, index) => {
        const [x, y] = point(index, 1.34)
        return (
          <text key={item.name} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="#f6edd8" fontSize="8">
            {item.name}
          </text>
        )
      })}
    </svg>
  )
}

function Sparkline({ values, labels, compact = false }: { values: number[]; labels?: string[]; compact?: boolean }) {
  const width = 118
  const height = compact ? 42 : 62
  const padL = 16
  const pad = 4
  const max = 32
  const coords = values.map((value, index) => {
    const x = padL + (index * (width - padL - pad)) / Math.max(values.length - 1, 1)
    const y = height - pad - (value / max) * (height - pad * 2 - 8)
    return [x, y] as const
  })
  const d = coords.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className={compact ? 'h-[42px] w-full' : 'h-[62px] w-full'}>
        {[30, 20, 10, 0].map((tick) => {
          const y = height - pad - (tick / max) * (height - pad * 2 - 8)
          return (
            <g key={tick}>
              <line x1={padL} x2={width - 2} y1={y} y2={y} stroke="rgba(228,194,122,0.18)" strokeDasharray="2 3" />
              <text x="1" y={y + 2} fill="rgba(243,226,176,0.7)" fontSize="7">
                {tick}
              </text>
            </g>
          )
        })}
        <motion.path
          d={d}
          fill="none"
          stroke={GOLD}
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
        {coords.map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r={index === coords.length - 1 ? 2.2 : 1.5} fill="#fff6d8" />
        ))}
      </svg>
      {labels && (
        <div className="mt-0.5 flex justify-between gap-1 text-[8px] text-[#f3e7c8]/80">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      )}
    </div>
  )
}

function Frame({ children, className = '', still = false }: { children: ReactNode; className?: string; still?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={still ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -3, 0] }}
      transition={
        still
          ? { duration: 0.35 }
          : {
              opacity: { duration: 0.35 },
              y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
            }
      }
      className={`rounded-2xl ${className}`}
      style={cardStyle}
    >
      {children}
    </motion.div>
  )
}

function HomeScreen({
  horse,
  body,
  onDetail,
  onTrace,
}: {
  horse: HorseProfile
  body: string
  onDetail: () => void
  onTrace: () => void
}) {
  const rows = [
    ['年龄', horse.age],
    ['体重', `${weightKg(horse)}kg`],
    ['体高', heightText(horse)],
    ['血统', bloodline(horse)],
  ] as const
  const archiveNote = horse.name === '吉祥如意' ? '公开报道' : '演示档案'
  return (
    <div className="grid h-[232px] grid-cols-[168px_minmax(0,1fr)] gap-4">
      <div className="relative overflow-hidden rounded-[12px] bg-[#222c1f]">
        <HorseShot src={body} alt={horse.name} className="h-full w-full object-cover" />
      </div>
      <div className="flex min-w-0 flex-col">
        <h3 className="truncate text-[1.55rem] leading-tight font-bold text-[#f6f5e9]">{horse.name}</h3>
        <p className="mt-0.5 truncate text-[13px] text-[#c5caba]">{horse.sex} · {horse.breed}</p>
        <dl className="mt-1 grid grid-cols-2 gap-x-4 text-[13px] text-[#f6f5e9]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-2 border-b border-[#f6f5e9]/14 py-1.5">
              <dt className="shrink-0 text-[#c5caba]">{label}</dt>
              <dd className="truncate text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 truncate text-[13px] text-[#c5caba]">白音锡勒 · 花形印记 · {archiveNote}</p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <button type="button" onClick={onDetail} className="rounded-lg bg-[#dcf09d] px-3 py-2.5 text-[14px] text-[#11160f]">
            档案详情
          </button>
          <button type="button" onClick={onTrace} className="rounded-lg border border-[#f6f5e9]/40 px-3 py-2.5 text-[14px] text-[#f6f5e9]">
            来历
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailScreen({
  horse,
  onTab,
  onExport,
}: {
  horse: HorseProfile
  onTab: (view: View) => void
  onExport: () => void
}) {
  const axes = useMemo(() => traitAxes(horse), [horse])
  const latest = horse.competitions.slice(0, 1)
  const marks = [
    ['毛色', horse.coat],
    ['专项', horse.discipline],
    ['产地', horse.origin],
    ['马场', horse.stud],
  ] as const
  const marksGenes = genesOf(horse).slice(0, 4)
  const deeds = horse.achievements.slice(0, 1)
  const tabs: { id: View; label: string }[] = [
    { id: 'detail', label: '基础信息' },
    { id: 'blood', label: '血统档案' },
    { id: 'health', label: '健康记录' },
    { id: 'train', label: '训练记录' },
  ]
  return (
    <div className="flex min-h-full flex-col gap-2">
      <div className="grid grid-cols-4 text-center">
        {tabs.map((item) => {
          const active = item.id === 'detail'
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={`pb-1 text-[12px] ${active ? 'text-[#f6e7b8]' : 'text-white/55'}`}
              style={active ? { textShadow: '0 0 10px rgba(228,194,122,0.85)' } : undefined}
            >
              {item.label}
              {active && <span className="mx-auto mt-1 block h-px w-8 bg-[#dcf09d] shadow-[0_0_8px_#dcf09d]" />}
            </button>
          )
        })}
      </div>
      <div className="grid grid-cols-2 items-start gap-2">
        <div className="flex flex-col gap-2">
          <Frame className="px-2.5 py-2.5 text-[12px] leading-6 text-[#f7fffb]">
            <p>
              <span className="text-[#dcf09d]">马名：</span>
              {horse.name}
            </p>
            <p>
              <span className="text-[#dcf09d]">年龄：</span>
              {horse.age}
            </p>
            <p>
              <span className="text-[#dcf09d]">性别：</span>
              {horse.sex}
            </p>
            <p>
              <span className="text-[#dcf09d]">类别：</span>
              {horse.category}
            </p>
          </Frame>
          <Frame className="px-2.5 py-2 text-[12px] text-[#f7fffb]">
            <span className="text-[#dcf09d]">品种：</span>
            {horse.breed}
          </Frame>
          <Frame className="px-2.5 py-2 text-[12px] leading-6 text-[#f7fffb]">
            <p>
              <span className="text-[#dcf09d]">体高：</span>
              {heightText(horse)}
            </p>
            <p>
              <span className="text-[#dcf09d]">体重：</span>
              {weightKg(horse)}kg
            </p>
            <p>
              <span className="text-[#dcf09d]">血统：</span>
              {bloodline(horse)}
            </p>
          </Frame>
        </div>
        <div className="flex flex-col gap-2">
          <Frame className="flex h-[228px] items-center justify-center p-1">
            <div className="h-[210px] w-full">
              <Radar axes={axes} />
            </div>
          </Frame>
        </div>
      </div>
      <Frame className="px-2.5 py-2.5">
        <p className="flex items-center gap-1 text-[11px] text-[#f6edd4]">
          <i className="h-1.5 w-1.5 rotate-45 bg-[#dcf09d] shadow-[0_0_6px_#dcf09d]" />
          在册近况
        </p>
        <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px] leading-4">
          {marks.map(([label, value]) => (
            <p key={label} className="truncate">
              <span className="text-[#dcf09d]">{label}：</span>
              <span className="text-[#f7fffb]">{value}</span>
            </p>
          ))}
        </div>
        {latest.length > 0 && (
          <div className="mt-2.5 space-y-1.5">
            {latest.map((item) => (
              <div key={item.event} className="rounded-xl border border-[#dcf09d]/40 bg-black/20 px-2 py-1.5">
                <p className="text-[10px] text-[#dcf09d]">赛绩</p>
                <p className="truncate text-[12px] text-[#fff8ea]">{item.event}</p>
                <p className="text-[11px] text-[#f6e7b8]">{item.result}</p>
              </div>
            ))}
          </div>
        )}
      </Frame>
      <Frame className="px-2.5 py-2.5">
        <p className="flex items-center gap-1 text-[11px] text-[#f6edd4]">
          <i className="h-1.5 w-1.5 rotate-45 bg-[#dcf09d] shadow-[0_0_6px_#dcf09d]" />
          档案摘要
        </p>
        <p className="mt-1.5 text-[11px] leading-5 text-[#f7fffb]">{horse.summary}</p>
        {deeds.length > 0 && (
          <ul className="mt-2 space-y-1 text-[11px] leading-5 text-[#f6e7b8]">
            {deeds.map((item) => (
              <li key={item} className="truncate">· {item}</li>
            ))}
          </ul>
        )}
        {marksGenes.length > 0 && (
          <div className="mt-2.5">
            <p className="text-[10px] text-[#dcf09d]">遗传标记</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {marksGenes.map((gene) => (
                <span key={gene.id} className="rounded-full border border-[#dcf09d]/45 px-1.5 py-0.5 text-[10px] text-[#fff8ea]">
                  {gene.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </Frame>
      <div className="mx-auto mt-auto w-[68%] pt-2">
        <PillButton icon="out" onClick={onExport}>
          导出档案
        </PillButton>
      </div>
    </div>
  )
}

function BloodKin({
  role,
  kin,
  share,
  tone,
}: {
  role: string
  kin: HorseProfile | null
  share: number
  tone: 'gold' | 'teal'
}) {
  const gold = tone === 'gold'
  return (
    <div className="min-w-0 rounded-2xl px-2.5 py-2" style={cardStyle}>
      <p className="text-[10px] tracking-wide" style={{ color: gold ? '#dcf09d' : '#9cf6ee' }}>
        {role}
      </p>
      <p className="truncate text-[14px] text-[#fff8ea]">{kin?.name ?? '未挂接'}</p>
      <p className="truncate text-[10px] text-white/45">{kin ? kin.breed : '暂无档案'}</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/40">
        <motion.span
          className="block h-full rounded-full"
          style={{ background: gold ? 'linear-gradient(90deg, #8d6a2e, #f6e7b8)' : 'linear-gradient(90deg, #1c6d62, #9cf6ee)' }}
          initial={{ width: 0 }}
          animate={{ width: `${share}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <p className="mt-1 text-[10px] text-[#f3e7c8]/75">贡献 {share}%</p>
    </div>
  )
}

function BloodScreen({ horse }: { horse: HorseProfile }) {
  const tree = useMemo(() => buildTree(horse), [horse])
  const elders = useMemo(() => {
    const used = new Set<string>([horse.id, tree.sire?.id, tree.dam?.id].filter((id): id is string => Boolean(id)))
    return [
      ['祖父', tree.sire ? pickKin(tree.sire, '公马', 'ss', used) : null],
      ['祖母', tree.sire ? pickKin(tree.sire, '母马', 'sd', used) : null],
      ['外祖父', tree.dam ? pickKin(tree.dam, '公马', 'ds', used) : null],
      ['外祖母', tree.dam ? pickKin(tree.dam, '母马', 'dd', used) : null],
    ] as const
  }, [horse.id, tree])
  const [left, right] = useMemo(() => siblingsOf(horse), [horse])
  const sirePct = 48 + (hash(`${horse.id}:sp`) % 9)
  const damPct = 100 - sirePct
  const purity = 86 + (hash(`${horse.id}:pu`) % 10)
  const inbreed = hash(`${horse.id}:in`) % 5 === 0 ? '中' : '低'
  const verified = Boolean(tree.sire && tree.dam && genesOf(horse).length >= 3)
  const siblings = [
    ['左', left],
    ['右', right],
  ] as const
  return (
    <div className="flex h-full min-h-full flex-col justify-between gap-3">
      <div>
        <div className="grid grid-cols-2 gap-2.5">
          <BloodKin role="父系" kin={tree.sire} share={sirePct} tone="gold" />
          <BloodKin role="母系" kin={tree.dam} share={damPct} tone="teal" />
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {elders.map(([role, kin]) => (
            <div key={role} className="min-w-0 rounded-xl px-1.5 py-1.5 text-center" style={cardStyle}>
              <p className="text-[9px] text-[#dcf09d]/80">{role}</p>
              <p className="truncate text-[11px] text-[#f7fffb]">{kin?.name ?? '未挂接'}</p>
            </div>
          ))}
        </div>
        <p className="mt-1 text-center text-[9px] leading-none tracking-wide text-white/40">祖代取同品种在册马，示意</p>
        <svg viewBox="0 0 200 40" className="mt-0.5 h-7 w-full" aria-hidden>
          <motion.path
            d="M50 2 V14 C50 24 100 24 100 24 C150 24 150 14 150 2"
            fill="none"
            stroke="rgba(228,194,122,0.8)"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
            strokeDasharray="3 2.4"
            animate={{ strokeDashoffset: [0, -16] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            d="M100 24 V40"
            fill="none"
            stroke="rgba(246,231,184,0.9)"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="flex flex-col items-center">
          <motion.div
            className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full border border-[#f6e7b8]/85"
            style={{ background: 'radial-gradient(circle at 50% 42%, rgba(246,231,184,0.42), rgba(10,24,20,0.94) 68%)' }}
            animate={{
              boxShadow: [
                '0 0 0 6px rgba(228,194,122,0.08), 0 0 16px rgba(228,194,122,0.28)',
                '0 0 0 9px rgba(228,194,122,0.14), 0 0 26px rgba(228,194,122,0.5)',
                '0 0 0 6px rgba(228,194,122,0.08), 0 0 16px rgba(228,194,122,0.28)',
              ],
            }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="max-w-[64px] truncate text-[15px] text-[#fff8ea]">{horse.name}</span>
            <span className="text-[10px] text-[#dcf09d]">{horse.sex}</span>
          </motion.div>
          <div className="mt-3 grid w-full grid-cols-2 gap-2">
            {siblings.map(([side, kin]) => (
              <div key={side} className="min-w-0 rounded-xl px-2 py-2.5" style={cardStyle}>
                <p className="text-[10px] text-[#9cf6ee]/80">半同胞</p>
                <p className="mt-1 truncate text-[12px] text-[#f7fffb]">{kin.name}</p>
                <p className="mt-0.5 truncate text-[10px] text-white/45">{kin.breed}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Frame still className="px-3 py-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-[13px] tracking-wide text-[#f6edd8]">遗传贡献</h4>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#dcf09d]/55 px-2 py-0.5 text-[10px] text-[#f6e7b8]">
            <motion.span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: verified ? '#9cf6ee' : '#dcf09d' }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
            {verified ? '已核验' : '待复核'}
          </span>
        </div>
        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-black/40">
          <motion.span
            className="block h-full"
            style={{ background: 'linear-gradient(90deg, #8d6a2e, #f6e7b8)' }}
            initial={{ width: 0 }}
            animate={{ width: `${sirePct}%` }}
            transition={{ duration: 0.8 }}
          />
          <motion.span
            className="block h-full"
            style={{ background: 'linear-gradient(90deg, #1c6d62, #9cf6ee)' }}
            initial={{ width: 0 }}
            animate={{ width: `${damPct}%` }}
            transition={{ duration: 0.8, delay: 0.08 }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px]">
          <span className="text-[#f6e7b8]">父系 {sirePct}%</span>
          <span className="text-[#9cf6ee]">母系 {damPct}%</span>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline justify-between text-[11px] leading-6">
            <span className="text-[#d7eee8]">血统纯度</span>
            <span className="text-[#f6e7b8]">{purity}%</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/40">
            <motion.span
              className="block h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #8d6a2e, #f6e7b8)' }}
              initial={{ width: 0 }}
              animate={{ width: `${purity}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>
        <ul className="mt-3 space-y-2 text-[11px] leading-5">
          <li className="flex items-baseline justify-between gap-2">
            <span className="text-[#d7eee8]">血统</span>
            <span className="text-[#f6e7b8]">{bloodline(horse)}</span>
          </li>
          <li className="flex items-baseline justify-between gap-2">
            <span className="text-[#d7eee8]">毛色</span>
            <span className="text-[#f7fffb]">{horse.coat}</span>
          </li>
          <li className="flex items-baseline justify-between gap-2">
            <span className="shrink-0 text-[#d7eee8]">培育场</span>
            <span className="truncate text-[#f7fffb]">{horse.stud}</span>
          </li>
          <li className="flex items-baseline justify-between gap-2">
            <span className="text-[#d7eee8]">近交系数</span>
            <span className="text-[#f6e7b8]">{inbreed}</span>
          </li>
        </ul>
      </Frame>
    </div>
  )
}

function RecordScreen({
  rows,
  action,
  onAction,
}: {
  rows: { title: string; value: string; date: string; series: number[]; labels?: string[] }[]
  action: string
  onAction: () => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="scrollbar-sidebar min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-0.5">
        {rows.map((row) => (
          <Frame key={row.title} still className="grid h-[104px] shrink-0 grid-cols-[minmax(0,1fr)_46%] items-center gap-1 px-2 py-1.5">
            <div>
              <p className="text-[11px] text-[#f3e7c8]">{row.title}</p>
              <p className="text-[13px] leading-tight text-white">{row.value}</p>
              <p className="text-[10px] text-white/55">日期：{row.date}</p>
            </div>
            <Sparkline values={row.series} labels={row.labels} compact />
          </Frame>
        ))}
      </div>
      <div className="mx-auto w-[78%] shrink-0 pt-2">
        <PillButton icon="doc" onClick={onAction}>
          {action}
        </PillButton>
      </div>
    </div>
  )
}

function ReportScreen({ title, lines }: { title: string; lines: [string, string][] }) {
  return (
    <div className="flex min-h-full flex-col gap-2">
      <Frame className="px-3 py-2.5">
        <p className="text-[12px] text-[#9cf6ee]">{title}</p>
        <ul className="mt-2 space-y-2">
          {lines.map(([label, value]) => (
            <li key={label} className="flex items-baseline justify-between gap-2 border-b border-white/8 pb-1.5 text-[12px] last:border-0">
              <span className="text-[#dcf09d]">{label}</span>
              <span className="text-right text-[#f7fffb]">{value}</span>
            </li>
          ))}
        </ul>
      </Frame>
    </div>
  )
}

function TraceScreen({ horse }: { horse: HorseProfile }) {
  const nodes = useMemo(() => traceOf(horse), [horse])
  const status = meters(horse)
  return (
    <div className="flex min-h-full flex-col">
      <ol className="relative flex flex-1 flex-col justify-between py-1 pl-11">
        <span className="absolute top-4 bottom-10 left-[15px] w-px">
          <span className="absolute inset-0 bg-gradient-to-b from-[#f6e7b8] via-[#dcf09d] to-[#dcf09d]/20" />
          <motion.span
            className="absolute left-1/2 h-16 w-[5px] -translate-x-1/2 rounded-full"
            style={{
              background: 'linear-gradient(180deg, transparent, rgba(255,252,230,0.98), transparent)',
              boxShadow: '0 0 10px rgba(246,231,184,0.9)',
            }}
            animate={{ top: ['-22%', '108%'] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.35 }}
          />
        </span>
        {nodes.map((node, index) => (
          <motion.li
            key={node.title}
            className="relative"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06 }}
          >
            <span
              className="absolute top-0 -left-11 grid h-8 w-8 place-items-center rounded-full border border-[#dcf09d] bg-[#10241c]"
              style={{ boxShadow: '0 0 10px rgba(228,194,122,0.35)' }}
            >
              <Icon name={node.icon} />
            </span>
            <p className="text-[13px] text-[#f6edd8]">{node.title}</p>
            <p className="text-[11px] text-white/60">{node.detail}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-3 flex items-center justify-center gap-2 rounded-full border border-[#dcf09d]/50 py-1.5 text-[12px] text-[#f6edd8]" style={cardStyle}>
        <motion.span
          className="h-2 w-2 rounded-full bg-[#dcf09d]"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        当前阶段：{status.health === '良好' ? '年度体检已完成' : '训练记录跟进中'}
      </div>
    </div>
  )
}

export function HorseArchiveBoard({
  horse,
  onClose,
  frame,
  offsetY,
  onHeight,
}: {
  horse: HorseProfile
  onClose: () => void
  frame: { left: number; width: number }
  offsetY: number
  onHeight?: (height: number) => void
}) {
  const [view, setView] = useState<View>('home')
  const [exported, setExported] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const photos = horsePhotos(horse)
  const body = photos.body.src
  const status = meters(horse)

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 })
  }, [view])

  const back = () => {
    if (view === 'exam') setView('health')
    else if (view === 'workout') setView('train')
    else if (view === 'blood' || view === 'health' || view === 'train') setView('detail')
    else if (view === 'detail' || view === 'trace') setView('home')
    else onClose()
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // 返回路径跟当前页走，避免闭包停在旧页面。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, onClose])

  const heading: Record<View, string> = {
    home: '马匹档案',
    detail: '档案详情',
    blood: '血统档案',
    health: '健康记录',
    train: '训练记录',
    trace: '全链路追踪',
    exam: '体检报告',
    workout: '训练报告',
  }

  const exportArchive = () => {
    const genes = genesOf(horse)
    downloadText(`${horse.name}-马匹档案.txt`, [
      `马匹档案 · ${horse.name}`,
      `品种：${horse.breed}`,
      `年龄：${horse.age}`,
      `性别：${horse.sex}`,
      `体高：${heightText(horse)}`,
      `体重：${weightKg(horse)}kg`,
      `血统：${bloodline(horse)}`,
      `毛色：${horse.coat}`,
      `马场：${horse.stud}`,
      `健康状态：${status.health}`,
      `训练状态：${status.train}`,
      `繁育评估：${status.breed}`,
      `遗传标记：${genes.map((item) => item.name).join('、') || '未挂接'}`,
      horse.summary,
    ])
    setExported(true)
    window.setTimeout(() => setExported(false), 1600)
  }

  const healthRows = (
    [
      ['近期体检：', status.health, 'exam', 6, 2, ['体温正常', '心率稳定', '恢复趋势']],
      ['防疫记录：', '已完成', 'vac', 8, 1],
      ['伤病记录：', '无异常', 'ill', 4, 0],
      ['体温监测：', '正常', 'temp', 8, 0],
      ['心率监测：', '稳定', 'pulse', 7, 1],
      ['呼吸频率：', '平稳', 'breath', 5, 1],
      ['蹄部护理：', '完好', 'hoof', 9, 0],
      ['口腔检查：', '正常', 'mouth', 6, 1],
      ['血液指标：', '正常', 'blood', 10, 1],
      ['恢复评估：', status.health, 'recover', 7, 2],
    ] as [string, string, string, number, number, string[]?][]
  ).map(([title, value, salt, start, lift, labels], index) => ({
    title,
    value,
    date: ymd(`${horse.id}:${salt}`, 10 - (index % 7)),
    series: wave(horse.id, salt, start, lift),
    labels,
  }))
  const trainRows = (
    [
      ['近期训练：', status.train, 'work', 10, 1, ['步态正常', '配速稳定', '恢复趋势']],
      ['课表完成：', horse.competitions.length ? '已完成' : '排课中', 'done', 7, 2],
      ['伤停记录：', '无异常', 'rest', 9, 0],
      ['速度课：', '完成', 'speed', 11, 1],
      ['耐力课：', '完成', 'endurance', 8, 2],
      ['步态矫正：', '跟进', 'gait', 6, 1],
      ['调教记录：', '稳定', 'school', 9, 0],
      ['配速测试：', '达标', 'pace', 12, 1],
      ['恢复训练：', '良好', 'cooldown', 7, 1],
      ['场地适应：', '完成', 'arena', 8, 2],
    ] as [string, string, string, number, number, string[]?][]
  ).map(([title, value, salt, start, lift, labels], index) => ({
    title,
    value,
    date: ymd(`${horse.id}:tr:${salt}`, 10 - (index % 7)),
    series: wave(horse.id, `tr-${salt}`, start, lift),
    labels,
  }))
  const pulse = 32 + (hash(`${horse.id}:pulse`) % 10)
  const sessions = 4 + (hash(`${horse.id}:ses`) % 3)
  const reduced = useReducedMotion()
  const boardRef = useRef<HTMLElement>(null)
  const x = '0px'
  const y = offsetY
  const shell = reduced
    ? { opacity: 1, x, y, scale: 1 }
    : { opacity: 0, x, y: '-38%', scale: 0.9 }

  useLayoutEffect(() => {
    const el = boardRef.current
    if (!el || !onHeight) return
    const report = () => onHeight(el.offsetHeight)
    report()
    const observer = new ResizeObserver(report)
    observer.observe(el)
    return () => observer.disconnect()
  }, [onHeight, horse.id])

  return (
    <motion.aside
      ref={boardRef}
      initial={shell}
      animate={{ opacity: 1, x, y, scale: 1 }}
      exit={reduced ? { opacity: 0, x, y } : { opacity: 0, x, y: '-44%', scale: 0.96 }}
      transition={reduced ? { duration: 0.01 } : { duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label={heading[view]}
      style={{ left: frame.left, width: frame.width }}
      className="pointer-events-auto absolute top-1/2 z-20 flex max-h-[min(460px,calc(100vh-7.5rem))] flex-col overflow-hidden rounded-[14px] border border-[#f6f5e9]/16 bg-[#1c2619] text-[#f6f5e9] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
    >
      <motion.div
        className="flex min-h-0 flex-1 flex-col"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0.01 } : { duration: 0.42, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
      {view !== 'home' && <Atmosphere />}
      <header className="flex items-center justify-between px-4 pt-3 pb-1">
        {view === 'home' ? (
          <p className="text-[12px] tracking-[0.14em] text-[#c5caba]">在册个体</p>
        ) : view === 'detail' ? (
          <button type="button" onClick={back} className="text-[13px] text-[#dcf09d]">
            返回
          </button>
        ) : (
          <button type="button" onClick={back} className="text-[13px] text-[#dcf09d]">
            返回
          </button>
        )}
        {view !== 'home' && <h3 className="truncate text-[15px] font-bold text-[#f6f5e9]">{heading[view]}</h3>}
        <button type="button" aria-label="关闭" onClick={onClose} className="text-[20px] leading-none text-[#c5caba]">
          ×
        </button>
      </header>
      <div ref={scrollerRef} className="scrollbar-sidebar relative min-h-0 flex-1 overflow-y-auto px-2.5 pt-1 pb-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="h-full min-h-full"
          >
            {view === 'home' && <HomeScreen horse={horse} body={body} onDetail={() => setView('detail')} onTrace={() => setView('trace')} />}
            {view === 'detail' && (
              <DetailScreen
                horse={horse}
                onTab={(next) => setView(next)}
                onExport={exportArchive}
              />
            )}
            {view === 'blood' && <BloodScreen horse={horse} />}
            {view === 'health' && <RecordScreen rows={healthRows} action="查看体检报告" onAction={() => setView('exam')} />}
            {view === 'train' && <RecordScreen rows={trainRows} action="查看训练报告" onAction={() => setView('workout')} />}
            {view === 'trace' && <TraceScreen horse={horse} />}
            {view === 'exam' && (
              <ReportScreen
                title={`${horse.name} · 近期体检`}
                lines={[
                  ['体温', `${(37.4 + (hash(`${horse.id}:temp`) % 8) / 10).toFixed(1)}℃`],
                  ['心率', `${pulse} 次/分`],
                  ['呼吸', `${10 + (hash(`${horse.id}:br`) % 6)} 次/分`],
                  ['步态', '对称'],
                  ['食欲', '正常'],
                  ['结论', `${status.health}，按原课表继续`],
                ]}
              />
            )}
            {view === 'workout' && (
              <ReportScreen
                title={`${horse.name} · 本周训练`}
                lines={[
                  ['课次', `${sessions} 次`],
                  ['完成率', `${86 + (hash(`${horse.id}:rate`) % 12)}%`],
                  ['主项', horse.discipline],
                  ['最近赛绩', horse.competitions[0]?.result ?? '暂无赛绩'],
                  ['恢复', status.train],
                  ['建议', '维持当前配速，关注落地弹性'],
                ]}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      </motion.div>
      {exported && view === 'detail' && (
        <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-[11px] text-[#f6e7b8]">档案已导出</p>
      )}
    </motion.aside>
  )
}
