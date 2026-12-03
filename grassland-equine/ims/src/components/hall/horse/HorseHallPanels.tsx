import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { HallSideRail } from '@/components/hall/HallSideRail'
import {
  HORSES,
  type FoalForecast,
  type GeneProfile,
  type HorseProfile,
} from '@/data/horseIndustry'

/** 繁育厅照片：前五张给公马，后五张给母马，按名册循环填充。 */
const STALLION_PHOTOS = [
  { src: '/media/horses/breeding/stallion-01.jpg', focus: 'center 46%' },
  { src: '/media/horses/breeding/stallion-02.jpg', focus: 'center 42%' },
  { src: '/media/horses/breeding/stallion-03.jpg', focus: 'center 40%' },
  { src: '/media/horses/breeding/stallion-04.webp', focus: 'center 48%' },
  { src: '/media/horses/breeding/stallion-05.jpg', focus: 'center 48%' },
] as const

const MARE_PHOTOS = [
  { src: '/media/horses/breeding/mare-01.jpg', focus: 'center 42%' },
  { src: '/media/horses/breeding/mare-02.webp', focus: 'center 46%' },
  { src: '/media/horses/breeding/mare-03.webp', focus: 'center 40%' },
  { src: '/media/horses/breeding/mare-04.webp', focus: 'center 48%' },
  { src: '/media/horses/breeding/mare-05.webp', focus: 'center 40%' },
] as const

function breedPhoto(horse: HorseProfile) {
  const pool = horse.sex === '公马' ? STALLION_PHOTOS : MARE_PHOTOS
  const index = HORSES.findIndex((item) => item.id === horse.id)
  return pool[(index < 0 ? 0 : index) % pool.length]!
}

function BreedShot({ horse, className }: { horse: HorseProfile; className?: string }) {
  const shot = breedPhoto(horse)
  return (
    <img
      src={shot.src}
      alt={horse.name}
      className={className}
      style={{ objectPosition: shot.focus }}
    />
  )
}

function breedHash(text: string) {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) {
    n ^= text.charCodeAt(i)
    n = Math.imul(n, 16777619)
  }
  return n >>> 0
}

function heightCm(horse: HorseProfile) {
  const n = Number.parseFloat(horse.height)
  return Number.isFinite(n) ? n : 156
}

function weightKg(horse: HorseProfile) {
  const cm = heightCm(horse)
  const factor = /温血|纯血/.test(horse.breed) ? 3.05 : /蒙古/.test(horse.breed) ? 2.84 : 2.92
  const jitter = (breedHash(`${horse.id}:w`) % 15) - 7
  return Math.round(cm * factor + jitter)
}

function bloodline(horse: HorseProfile) {
  return horse.name === '吉祥如意' ? '公开报道种公马' : '白音锡勒演示个体'
}

const SUNFLOWER_TRAITS = [
  { name: '花形印记', note: '白音锡勒牧场以臀上太阳花形印记称呼这群马。印记用来辨认，不是某一匹的基因型。' },
  { name: '万米耐力', note: '选育关注中长距离耐力。2026年7月阿巴嘎旗一万米测试设有太阳花马项目。' },
  { name: '纯血祖源', note: '31匹样本与纯血马遗传距离更近，平均估计纯血马祖源比例为76.5%。这是群体估计，不是这一匹的检测结果。' },
  { name: '蒙古马片段', note: '同一研究指出，这些样本仍保有蒙古马祖源片段。' },
] as const

function archiveCode(horse: HorseProfile) {
  const index = HORSES.filter((item) => item.sex === horse.sex).findIndex((item) => item.id === horse.id)
  const n = index < 0 ? 1 : index + 1
  return `${horse.sex === '公马' ? 'S' : 'M'}${String(n).padStart(3, '0')}`
}

const shellBackground = `
  radial-gradient(90% 42% at 12% -8%, rgba(220,240,157,0.22), transparent 58%),
  radial-gradient(70% 36% at 100% 8%, rgba(246,245,233,0.1), transparent 62%),
  linear-gradient(185deg, #222c1f 0%, #11160f 52%, #1a2218 100%)
`

const cardStyle = {
  background: 'linear-gradient(180deg, rgba(34,44,31,0.88), rgba(17,22,15,0.94))',
  boxShadow: 'inset 0 0 0 1px rgba(220,240,157,0.35), inset 0 1px 0 rgba(246,245,233,0.12), 0 8px 18px rgba(0,0,0,0.22)',
}

function BreedAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgba(220,240,157,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(220,240,157,0.08) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          maskImage: 'linear-gradient(#000 0%, transparent 78%)',
        }}
      />
      <div className="absolute -top-8 left-4 h-28 w-28 rounded-full bg-[#dcf09d]/15 blur-3xl" />
      <div className="absolute right-0 bottom-6 h-24 w-24 rounded-full bg-[#dcf09d]/20 blur-3xl" />
      <motion.div
        className="absolute inset-x-0 h-12"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(220,240,157,0.12), transparent)' }}
        animate={{ top: ['-18%', '110%'] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  )
}

export function HorseProfileCard({
  horse,
  side,
  frame,
  onClose,
}: {
  horse: HorseProfile
  side: 'left' | 'right'
  frame: { left: number; width: number }
  onClose: () => void
}) {
  const [view, setView] = useState<'home' | 'genes'>('home')
  const stallion = horse.sex === '公马'
  const facts = [
    ['体重', `${weightKg(horse)}kg`],
    ['体高', `${heightCm(horse)}cm`],
    ['血统', bloodline(horse)],
  ] as const

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (view === 'genes') setView('home')
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, onClose])

  const archiveNote = horse.name === '吉祥如意' ? '公开报道' : '演示档案'
  const reduced = useReducedMotion()
  const x = '0px'
  const shell = reduced
    ? { opacity: 1, x, y: '-50%', scale: 1 }
    : { opacity: 0, x, y: '-38%', scale: 0.9 }

  return (
    <motion.aside
      initial={shell}
      animate={{ opacity: 1, x, y: '-50%', scale: 1 }}
      exit={reduced ? { opacity: 0, x, y: '-50%' } : { opacity: 0, x, y: '-44%', scale: 0.96 }}
      transition={reduced ? { duration: 0.01 } : { duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label={stallion ? '公马个体信息' : '母马个体信息'}
      style={{ left: frame.left, width: frame.width }}
      className={`pointer-events-auto absolute top-1/2 flex max-h-[calc(100vh-4.5rem)] flex-col overflow-hidden rounded-[14px] border border-[#f6f5e9]/16 bg-[#1c2619] text-[#f6f5e9] shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${side === 'left' ? 'z-20' : 'z-30'}`}
    >
      <motion.div
        className="flex min-h-0 flex-1 flex-col"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0.01 } : { duration: 0.42, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
      <header className="flex items-center justify-between px-5 pt-3.5 pb-2">
        {view === 'genes' ? (
          <button
            type="button"
            onClick={() => setView('home')}
            className="text-[13px] tracking-[0.12em] text-[#dcf09d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dcf09d]"
          >
            返回
          </button>
        ) : (
          <p className="text-[13px] tracking-[0.28em] text-[#c5caba]">{stallion ? '种公马' : '母马'}</p>
        )}
        <button
          type="button"
          aria-label="关闭"
          onClick={onClose}
          className="grid h-8 w-8 place-items-center rounded-full text-[20px] leading-none text-[#c5caba] hover:bg-[#f6f5e9]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dcf09d]"
        >
          ×
        </button>
      </header>

      {view === 'home' ? (
        <div className="scrollbar-sidebar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-5">
          <div className="relative h-[188px] shrink-0 overflow-hidden rounded-[12px] bg-[#222c1f]">
            <BreedShot horse={horse} className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-6">
              <h3 className="min-w-0 truncate text-[1.85rem] leading-none font-semibold tracking-[0.06em] text-[#f6f5e9]">{horse.name}</h3>
              <p className="shrink-0 text-[13px] tracking-[0.16em] text-[#c5caba]">{archiveCode(horse)}</p>
            </div>
            <p className="mt-2 text-[14px] leading-5 text-[#c5caba]">
              {horse.sex} · {horse.breed}
            </p>
          </div>
          <dl className="grid grid-cols-3 border-y border-[#f6f5e9]/14">
            {facts.map(([label, value], index) => (
              <div key={label} className={`min-w-0 py-3 ${index > 0 ? 'border-l border-[#f6f5e9]/14 pl-4' : 'pr-2'}`}>
                <dt className="text-[12px] leading-4 tracking-[0.12em] text-[#c5caba]">{label}</dt>
                <dd className="mt-1.5 truncate text-[16px] leading-5 tabular-nums text-[#f6f5e9]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[13px] leading-5 text-[#c5caba]">白音锡勒 · 花形印记 · {archiveNote}</p>
          <ul className="grid grid-cols-4 gap-2">
            {SUNFLOWER_TRAITS.map((trait) => (
              <li key={trait.name} className="rounded-[10px] bg-[#11160f]/55 px-1.5 py-2.5 text-center">
                <span className="mx-auto mb-2 block h-0.5 w-5 rounded-full bg-[#dcf09d]" />
                <span className="text-[13px] leading-5 text-[#f6f5e9]">{trait.name}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setView('genes')}
            className="mt-auto rounded-[10px] bg-[#dcf09d] px-3 py-3 text-[15px] font-medium text-[#11160f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6f5e9]"
          >
            查看选育记录
          </button>
        </div>
      ) : (
        <div className="scrollbar-sidebar min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pt-1 pb-5">
          <h3 className="text-[1.35rem] leading-tight font-semibold tracking-[0.04em]">选育记录</h3>
          <p className="text-[13px] leading-6 text-[#c5caba]">白音锡勒的公开资料，不是这一匹的基因型。</p>
          {SUNFLOWER_TRAITS.map((trait) => (
            <article key={trait.name} className="rounded-[12px] border border-[#f6f5e9]/14 bg-[#222c1f] px-4 py-3">
              <h4 className="text-[15px] font-semibold tracking-[0.04em] text-[#dcf09d]">{trait.name}</h4>
              <p className="mt-1.5 text-[14px] leading-7 text-[#c5caba]">{trait.note}</p>
            </article>
          ))}
        </div>
      )}
      </motion.div>
    </motion.aside>
  )
}

export function GeneProfileCard({
  gene,
  horse,
  accent,
  onClose,
}: {
  gene: GeneProfile
  horse: HorseProfile
  accent: string
  onClose: () => void
}) {
  const note =
    horse.geneNotes[gene.id] ??
    `${horse.name}主攻${horse.discipline}，档案里把${gene.name}标在它身上，用来对上这一类性状。`

  return (
    <HallSideRail
      side="right"
      label="优异基因"
      docked
      title={gene.name}
      subtitle={`${gene.locus} · ${gene.alias}`}
      accent={accent}
      showExpand={false}
      onClose={onClose}
    >
      <div className="space-y-4">
        <p className="text-[15px] leading-relaxed font-light text-white/90">{gene.effect}</p>
        <p className="text-[12px] leading-relaxed text-white/52">{gene.summary}</p>
        <div
          className="rounded-2xl px-3 py-3"
          style={{ background: `linear-gradient(165deg, ${accent}22, rgba(255,255,255,0.03) 70%)` }}
        >
          <p className="text-[9px] tracking-[0.22em] text-white/40">落在 {horse.name}</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-white/84">{note}</p>
          <p className="mt-2 text-[10px] text-white/42">
            {horse.sex} · {horse.breed} · {horse.discipline}
          </p>
        </div>
      </div>
    </HallSideRail>
  )
}

const TRAIT_BAR: Record<string, number> = { 高: 92, 中高: 74, 中: 46, 中低: 30 }

function traitLevel(value: number) {
  if (value >= 96) return '高'
  if (value >= 90) return '中高'
  if (value >= 82) return '中'
  return '中低'
}

function foalOutlook(stallion: HorseProfile, mare: HorseProfile, foal: FoalForecast) {
  const hash = breedHash(`${stallion.id}:${mare.id}:foal`)
  const sireH = heightCm(stallion)
  const damH = heightCm(mare)
  const cm = Math.round((sireH + damH) / 2 + ((hash % 5) - 2))
  const hot = /纯血|温血/.test(`${stallion.breed}${mare.breed}`)
  const kg = Math.round(cm * (hot ? 2.78 : 2.66) + ((hash >> 4) % 9) - 4)
  const sex = hash % 5 < 3 ? '公马' : '母马'
  const sexPct = 56 + (hash % 13)
  const coat = foal.coat.split(/或|、|\//)[0]!.trim()
  const coatPct = 44 + ((hash >> 3) % 18)
  const code = `P2026${String((hash % 900) + 1).padStart(3, '0')}`
  const text = `${foal.aptitude}${foal.title}${foal.qualities.join('')}`
  let speed = foal.score
  let stamina = foal.score
  let burst = foal.score - 4
  if (/耐力|牧|长途|上坡/.test(text)) {
    stamina += 6
    speed -= 6
    burst -= 8
  } else if (/短途|速度|爆发/.test(text)) {
    speed += 4
    burst += 6
    stamina -= 8
  } else if (/障碍/.test(text)) {
    burst += 3
    speed += 1
    stamina -= 2
  }
  const speedL = traitLevel(speed)
  const staminaL = traitLevel(stamina)
  const burstL = traitLevel(burst)
  const stable = foal.score >= 95 ? '优良' : foal.score >= 88 ? '良好' : '一般'
  const ranked = [
    { name: '速度', width: TRAIT_BAR[speedL] ?? 46 },
    { name: '耐力', width: TRAIT_BAR[staminaL] ?? 46 },
    { name: '爆发力', width: TRAIT_BAR[burstL] ?? 46 },
  ]
  if (Math.abs(sireH - damH) >= 8) ranked.push({ name: '体高', width: 68 })
  ranked.sort((a, b) => b.width - a.width)
  return {
    cm,
    kg,
    sex,
    sexPct,
    coat,
    coatPct,
    code,
    speedL,
    staminaL,
    burstL,
    stable,
    advice: `建议重点观察${ranked[0]!.name}与${ranked[1]!.name}性状`,
  }
}

function PlusMark({ text }: { text: string }) {
  return (
    <p className="flex min-w-0 items-start gap-1.5 text-[11px] leading-4 text-[#e7fff6]">
      <i className="mt-px grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border border-[#7dfff0]/80 text-[9px] leading-none text-[#d9fff6]">
        +
      </i>
      <span className="min-w-0">{text}</span>
    </p>
  )
}

function TraitBar({ label, level }: { label: string; level: string }) {
  return (
    <div className="flex items-center gap-2">
      <p className="w-[88px] shrink-0 text-[11px] leading-4 text-[#e7fff6]">
        {label}：{level}
      </p>
      <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-black/40">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #8a6428, #f3d78a)', boxShadow: '0 0 8px rgba(228,194,122,0.45)' }}
          initial={{ width: 0 }}
          animate={{ width: `${TRAIT_BAR[level] ?? 46}%` }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  )
}

export function FoalForecastCard({
  stallion,
  mare,
  foal,
  onClose,
}: {
  stallion: HorseProfile
  mare: HorseProfile
  foal: FoalForecast
  onClose: () => void
}) {
  const [view, setView] = useState<'home' | 'report'>('home')
  const outlook = foalOutlook(stallion, mare, foal)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (view === 'report') setView('home')
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, onClose])

  return (
    <motion.aside
      initial={{ opacity: 0, y: 16, x: '-50%' }}
      animate={{
        opacity: 1,
        y: 0,
        x: '-50%',
        boxShadow: [
          '0 16px 40px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(228,194,122,0.28), 0 0 16px rgba(80,200,160,0.12)',
          '0 16px 40px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(246,231,184,0.72), 0 0 24px rgba(228,194,122,0.28)',
          '0 16px 40px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(228,194,122,0.28), 0 0 16px rgba(80,200,160,0.12)',
        ],
      }}
      exit={{ opacity: 0, y: 12, x: '-50%' }}
      transition={{
        opacity: { duration: 0.45 },
        y: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
        boxShadow: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
      }}
      role="dialog"
      aria-modal="true"
      aria-label="后裔个体信息"
      className="pointer-events-auto absolute top-[5.5rem] left-1/2 z-30 flex flex-col overflow-hidden rounded-3xl border border-[#dcf09d]/50 text-[#e9fff8]"
      style={{
        width: 'min(330px, 20vw)',
        height: 'calc((100% - 5.5rem - 2rem) * 38 / 48)',
        background: shellBackground,
      }}
    >
      <BreedAtmosphere />
      <header className="relative px-2.5 pt-3 pb-1">
        {view === 'report' && (
          <button
            type="button"
            onClick={() => setView('home')}
            className="absolute top-3.5 left-2.5 z-[1] text-[12px] leading-none whitespace-nowrap text-[#f6e7b8]"
          >
            ‹ 返回
          </button>
        )}
        <div className={`min-w-0 text-center ${view === 'report' ? 'px-14' : ''}`}>
          <h3
            className="truncate text-[16px] font-medium tracking-[0.14em] text-[#f6edd4]"
            style={{ textShadow: '0 0 14px rgba(228,194,122,0.65)' }}
          >
            {view === 'home' ? '后裔个体信息' : '后裔推演'}
          </h3>
          <p className="mt-0.5 truncate text-[10px] text-[#d7fff4]/80">
            {view === 'home' ? '性状推演・遗传概率・育种品质' : `${stallion.name} × ${mare.name}`}
          </p>
        </div>
        <button type="button" aria-label="关闭" onClick={onClose} className="absolute top-2.5 right-2.5 text-[18px] leading-none text-white/55 hover:text-white">
          ×
        </button>
      </header>

      {view === 'home' ? (
        <div className="scrollbar-sidebar relative flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-2.5 pt-1 pb-3">
          <div className="relative mx-auto h-[156px] w-[156px] shrink-0">
            <div
              className="absolute inset-[8px] rounded-full border border-[#6dffe8]/75"
              style={{ boxShadow: '0 0 18px rgba(90,255,220,0.38), inset 0 0 14px rgba(90,255,220,0.16)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            >
              {[0, 90, 180, 270].map((deg) => (
                <i
                  key={deg}
                  className="absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full bg-[#bffff4]"
                  style={{
                    transform: `rotate(${deg}deg) translateY(-70px)`,
                    boxShadow: '0 0 8px #7dfff0',
                  }}
                />
              ))}
            </motion.div>
            <img
              src="/media/horses/breeding/foal-emblem.png"
              alt=""
              className="absolute inset-[18px] h-[120px] w-[120px] object-contain drop-shadow-[0_0_12px_rgba(80,255,210,0.35)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-x-2 gap-y-2 rounded-2xl px-2.5 py-2.5" style={cardStyle}>
            <div className="col-span-2">
              <PlusMark text={`预测编号：${outlook.code}`} />
            </div>
            <div className="col-span-2">
              <PlusMark text={`预期性别：${outlook.sex}概率${outlook.sexPct}%`} />
            </div>
            <div className="col-span-2">
              <PlusMark text={`预期毛色：${outlook.coat}概率${outlook.coatPct}%`} />
            </div>
            <PlusMark text={`预期体高：${outlook.cm}cm`} />
            <PlusMark text={`预期体重：${outlook.kg}kg`} />
          </div>

          <div className="rounded-2xl px-2.5 py-2.5" style={cardStyle}>
            <PlusMark text="预测品质" />
            <div className="mt-2 space-y-2 pl-5">
              <TraitBar label="速度" level={outlook.speedL} />
              <TraitBar label="耐力" level={outlook.staminaL} />
              <TraitBar label="爆发力" level={outlook.burstL} />
              <p className="text-[11px] leading-4 text-[#e7fff6]">遗传稳定性：{outlook.stable}</p>
            </div>
            <div className="mt-2">
              <PlusMark text={`综合评估：${outlook.advice}`} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setView('report')}
            className="mx-auto mt-auto w-[72%] shrink-0 rounded-full py-2 text-[13px] text-[#2a1c08]"
            style={{
              background: 'linear-gradient(180deg, #f0d48a 0%, #c49a4a 42%, #8d6a2e 100%)',
              boxShadow: '0 0 16px rgba(228,194,122,0.35), inset 0 1px 0 rgba(255,248,220,0.65)',
            }}
          >
            查阅后裔推演
          </button>
        </div>
      ) : (
        <div className="scrollbar-sidebar relative min-h-0 flex-1 space-y-2.5 overflow-y-auto px-2.5 pt-1 pb-3">
          <div className="rounded-2xl px-2.5 py-2.5" style={cardStyle}>
            <p className="text-[13px] text-[#f6edd4]">{foal.title}</p>
            <p className="mt-1 text-[11px] leading-5 text-[#d7fff4]/85">{foal.narrative}</p>
          </div>
          <div className="rounded-2xl px-2.5 py-2.5" style={cardStyle}>
            <PlusMark text="预期性状" />
            <div className="mt-2 space-y-1.5 pl-5">
              {foal.qualities.map((item) => (
                <p key={item} className="text-[11px] leading-4 text-[#e7fff6]">
                  {item}
                </p>
              ))}
            </div>
          </div>
          <div className="rounded-2xl px-2.5 py-2.5" style={cardStyle}>
            <PlusMark text="可能继承" />
            <p className="mt-2 pl-5 text-[11px] leading-5 text-[#f3d78a]">{foal.genes.join(' · ')}</p>
          </div>
        </div>
      )}
    </motion.aside>
  )
}
