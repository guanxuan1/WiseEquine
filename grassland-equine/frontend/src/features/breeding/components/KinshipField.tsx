import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Brand } from '../../../components/brand/Brand'
import { buildKinshipGraph, type KinBody } from '../kinship-layout'
import { sexLabel, statusLabel, verificationLabel } from '../labels'
import type { BaseRecord, Horse } from '../types'
import './kinship-field.css'

interface Turn {
  yaw: number
  pitch: number
  zoom: number
}

interface Projected {
  x: number
  y: number
  depth: number
  z: number
}

export function KinshipField({
  horses,
  bases,
  horseId,
  onHorseChange,
}: {
  horses: readonly Horse[]
  bases: readonly BaseRecord[]
  horseId: string | null
  onHorseChange: (id: string) => void
}) {
  const navigate = useNavigate()
  const graph = useMemo(() => buildKinshipGraph(horses), [horses])
  shownReach = 280
  for (const body of graph.bodies) {
    if (body.kind === 'dust') continue
    shownReach = Math.max(shownReach, Math.hypot(body.x, body.y, body.z) + body.r + 16)
  }
  const [hover, setHover] = useState<string | null>(null)
  const [finder, setFinder] = useState('')
  const [finderOpen, setFinderOpen] = useState(false)
  const [finderCursor, setFinderCursor] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const hits = useRef(new Map<string, SVGCircleElement>())
  const labels = useRef(new Map<string, SVGTextElement>())
  const turn = useRef<Turn>({ yaw: 0.35, pitch: 0.42, zoom: 1 })
  const drag = useRef<{ x: number, y: number, yaw: number, pitch: number, moved: boolean } | null>(null)
  const hoverRef = useRef<string | null>(null)
  const horseIdRef = useRef(horseId)
  hoverRef.current = hover
  horseIdRef.current = horseId

  const byId = useMemo(() => new Map(horses.map(horse => [horse.horse_id, horse])), [horses])
  const bodyById = useMemo(() => new Map(graph.bodies.map(body => [body.id, body])), [graph.bodies])
  const children = useMemo(() => {
    const map = new Map<string, Horse[]>()
    for (const horse of horses) {
      for (const parentId of [horse.sire_horse_id, horse.dam_horse_id]) {
        if (!parentId || !byId.has(parentId)) continue
        const list = map.get(parentId) ?? []
        list.push(horse)
        map.set(parentId, list)
      }
    }
    return map
  }, [horses, byId])

  const byName = (left: Horse, right: Horse) => left.name.localeCompare(right.name, 'zh')
  const listed = horses.filter(horse => Number(horse.horse_id.slice(4)) <= 100).sort(byName)
  const added = horses.filter(horse => Number(horse.horse_id.slice(4)) > 50).sort(byName)
  const named = graph.horses.filter(body => body.kind === 'hub').length
  const parentChecks = listed.flatMap(horse => [horse.sire_verification, horse.dam_verification])
  const countOf = (list: readonly Horse[], pick: (horse: Horse) => boolean) => list.filter(pick).length
  const groups: (readonly (readonly [string, number])[])[] = [
    [
      ['在册', listed.length] as const,
      ['图上', horses.length] as const,
      ['标出马名', named] as const,
      ['演示后代', added.length] as const,
    ],
    [
      ['公马', countOf(listed, horse => horse.sex === 'stallion')] as const,
      ['母马', countOf(listed, horse => horse.sex === 'mare')] as const,
      ['骟马', countOf(listed, horse => horse.sex === 'gelding')] as const,
    ],
    bases.map(base => [base.name, countOf(listed, horse => horse.base_id === base.base_id)] as const),
    (Object.keys(statusLabel) as (keyof typeof statusLabel)[])
      .map(status => [statusLabel[status], countOf(listed, horse => horse.status === status)] as const),
    (Object.keys(verificationLabel) as (keyof typeof verificationLabel)[])
      .map(status => [`父母${verificationLabel[status]}`, parentChecks.filter(item => item === status).length] as const),
  ].map(group => group.filter(row => Number(row[1]) > 0)).filter(group => group.length > 0)
  const focusId = hover || horseId
  const lit = useMemo(() => {
    if (!focusId) return null
    const set = new Set<string>([focusId])
    const horse = byId.get(focusId)
    const node = bodyById.get(focusId)
    if (node) set.add(node.hubId)
    if (horse?.sire_horse_id) set.add(horse.sire_horse_id)
    if (horse?.dam_horse_id) set.add(horse.dam_horse_id)
    for (const child of children.get(focusId) ?? []) set.add(child.horse_id)
    return set
  }, [focusId, byId, bodyById, children])
  const litRef = useRef(lit)
  litRef.current = lit

  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const context = canvas.getContext('2d')
    if (!context) return
    const hubSprite = makeBall('#dcf09d')
    const kinSprite = makeBall('#f6f5e9')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 0

    const paint = (now: number) => {
      const rect = stage.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, rect.width)
      const height = Math.max(1, rect.height)
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, width, height)
      const still = motion.matches
      const breathe = still ? 0 : 1
      const { yaw, pitch, zoom } = turn.current
      const placed = new Map<string, Projected>()
      const points = graph.bodies.map(body => {
        const wave = Math.sin(now * 0.0016 + body.phase) * breathe
        const outward = normalize(body)
        const point = project({
          x: body.x + outward.x * wave * (body.kind === 'hub' ? 10 : 6),
          y: body.y + outward.y * wave * (body.kind === 'hub' ? 10 : 6),
          z: body.z + outward.z * wave * (body.kind === 'hub' ? 10 : 6),
        }, yaw, pitch, zoom, width, height)
        placed.set(body.id, point)
        return { body, point, wave }
      })
      points.sort((a, b) => a.point.z - b.point.z)

      drawSphere(context, yaw, pitch, zoom, width, height)
      const active = litRef.current
      for (const edge of graph.edges) {
        const from = placed.get(edge.from)
        const to = placed.get(edge.to)
        if (!from || !to) continue
        const on = active ? edge.kind === 'mote' ? active.has(edge.from) : active.has(edge.from) && active.has(edge.to) : false
        const faded = active && !on
        const depth = (from.depth + to.depth) / 2
        context.beginPath()
        context.moveTo(from.x, from.y)
        context.lineTo(to.x, to.y)
        const pending = edge.verification === 'pending' || edge.verification === 'rejected'
        context.setLineDash(pending ? [3, 4] : [])
        context.lineWidth = edge.kind === 'mote' ? 0.6 : 1
        context.strokeStyle = `rgba(220, 240, 157, ${faded ? 0.04 : edge.kind === 'mote' ? 0.16 : 0.34 * Math.min(from.depth, to.depth)})`
        context.globalAlpha = Math.max(0.15, Math.min(1, depth))
        context.stroke()
      }
      context.setLineDash([])
      context.globalAlpha = 1

      for (const item of points) {
        const { body, point, wave } = item
        const on = active ? body.kind === 'mote' || body.kind === 'dust' ? active.has(body.hubId) : active.has(body.id) : false
        if (body.kind === 'dust' || body.kind === 'mote') {
          const alpha = (active && !on ? 0.08 : body.kind === 'dust' ? 0.35 : 0.8) * clamp(point.depth, 0.35, 1.15)
          const radius = Math.max(0.6, body.r * point.depth * (1 + wave * 0.18))
          context.beginPath()
          context.fillStyle = `rgba(246, 245, 233, ${alpha})`
          context.arc(point.x, point.y, radius, 0, Math.PI * 2)
          context.fill()
          continue
        }
        const alpha = active && !on ? 0.12 : clamp(0.45 + point.depth * 0.45, 0.28, 1)
        const radius = Math.max(2, body.r * point.depth * (1 + wave * (body.kind === 'hub' ? 0.08 : 0.05)))
        if (body.kind === 'hub') {
          context.beginPath()
          context.fillStyle = `rgba(220, 240, 157, ${(0.1 + wave * 0.04) * (active && !on ? 0.25 : 1)})`
          context.arc(point.x, point.y, radius * 2.5, 0, Math.PI * 2)
          context.fill()
        }
        context.save()
        context.globalAlpha = alpha
        context.drawImage(body.kind === 'hub' ? hubSprite : kinSprite, point.x - radius, point.y - radius, radius * 2, radius * 2)
        context.beginPath()
        context.strokeStyle = body.kind === 'hub' ? 'rgba(220, 240, 157, 0.9)' : 'rgba(246, 245, 233, 0.72)'
        context.lineWidth = body.kind === 'hub' ? 1.6 : 1
        context.arc(point.x, point.y, radius * 1.08, 0, Math.PI * 2)
        context.stroke()
        const hit = hits.current.get(body.id)
        if (hit?.matches(':focus-visible')) {
          context.strokeStyle = '#dcf09d'
          context.lineWidth = 2
          context.arc(point.x, point.y, radius + 5, 0, Math.PI * 2)
          context.stroke()
        }
        context.restore()
        if (hit) {
          hit.setAttribute('cx', String(point.x))
          hit.setAttribute('cy', String(point.y))
          hit.setAttribute('r', String(Math.max(radius + 6, 12)))
        }
        const label = labels.current.get(body.id)
        if (label) {
          const show = body.kind === 'hub' && (point.z > -40 || Boolean(on))
          label.setAttribute('x', String(point.x))
          label.setAttribute('y', String(point.y + radius + 16))
          label.style.opacity = show ? String(alpha) : '0'
        }
      }
    }

    const tick = (now: number) => {
      if (!motion.matches && !drag.current && !hoverRef.current) {
        const dt = Math.min(40, last ? now - last : 16)
        turn.current.yaw += dt * 0.00022 * (horseIdRef.current ? 0.35 : 1)
      }
      last = now
      paint(now)
      frame = requestAnimationFrame(tick)
    }

    paint(performance.now())
    if (!motion.matches) frame = requestAnimationFrame(tick)
    const onMotion = () => {
      cancelAnimationFrame(frame)
      if (motion.matches) paint(0)
      else frame = requestAnimationFrame(tick)
    }
    motion.addEventListener('change', onMotion)
    const resize = new ResizeObserver(() => paint(performance.now()))
    resize.observe(stage)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', onMotion)
      resize.disconnect()
    }
  }, [graph])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const onWheel = (event: WheelEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('.kin-card, .kin-tools, .kin-search')) return
      event.preventDefault()
      turn.current.zoom = clamp(turn.current.zoom * Math.exp(-event.deltaY * 0.001), 0.72, 1.85)
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [])

  const cardHorse = focusId ? byId.get(focusId) : undefined
  const chosen = horseId ? byId.get(horseId) : undefined
  const needle = finder.trim().toLowerCase()
  const finderHits = needle
    ? horses.filter(horse => horse.name.toLowerCase().includes(needle) || horse.horse_id.toLowerCase().includes(needle)).slice(0, 5)
    : []
  const baseName = bases.find(base => base.base_id === cardHorse?.base_id)?.name

  function face(id: string) {
    const body = bodyById.get(id)
    if (!body) return
    turn.current.yaw = Math.atan2(-body.x, body.z)
    turn.current.pitch = clamp(Math.atan2(body.y, Math.hypot(body.x, body.z)) * 0.65, -0.7, 0.7)
  }

  function pick(id: string, frame = false) {
    if (!bodyById.has(id)) return
    if (frame) face(id)
    setHover(id)
    onHorseChange(id)
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const target = event.target
    if (target instanceof Element && target.closest('.kin-hit')) return
    drag.current = { x: event.clientX, y: event.clientY, yaw: turn.current.yaw, pitch: turn.current.pitch, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (Math.hypot(dx, dy) > 4) current.moved = true
    turn.current.yaw = current.yaw + dx * 0.005
    turn.current.pitch = clamp(current.pitch + dy * 0.005, -0.9, 0.9)
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    drag.current = null
    if (!current || current.moved) return
    const target = event.target
    if (target instanceof Element && target.closest('.kin-hit')) return
    setHover(null)
    onHorseChange('')
  }

  return <section className={`kinship${lit ? ' is-lit' : ''}`} aria-label="全部在册马的血统谱系">
    <div
      ref={stageRef}
      className="kinship__stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <canvas ref={canvasRef} />
      <svg className="kinship__hits" role="group">
        {graph.horses.map(body => <g key={body.id}>
          <circle
            ref={node => { if (node) hits.current.set(body.id, node); else hits.current.delete(body.id) }}
            className="kin-hit"
            role="button"
            tabIndex={0}
            aria-pressed={horseId === body.id}
            aria-label={`${body.name}，${body.id}`}
            onPointerEnter={() => setHover(body.id)}
            onPointerLeave={event => {
              const next = event.relatedTarget
              if (next instanceof Element && next.closest('.kin-card')) return
              setHover(current => current === body.id ? null : current)
            }}
            onClick={() => pick(body.id)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                pick(body.id, true)
              }
            }}
          />
          {body.kind === 'hub' ? <text
            ref={node => { if (node) labels.current.set(body.id, node); else labels.current.delete(body.id) }}
            className="kin-label"
            textAnchor="middle"
          >{body.name}</text> : null}
        </g>)}
      </svg>
    </div>
    <div className="kin-chrome kin-chrome--start">
      <Brand />
      <Link
        className="kin-back"
        to="/breeding"
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
          const index = (window.history.state as { idx?: number } | null)?.idx
          if (typeof index !== 'number' || index <= 0) return
          event.preventDefault()
          navigate(-1)
        }}
      >返回首页</Link>
      <div className="kin-brief">
        <h1>全部在册马</h1>
        <dl className="kin-sheet">
          {groups.flatMap((group, groupIndex) => group.map(([label, count], rowIndex) => <div key={label} className={groupIndex > 0 && rowIndex === 0 ? 'is-group' : undefined}>
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>))}
        </dl>
        <div className={`kin-pick${finderOpen ? ' is-open' : ''}`}>
          <label htmlFor="kin-find">查找</label>
          <input
            id="kin-find"
            role="combobox"
            aria-expanded={finderOpen}
            aria-controls="kin-find-list"
            aria-autocomplete="list"
            placeholder="马名或编号"
            value={finderOpen ? finder : chosen ? `${chosen.name}  ${chosen.horse_id}` : ''}
            onFocus={() => { setFinder(''); setFinderOpen(true); setFinderCursor(0) }}
            onBlur={() => setFinderOpen(false)}
            onChange={event => { setFinder(event.target.value); setFinderOpen(true); setFinderCursor(0) }}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setFinderCursor(index => Math.min(index + 1, Math.max(finderHits.length - 1, 0)))
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                setFinderCursor(index => Math.max(index - 1, 0))
              } else if (event.key === 'Enter' && finderHits[finderCursor]) {
                event.preventDefault()
                pick(finderHits[finderCursor].horse_id, true)
                setFinderOpen(false)
              } else if (event.key === 'Escape') setFinderOpen(false)
            }}
          />
          {finderOpen && finderHits.length ? <ul id="kin-find-list" role="listbox">
            {finderHits.map((horse, index) => <li key={horse.horse_id} role="option" aria-selected={index === finderCursor}>
              <button
                type="button"
                className={index === finderCursor ? 'is-current' : undefined}
                onPointerDown={event => {
                  event.preventDefault()
                  pick(horse.horse_id, true)
                  setFinderOpen(false)
                }}
              >
                <span>{horse.name}</span>
                <small>{horse.horse_id}</small>
              </button>
            </li>)}
          </ul> : null}
        </div>
      </div>
    </div>
    <div className="kin-chrome kin-chrome--end kin-tools">
      <button type="button" onClick={() => { turn.current = { yaw: 0.35, pitch: 0.42, zoom: 1 } }}>重置视图</button>
    </div>
    <ul className="kin-legend">
      <li><i className="kin-swatch" />有后代的马</li>
      <li><i className="kin-swatch kin-swatch--kin" />其余马匹</li>
      <li><i className="kin-swatch kin-swatch--mote" />这一簇的放射，不是另一匹马</li>
    </ul>
    <p className="kin-hint">拖拽空白旋转球体 · 滚轮缩放 · 悬停节点查看关联</p>
    {cardHorse ? <HorseCard
      key={cardHorse.horse_id}
      horse={cardHorse}
      baseName={baseName}
      sire={cardHorse.sire_horse_id ? byId.get(cardHorse.sire_horse_id) : undefined}
      dam={cardHorse.dam_horse_id ? byId.get(cardHorse.dam_horse_id) : undefined}
      offspring={children.get(cardHorse.horse_id) ?? []}
      onPick={pick}
      onLeave={() => setHover(null)}
    /> : null}
  </section>
}

function HorseCard({
  horse,
  baseName,
  sire,
  dam,
  offspring,
  onPick,
  onLeave,
}: {
  horse: Horse
  baseName: string | undefined
  sire: Horse | undefined
  dam: Horse | undefined
  offspring: Horse[]
  onPick: (id: string) => void
  onLeave: () => void
}) {
  return <article className="kin-card" onPointerLeave={onLeave}>
    <header>
      <img src={horse.photo} alt="" />
      <div>
        <h2>{horse.name}</h2>
        <p>{horse.horse_id} · {sexLabel[horse.sex]}{horse.coat_color ? ` · ${horse.coat_color}` : ''}</p>
      </div>
    </header>
    <dl>
      <dt>父</dt>
      <dd>{sire ? `${sire.name} · ${verificationLabel[horse.sire_verification]}` : '资料待补充'}</dd>
      <dt>母</dt>
      <dd>{dam ? `${dam.name} · ${verificationLabel[horse.dam_verification]}` : '资料待补充'}</dd>
      <dt>所在</dt>
      <dd>{baseName ?? '演示场'}</dd>
    </dl>
    {offspring.length ? <>
      <p>后代 {offspring.length} 匹</p>
      <ul>
        {offspring.map(child => <li key={child.horse_id}><button type="button" onClick={() => onPick(child.horse_id)}>{child.name}</button></li>)}
      </ul>
    </> : <p>档案里还没有后代。</p>}
    <div className="kin-card__foot">
      {Number(horse.horse_id.slice(4)) <= 100
        ? <Link className="breed-button" to={`/breeding/horses/${horse.horse_id}`}>打开这匹马的档案</Link>
        : <p className="kin-card__note">这一匹是谱系上补的演示后代，一马一档里还没有档案。</p>}
      <p className="kin-card__note">照片是示意图，不是这个编号的实拍。</p>
    </div>
  </article>
}

let shownReach = 400
const fitMemo = { width: 0, height: 0, zoom: 0, reach: 0, fit: 1 }

function frameFit(width: number, height: number, zoom: number) {
  if (fitMemo.width === width && fitMemo.height === height && fitMemo.zoom === zoom && fitMemo.reach === shownReach) return fitMemo.fit
  const reach = shownReach
  let worst = reach
  for (let step = 0; step <= 32; step += 1) {
    const angle = step / 32 * Math.PI
    const z = Math.cos(angle) * reach
    worst = Math.max(worst, Math.abs(Math.sin(angle)) * reach * (860 / (860 - z)))
  }
  const fit = Math.max(Math.min(width, height) * 0.5 - 36, 80) / worst * zoom
  fitMemo.width = width
  fitMemo.height = height
  fitMemo.zoom = zoom
  fitMemo.reach = reach
  fitMemo.fit = fit
  return fit
}

function project(point: { x: number, y: number, z: number }, yaw: number, pitch: number, zoom: number, width: number, height: number): Projected {
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const x1 = point.x * cosY + point.z * sinY
  let z = -point.x * sinY + point.z * cosY
  const cosX = Math.cos(pitch)
  const sinX = Math.sin(pitch)
  const y1 = point.y * cosX - z * sinX
  z = point.y * sinX + z * cosX
  const depth = 860 / (860 - z)
  const fit = frameFit(width, height, zoom)
  return { x: width * 0.5 + x1 * depth * fit, y: height * 0.53 - y1 * depth * fit, depth, z }
}

function drawSphere(context: CanvasRenderingContext2D, yaw: number, pitch: number, zoom: number, width: number, height: number) {
  context.save()
  context.strokeStyle = 'rgba(220, 240, 157, 0.14)'
  context.lineWidth = 1
  for (const lat of [-0.7, -0.35, 0, 0.35, 0.7]) {
    trace(context, 48, index => {
      const turn = index / 48 * Math.PI * 2
      const y = Math.sin(lat) * 250
      const ring = Math.cos(lat) * 250
      return project({ x: Math.cos(turn) * ring, y, z: Math.sin(turn) * ring }, yaw, pitch, zoom, width, height)
    })
  }
  for (let lon = 0; lon < 6; lon += 1) {
    const turn = lon / 6 * Math.PI
    trace(context, 36, index => {
      const lat = -Math.PI / 2 + index / 36 * Math.PI
      return project({
        x: Math.cos(turn) * Math.cos(lat) * 250,
        y: Math.sin(lat) * 250,
        z: Math.sin(turn) * Math.cos(lat) * 250,
      }, yaw, pitch, zoom, width, height)
    })
  }
  context.restore()
}

function trace(context: CanvasRenderingContext2D, steps: number, at: (index: number) => Projected) {
  context.beginPath()
  for (let index = 0; index <= steps; index += 1) {
    const point = at(index === steps ? 0 : index)
    if (index === 0) context.moveTo(point.x, point.y)
    else context.lineTo(point.x, point.y)
  }
  context.stroke()
}

function makeBall(color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) return canvas
  const glow = context.createRadialGradient(32, 32, 8, 32, 32, 30)
  glow.addColorStop(0, color)
  glow.addColorStop(1, 'rgba(17, 22, 15, 0)')
  context.fillStyle = glow
  context.beginPath()
  context.arc(32, 32, 30, 0, Math.PI * 2)
  context.fill()
  const body = context.createRadialGradient(24, 22, 2, 34, 34, 26)
  body.addColorStop(0, '#f6f5e9')
  body.addColorStop(0.42, color)
  body.addColorStop(1, '#1a2218')
  context.fillStyle = body
  context.beginPath()
  context.arc(32, 32, 22, 0, Math.PI * 2)
  context.fill()
  return canvas
}

function normalize(body: KinBody) {
  const length = Math.hypot(body.x, body.y, body.z) || 1
  return { x: body.x / length, y: body.y / length, z: body.z / length }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
