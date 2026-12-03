import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { Drawer } from '../../features/breeding/components/Drawer'
import { RadialPedigree } from '../../features/breeding/components/RadialPedigree'
import { dossierLabel, dossierOf, metricLabel, sexLabel, statusLabel, verificationLabel } from '../../features/breeding/labels'
import { withAncestors } from '../../features/breeding/catalog'
import { demoDossier } from '../../features/breeding/dossierDemo'
import { type RadialDepth } from '../../features/breeding/pedigree-layout'
import { glideTo } from '../../features/breeding/glide-scroll'
import { useBreeding, type HorseDraft } from '../../features/breeding/store'
import type { MetricCode } from '../../features/breeding/types'
import { HorseMeasureStory } from './HorseMeasureStory'

const cardTitles = ['主体', '体尺', '血统'] as const

const cardTabKeys = ['subject', 'overview', 'pedigree'] as const

const tabCard: Record<string, number> = {
  subject: 0,
  overview: 1,
  pedigree: 2,
}

function deckScroll(node: HTMLElement) {
  const stage = node.querySelector<HTMLElement>('.breed-deck__stage')
  const stageHeight = stage?.offsetHeight ?? window.innerHeight
  const dwell = stageHeight
  const travel = Math.max(1, node.offsetHeight - stageHeight - dwell)
  return { dwell, travel }
}

function placePhotoLink(deck: HTMLElement, cursor: number) {
  const link = deck.querySelector<HTMLImageElement>('.breed-deck__link')
  const big = deck.querySelector<HTMLImageElement>('.breed-deck__card--photo img')
  const pin = deck.querySelector<HTMLElement>('.hm-pin')
  const small = pin?.querySelector<HTMLImageElement>('img')
  if (!link || !big || !pin || !small) return
  const on = cursor > 0.02 && cursor < 0.98
  link.dataset.on = on ? 'true' : 'false'
  big.style.visibility = on ? 'hidden' : ''
  small.style.visibility = on ? 'hidden' : ''
  if (!on || pin.offsetWidth < 1) return
  const stage = deck.querySelector<HTMLElement>('.breed-deck__stage')
  const pile = deck.querySelector<HTMLElement>('.breed-deck__pile')
  if (!stage || !pile) return
  const move = cursor * cursor * (3 - 2 * cursor)
  const stageBox = stage.getBoundingClientRect()
  const pileBox = pile.getBoundingClientRect()
  const origin = layoutOffset(pin, pile)
  const smallW = pin.offsetWidth * 0.5
  const smallH = pin.offsetHeight * 0.5
  const fromL = pileBox.left - stageBox.left
  const fromT = pileBox.top - stageBox.top
  const toL = fromL + origin.x + (pin.offsetWidth - smallW) / 2
  const toT = fromT + origin.y + (pin.offsetHeight - smallH) / 2
  link.style.left = `${fromL + (toL - fromL) * move}px`
  link.style.top = `${fromT + (toT - fromT) * move}px`
  link.style.width = `${pileBox.width + (smallW - pileBox.width) * move}px`
  link.style.height = `${pileBox.height + (smallH - pileBox.height) * move}px`
  const [x0, y0] = readObjectPos(getComputedStyle(big).objectPosition)
  link.style.objectPosition = `${x0 + (50 - x0) * move}% ${y0 + (28 - y0) * move}%`
  const lift = Math.sin(cursor * Math.PI)
  link.style.borderRadius = `${((1 - move) * 1.6).toFixed(3)}rem`
  link.style.boxShadow = `0 ${Math.round(8 + lift * 22)}px ${Math.round(18 + lift * 28)}px rgb(0 0 0 / ${(0.16 + lift * 0.34).toFixed(2)})`
}

function layoutOffset(element: HTMLElement, stop: HTMLElement) {
  let x = 0
  let y = 0
  let current: HTMLElement | null = element
  while (current && current !== stop) {
    x += current.offsetLeft
    y += current.offsetTop
    const next: Element | null = current.offsetParent
    current = next instanceof HTMLElement ? next : null
  }
  return { x, y }
}

function readObjectPos(value: string) {
  const bits = value.trim().split(/\s+/)
  const read = (token: string | undefined, fallback: number) => {
    if (!token || token === 'center') return fallback
    const amount = Number.parseFloat(token)
    return Number.isFinite(amount) ? amount : fallback
  }
  return [read(bits[0], 50), read(bits[1] ?? bits[0], 50)]
}

export default function HorseDetailPage() {
  const { horseId = '' } = useParams()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const list = typeof location.state === 'object' && location.state && 'list' in location.state && typeof location.state.list === 'string' ? location.state.list : ''
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const growth = useBreeding(state => state.growth)
  const competitions = useBreeding(state => state.competitions)
  const saveHorse = useBreeding(state => state.saveHorse)
  const horse = horses.find(item => item.horse_id === horseId)
  const [editing, setEditing] = useState(false)
  const [baseOpen, setBaseOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [copied, setCopied] = useState('')
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])
  const [pedigreeDepth, setPedigreeDepth] = useState<RadialDepth>(5)
  const [pedigreeCenter, setPedigreeCenter] = useState(horseId)
  const [activeCard, setActiveCard] = useState(0)
  const deckRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setPedigreeCenter(horseId)
  }, [horseId])

  useEffect(() => {
    const node = deckRef.current
    if (!node) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cardsOf = () => [...node.querySelectorAll<HTMLElement>('.breed-deck__card')]
    const photo = node.querySelector<HTMLImageElement>('.breed-deck__card--photo img')
    let imageReady = Boolean(photo?.complete && photo.naturalWidth > 0)
    let sidesIn = false
    let sideTimer = 0
    const update = () => {
      const cards = cardsOf()
      if (motion.matches) {
        node.style.setProperty('--side', '1')
        node.querySelectorAll<HTMLElement>('.breed-deck__side').forEach(panel => { panel.inert = false })
        cards.forEach(card => {
          card.style.transform = ''
          card.style.opacity = ''
          card.style.zIndex = ''
          card.inert = false
        })
        setActiveCard(0)
        placePhotoLink(node, 0)
        return
      }
      const { dwell, travel } = deckScroll(node)
      const pinned = Math.max(0, -node.getBoundingClientRect().top)
      const passed = Math.min(travel, Math.max(0, pinned - dwell))
      const cursor = (passed / travel) * Math.max(1, cards.length - 1)
      const reveal = Math.min(1, Math.max(0, (window.innerHeight * 0.78 - node.getBoundingClientRect().top) / (window.innerHeight * 0.42)))
      const side = Math.max(0, 1 - cursor * 1.35) * reveal
      node.style.setProperty('--side', side.toFixed(3))
      const settled = imageReady && side > 0.9 && cursor < 0.18
      if (!settled) {
        sidesIn = false
        if (sideTimer) { window.clearTimeout(sideTimer); sideTimer = 0 }
      } else if (!sidesIn && !sideTimer) {
        sideTimer = window.setTimeout(() => {
          sideTimer = 0
          sidesIn = true
          update()
        }, 860)
      }
      const copy = sidesIn ? side : 0
      node.style.setProperty('--copy', copy.toFixed(3))
      if (sidesIn) node.dataset.sides = 'in'
      else delete node.dataset.sides
      node.querySelectorAll<HTMLElement>('.breed-deck__side').forEach(panel => { panel.inert = copy < 0.55 })
      cards.forEach((card, index) => {
        const delta = index - cursor
        card.inert = Math.abs(delta) > 0.55
        if (delta > 3.4) {
          card.style.opacity = '0'
          card.style.zIndex = '0'
          card.style.transform = 'translateY(72px) scale(.9)'
          return
        }
        if (delta > 0) {
          const depth = Math.min(delta, 3)
          card.style.opacity = '1'
          card.style.zIndex = String(8 - Math.round(depth))
          card.style.transform = `translateY(${(depth * 28).toFixed(1)}px) scale(${(1 - depth * 0.012).toFixed(3)})`
          return
        }
        const gone = Math.max(delta, -1.15)
        card.style.opacity = Math.max(0, 1 + gone * 0.92).toFixed(3)
        card.style.zIndex = '24'
        card.style.transform = `translate(${(gone * -14).toFixed(1)}%, ${(gone * 188).toFixed(1)}%) rotate(${(gone * 14).toFixed(2)}deg)`
      })
      const scroller = document.scrollingElement
      if (scroller) {
        const deckTop = node.getBoundingClientRect().top + scroller.scrollTop
        const step = travel / Math.max(1, cards.length - 1)
        const measure = cards[1]
        const pedigree = cards[2]
        if (measure) measure.dataset.anchor = String(Math.round(deckTop + dwell + step))
        if (pedigree) pedigree.dataset.anchor = String(Math.round(deckTop + dwell + step * 2))
      }
      const rounded = Math.min(cards.length - 1, Math.max(0, Math.round(cursor)))
      setActiveCard(current => current === rounded ? current : rounded)
      placePhotoLink(node, cursor)
    }
    const onPhoto = () => {
      imageReady = true
      update()
    }
    update()
    photo?.addEventListener('load', onPhoto)
    document.addEventListener('scroll', update, { passive: true, capture: true })
    window.addEventListener('resize', update)
    motion.addEventListener('change', update)
    return () => {
      if (sideTimer) window.clearTimeout(sideTimer)
      photo?.removeEventListener('load', onPhoto)
      document.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      motion.removeEventListener('change', update)
    }
  }, [horseId])

  useEffect(() => {
    const stage = deckRef.current?.querySelector<HTMLElement>('.breed-deck__stage')
    const cursor = stage?.querySelector<HTMLElement>('.breed-deck__cursor')
    if (!stage || !cursor) return
    const fine = window.matchMedia('(pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduce.matches) return

    let frame = 0
    let primed = false
    let x = 0
    let y = 0
    let px = 0
    let py = 0
    const place = () => {
      const dx = x - px
      const dy = y - py
      px += dx * 0.45
      py += dy * 0.45
      const speed = Math.hypot(dx, dy)
      cursor.style.setProperty('--x', `${px}px`)
      cursor.style.setProperty('--y', `${py}px`)
      cursor.style.setProperty('--move', Math.min(speed / 28, 1).toFixed(3))
      if (speed > 0.6) cursor.style.setProperty('--angle', `${Math.atan2(dy, dx)}rad`)
      frame = Math.hypot(x - px, y - py) > 0.3 ? requestAnimationFrame(place) : 0
    }
    const fieldOf = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return ''
      if (target.closest('input, textarea, select')) return ''
      if (target.closest('a, button, [role="tab"], summary, label')) return 'press'
      return 'view'
    }
    const onMove = (event: PointerEvent) => {
      const field = fieldOf(event.target)
      if (!field) {
        delete stage.dataset.cursor
        return
      }
      if (!primed) {
        primed = true
        px = event.clientX
        py = event.clientY
      }
      stage.dataset.cursor = field
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(place)
    }
    const clear = () => {
      delete stage.dataset.cursor
      delete stage.dataset.cursorDown
    }
    const onDown = () => { if (stage.dataset.cursor) stage.dataset.cursorDown = 'true' }
    const onUp = () => { delete stage.dataset.cursorDown }
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', clear)
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    return () => {
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', clear)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
    }
  }, [horseId])

  useEffect(() => {
    const node = deckRef.current
    const scroller = document.scrollingElement
    if (!node || !scroller) return
    const requested = new URLSearchParams(window.location.search).get('tab')
    const index = requested ? tabCard[requested] : undefined
    const { dwell, travel } = deckScroll(node)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (index !== undefined && reduce) {
      document.getElementById(`horse-card-${index}`)?.scrollIntoView({ block: 'start' })
      return
    }
    const top = node.getBoundingClientRect().top + scroller.scrollTop
    const destination = index === undefined ? top : top + dwell + (index / (cardTitles.length - 1)) * travel
    if (index !== undefined || scroller.scrollTop > top + 8) scroller.scrollTop = destination
  }, [horseId])

  if (!horse) {
    return <BreedingFrame title="未找到马匹" description="这个编号没有对应的演示档案。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: '/breeding/horses' }, { label: '未找到' }]}>
      <div className="breed-empty"><p>没有编号为 {horseId} 的档案。</p><Link className="breed-button" to="/breeding/horses">返回列表</Link></div>
    </BreedingFrame>
  }

  const base = bases.find(item => item.base_id === horse.base_id)
  const sire = horses.find(item => item.horse_id === horse.sire_horse_id)
  const dam = horses.find(item => item.horse_id === horse.dam_horse_id)
  const mine = {
    growth: growth.filter(item => item.horse_id === horse.horse_id),
  }
  const onSave = (form: FormData) => {
    const input: HorseDraft = {
      name: String(form.get('name') ?? ''),
      coat_color: String(form.get('coat_color') ?? ''),
      birth_date: String(form.get('birth_date') ?? ''),
      base_id: String(form.get('base_id') ?? ''),
      sire_horse_id: String(form.get('sire_horse_id') ?? ''),
      dam_horse_id: String(form.get('dam_horse_id') ?? ''),
      confirmParents: form.get('confirmParents') === 'on',
    }
    const result = saveHorse(horse.horse_id, input)
    if (!result.ok) { setErrors(result.errors); return }
    setErrors([])
    setNotice(result.notice)
    setEditing(false)
  }

  const demo = demoDossier(horse.horse_id)
  const birthText = horse.birth_date ?? `演示 ${demo.birth}`
  const coatText = horse.coat_color ?? `演示 ${demo.coat}`
  const latestOf = (code: MetricCode) => {
    const real = mine.growth.filter(item => item.metric_code === code).sort((a, b) => a.record_date.localeCompare(b.record_date)).at(-1)
    if (real) return { value: real.value, unit: real.unit, date: real.record_date, simulated: false }
    const fallback = demo.measures.filter(item => item.metric === code).at(-1)
    return { value: fallback?.value ?? 0, unit: fallback?.unit ?? metricLabel[code].unit, date: fallback?.date ?? '', simulated: true }
  }
  const heightNow = latestOf('height')

  const showCard = (index: number) => {
    const node = deckRef.current
    const scroller = document.scrollingElement
    const next = new URLSearchParams(params)
    next.set('tab', cardTabKeys[index] ?? 'subject')
    setParams(next, { replace: true, preventScrollReset: true })
    if (!node || !scroller) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveCard(index)
      document.getElementById(`horse-card-${index}`)?.scrollIntoView({ block: 'start', behavior: 'auto' })
      return
    }
    const { dwell, travel } = deckScroll(node)
    const top = node.getBoundingClientRect().top + scroller.scrollTop
    const destination = top + dwell + (index / (cardTitles.length - 1)) * travel
    glideTo(destination)
  }

  return <BreedingFrame title={horse.name} description={`${horse.horse_id} 的演示档案。`} deck sectionNav={false} crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: `/breeding/horses${list}` }, { label: `${horse.name} ${horse.horse_id}` }]}>
    <div className="breed-deck" ref={deckRef} style={{ height: `${(cardTitles.length + 1) * 100}vh` }}>
      <div className="breed-deck__stage">
        <nav className="breed-deck__path" aria-label="面包屑">
          <ol>
            <li><Link to="/breeding">数字育种</Link></li>
            <li><Link to={`/breeding/horses${list}`}>一马一档</Link></li>
            <li><span aria-current="page">{horse.name} {horse.horse_id}</span></li>
          </ol>
        </nav>
        <svg className="breed-deck__lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M-40 110c160 42 250-68 410-16s230 86 390 24 240-58 420-8" />
          <path d="M-40 210c150 28 270-52 430 12s240 64 380 10 230-40 400 14" />
          <path d="M-40 330c180 22 250-78 440-4s210 80 360 16 250-36 420 18" />
          <path d="M-40 460c140 48 290-36 450 20s200 54 360-10 250 28 410 16" />
          <path d="M-40 580c170 18 260-58 440 10s230 62 380 2 220-28 400 18" />
        </svg>
        <div className="breed-deck__pile">
          <article className="breed-deck__card breed-deck__card--photo" id="horse-card-0">
            <img src={horse.photo} alt={`${horse.name}的示意图，不是实拍`} />
            <h1 className="breed-deck__name">{horse.name}</h1>
            <aside className="breed-deck__side breed-deck__side--left" aria-hidden={activeCard !== 0}>
              <p>档案</p>
              <ul>
                <li><span>性别</span>{sexLabel[horse.sex]}</li>
                <li><span>出生</span>{birthText}</li>
                <li><span>毛色</span>{coatText}</li>
                <li><span>体高</span>{heightNow.value} {heightNow.unit}{heightNow.simulated ? ' · 演示模拟' : ''}</li>
              </ul>
            </aside>
            <aside className="breed-deck__side breed-deck__side--right" aria-hidden={activeCard !== 0}>
              <p>在册</p>
              <ul>
                <li><span>编号</span>{horse.horse_id}</li>
                <li><span>所在</span><button type="button" className="breed-button--text" onClick={() => setBaseOpen(true)}>{base?.name ?? '基地待补充'}</button></li>
                <li><span>状态</span><button type="button" className="breed-button--text" onClick={() => setStatusOpen(true)}>{statusLabel[horse.status]} · {dossierLabel[dossierOf(horse)]}</button></li>
                <li><span>父马</span>{sire ? <Link to={`/breeding/horses/${sire.horse_id}`}>{sire.name}</Link> : '资料待补充'} · {verificationLabel[horse.sire_verification]}</li>
                <li><span>母马</span>{dam ? <Link to={`/breeding/horses/${dam.horse_id}`}>{dam.name}</Link> : '资料待补充'} · {verificationLabel[horse.dam_verification]}</li>
              </ul>
              <button type="button" className="breed-button--text" onClick={() => navigator.clipboard.writeText(horse.horse_id).then(() => setCopied('已复制编号'), () => setCopied('复制失败'))}>复制编号</button>
              {copied ? <p role="status">{copied}</p> : null}
              {notice ? <p role="status">{notice}</p> : null}
            </aside>
            <p className="breed-deck__caption">示意图，不是 {horse.horse_id} 的实拍</p>
          </article>
          <article className="breed-deck__card breed-deck__card--measure" id="horse-card-1">
            <HorseMeasureStory horse={horse} growth={growth} races={competitions} />
          </article>
          <article className="breed-deck__card" id="horse-card-2">
            <RadialPedigree
              horses={withAncestors(horses, pedigreeCenter || horse.horse_id, pedigreeDepth)}
              bases={bases}
              horseId={pedigreeCenter || horse.horse_id}
              originId={horse.horse_id}
              depth={pedigreeDepth}
              onHorseChange={setPedigreeCenter}
              onDepthChange={setPedigreeDepth}
              pedigreeHref={`/breeding/pedigree?horseId=${pedigreeCenter || horse.horse_id}&generations=${pedigreeDepth}`}
              active={activeCard === 2}
            />
          </article>
        </div>
        <img className="breed-deck__link" src={horse.photo} alt="" />
        <div className="breed-deck__cursor" aria-hidden="true"><span></span></div>
        <div className="breed-deck__nav" role="tablist" aria-label="档案卡片">
          <Link className="breed-button breed-button--ghost" to={`/breeding/horses${list}`}>返回列表</Link>
          <button type="button" className="breed-button" onClick={() => setEditing(true)}>编辑档案</button>
          {cardTitles.map((title, index) => <button key={title} type="button" role="tab" aria-selected={activeCard === index} aria-controls={`horse-card-${index}`} onClick={() => showCard(index)}>{String(index + 1).padStart(2, '0')} {title}</button>)}
        </div>
      </div>
    </div>
    <Drawer open={editing} title={`编辑 ${horse.name}`} onClose={() => setEditing(false)}>
      <form className="breed-form" onSubmit={event => { event.preventDefault(); onSave(new FormData(event.currentTarget)) }}>
        <label>名称<input name="name" defaultValue={horse.name} required /></label>
        <label>毛色<input name="coat_color" defaultValue={horse.coat_color ?? ''} placeholder="未知可留空" /></label>
        <label>出生日期<input name="birth_date" type="date" defaultValue={horse.birth_date ?? ''} /></label>
        <label>基地<select name="base_id" defaultValue={horse.base_id}>{bases.map(item => <option key={item.base_id} value={item.base_id}>{item.name}</option>)}</select></label>
        <label>父马编号<input name="sire_horse_id" defaultValue={horse.sire_horse_id ?? ''} /></label>
        <label>母马编号<input name="dam_horse_id" defaultValue={horse.dam_horse_id ?? ''} /></label>
        <label className="breed-check"><input name="confirmParents" type="checkbox" />父母编号若有变更，只记为待核验，不自动视为已确认。</label>
        {errors.map(error => <p key={error.field} className="breed-error" role="alert">{error.message}</p>)}
        <button className="breed-button" type="submit">保存到当前会话</button>
      </form>
    </Drawer>
    <Drawer open={baseOpen} title={base?.name ?? '基地'} onClose={() => setBaseOpen(false)}>
      <p>{base?.region} · {base?.location}</p>
      <p>{base?.description}</p>
    </Drawer>
    <Drawer open={statusOpen} title="档案状态" onClose={() => setStatusOpen(false)}>
      <p>完整度：{dossierLabel[dossierOf(horse)]}。在养状态：{statusLabel[horse.status]}。</p>
      <p>父母关系未核验、被退回或尚无出生日期时，不会显示为完整档案。</p>
    </Drawer>
  </BreedingFrame>
}
