import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { dossierLabel, dossierOf, sexLabel, statusLabel, verificationLabel } from '../labels'
import { buildRadialPedigree, radialMove, type RadialDepth, type RadialNode } from '../pedigree-layout'
import type { BaseRecord, Horse } from '../types'
import './radial-pedigree.css'

export function RadialPedigree({
  horses,
  bases,
  horseId,
  depth,
  onHorseChange,
  onDepthChange,
  pedigreeHref,
  originId,
  active = true,
}: {
  horses: readonly Horse[]
  bases: readonly BaseRecord[]
  horseId: string
  depth: RadialDepth
  onHorseChange?: (horseId: string) => void
  onDepthChange: (depth: RadialDepth) => void
  pedigreeHref?: string
  originId?: string
  active?: boolean
}) {
  const figure = buildRadialPedigree(horses, horseId, depth)
  const center = horses.find(horse => horse.horse_id === horseId)
  const [selectedKey, setSelectedKey] = useState('self')
  const [scale, setScale] = useState(1)
  const [revealed, setRevealed] = useState(1)
  const [spread, setSpread] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const playKey = useRef('')
  const playback = `${horseId}:${depth}:${active ? 'on' : 'off'}`
  if (playKey.current !== playback) {
    playKey.current = playback
    setRevealed(1)
    setScale(1)
    setSpread(false)
    setExpanded(false)
  }
  const shown = figure.nodes.filter(node => node.generation <= revealed)
  const shownKeys = new Set(shown.map(node => node.key))
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>())
  const archiveRef = useRef<HTMLAnchorElement>(null)
  const gridId = useId().replace(/:/g, '')
  const selected = figure.nodes.find(node => node.key === selectedKey) ?? figure.nodes[0]
  const selectedHorse = selected?.horseId ? horses.find(horse => horse.horse_id === selected.horseId) : undefined
  const base = selectedHorse ? bases.find(item => item.base_id === selectedHorse.base_id) : undefined
  const activeKeys = selected ? pathKeys(selected) : new Set<string>()
  const reel = pedigreeReel(figure.nodes, shownKeys, horses)
  const fanCards = fanWindow(reel, selected?.key ?? 'self')
  const [holdFan, setHoldFan] = useState(false)
  const reelKey = reel.map(item => item.node.key).join('|')

  useEffect(() => {
    setSelectedKey('self')
    setScale(1)
  }, [horseId, depth])

  useEffect(() => {
    if (!active) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setRevealed(depth)
      return
    }
    let generation = 1
    let timer = 0
    const step = () => {
      generation += 1
      if (generation > depth) return
      setRevealed(generation)
      timer = window.setTimeout(step, 1150)
    }
    timer = window.setTimeout(step, 720)
    return () => window.clearTimeout(timer)
  }, [active, horseId, depth])

  useEffect(() => {
    if (!active) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setSpread(true)
      return
    }
    const timer = window.setTimeout(() => setSpread(true), 70)
    return () => window.clearTimeout(timer)
  }, [active, horseId, depth])

  useEffect(() => {
    if (!active || revealed < depth) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setExpanded(true)
      return
    }
    const timer = window.setTimeout(() => setExpanded(true), 1300)
    return () => window.clearTimeout(timer)
  }, [active, revealed, depth])

  useEffect(() => {
    if (!active || holdFan || reel.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const order = reel
    const timer = window.setInterval(() => {
      setSelectedKey(current => {
        const index = Math.max(0, order.findIndex(item => item.node.key === current))
        return order[(index + 1) % order.length].node.key
      })
    }, 2600)
    return () => window.clearInterval(timer)
  }, [active, holdFan, reelKey])

  function choose(key: string, focus = false) {
    setSelectedKey(key)
    if (!focus) return
    requestAnimationFrame(() => nodeRefs.current.get(key)?.focus())
  }

  function openNode(node: RadialNode) {
    const home = reel.find(item => item.horse.horse_id === node.horseId)
    choose(home?.node.key ?? node.key)
  }

  function onNodeKey(event: KeyboardEvent<HTMLButtonElement>, key: string) {
    const direction = event.key === 'ArrowLeft' ? 'in'
      : event.key === 'ArrowRight' ? 'out'
        : event.key === 'ArrowUp' ? 'prev'
          : event.key === 'ArrowDown' ? 'next'
            : null
    if (direction) {
      event.preventDefault()
      const next = radialMove(figure, key, direction)
      if (shownKeys.has(next)) choose(next, true)
      return
    }
    if (event.key === 'Enter' && key === selectedKey) {
      event.preventDefault()
      const node = figure.nodes.find(item => item.key === key)
      if (node) openNode(node)
    }
  }

  if (!center || !selected) {
    return <p>档案里没有这匹马，谱系无法展开。</p>
  }

  return <section className={`radial-pedigree${pedigreeHref ? ' radial-pedigree--card' : ''}`} data-expanded={active ? (expanded ? 'true' : 'false') : undefined} aria-label={`${center.name}的谱系`}>
    {onHorseChange && !pedigreeHref ? <label className="breed-field radial-pedigree__picker">选择档案
      <select value={horseId} onChange={event => onHorseChange(event.target.value)}>
        {horses.map(horse => <option key={horse.horse_id} value={horse.horse_id}>{horse.name} · {horse.horse_id}</option>)}
      </select>
    </label> : null}
    <div className="radial-pedigree__board">
      <div className="radial-pedigree__main">
        <header className="radial-pedigree__head">
          <div>
            <h2>{center.name}的谱系</h2>
            <p>由圆心向外读，每一环是一代。向左回到更近的后代，向右走向父系，上下键在同一代里移动，回车查看节点。</p>
            <ul className="radial-pedigree__legend">
              <li><i data-line="sire" />父系</li>
              <li><i data-line="dam" />母系</li>
              <li><i data-line="missing" />未录入</li>
            </ul>
          </div>
        </header>
        <div className="radial-pedigree__viewport">
          <div className="radial-pedigree__stage">
            <div
              className="radial-pedigree__plot"
              data-revealed={revealed}
              style={{
                aspectRatio: `${figure.width} / ${figure.height}`,
                transformOrigin: `${(figure.cx / figure.width) * 100}% ${(figure.cy / figure.height) * 100}%`,
                transform: `translate(${roundScale(-5)}%, ${roundScale((lensFor(revealed) - 1) * -6)}%) scale(${roundScale(lensFor(revealed) * scale)})`,
              }}
            >
              <div className="radial-pedigree__zoom">
                <button type="button" onClick={() => setScale(value => Math.max(0.85, roundScale(value - 0.15)))}>−</button>
                <button type="button" onClick={() => setScale(1)}>适配</button>
                <button type="button" onClick={() => setScale(value => Math.min(1.8, roundScale(value + 0.15)))}>+</button>
              </div>
              <svg viewBox={`0 0 ${figure.width} ${figure.height}`} role="img" aria-label={`${center.name}的祖先连线`}>
                <defs>
                  <pattern id={gridId} width="36" height="36" patternUnits="userSpaceOnUse">
                    <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgb(246 245 233 / .07)" />
                  </pattern>
                </defs>
                <rect width={figure.width} height={figure.height} fill={`url(#${gridId})`} />
                {figure.rings.filter(ring => ring.radius > 0 && shown.some(node => node.generation === ring.generation)).map(ring =>
                  <circle key={ring.generation} cx={figure.cx} cy={figure.cy} r={ring.radius} />)}
                {figure.edges.filter(edge => shownKeys.has(edge.from) && shownKeys.has(edge.to)).map(edge =>
                  <path key={edge.id} d={edge.d} data-link={edge.link} data-verification={edge.verification} data-active={activeKeys.has(edge.from) && activeKeys.has(edge.to) ? 'true' : 'false'} />)}
              </svg>
              <div className="radial-pedigree__nodes" role="group" aria-label="谱系节点">
                {shown.map(node => <button
                  key={node.key}
                  type="button"
                  ref={element => {
                    if (element) nodeRefs.current.set(node.key, element)
                    else nodeRefs.current.delete(node.key)
                  }}
                  className="radial-pedigree__node"
                  data-branch={node.link}
                  data-generation={node.generation}
                  data-place={labelPlace(node, figure.width, figure.height)}
                  data-missing={node.horseId ? 'false' : 'true'}
                  data-verification={node.verification}
                  data-expandable="false"
                  aria-pressed={node.key === selected.key}
                  tabIndex={node.key === selected.key ? 0 : -1}
                  style={{
                    left: `${(node.x / figure.width) * 100}%`,
                    top: `${(node.y / figure.height) * 100}%`,
                    animationDelay: `${Math.min(node.index, 10) * 55}ms`,
                  }}
                  aria-label={nodeLabel(node)}
                  onClick={() => openNode(node)}
                  onKeyDown={event => onNodeKey(event, node.key)}
                >
                  <span className="radial-pedigree__dot" />
                  <span className="radial-pedigree__name">{node.horseId ? node.name : '未录入'}</span>
                </button>)}
              </div>
            </div>
          </div>
        </div>
      </div>
      <aside className="radial-pedigree__dossier" aria-label="节点档案">
        <div
          className="radial-pedigree__fan"
          data-spread={spread ? 'true' : 'false'}
          style={{ transform: `translateX(${fanShift(fanScale(revealed))}px) scale(${fanScale(revealed)})` }}
          onPointerEnter={() => setHoldFan(true)}
          onPointerLeave={() => setHoldFan(false)}
        >
          {fanCards.map(card => {
            const front = card.slot === 2
            return <div
              key={card.node.key}
              className="radial-pedigree__fan-card"
              data-slot={card.slot}
              data-front={front ? 'true' : 'false'}
              role={front ? 'article' : undefined}
              aria-label={front ? `${card.node.name}的档案` : undefined}
            >
              <div className="radial-pedigree__fan-face">
                <img src={card.horse.photo} alt="" />
                {front ? <>
                  <h3>节点档案</h3>
                  <div className="radial-pedigree__sheet-copy">
                    <p className="radial-pedigree__note">示意图，编号 {card.horse.horse_id}</p>
                    <p className="radial-pedigree__code">{card.horse.horse_id}</p>
                    <h4>{card.horse.name}</h4>
                    {card.node.repeated ? <p>同一档案在这棵树里出现多次。</p> : null}
                    <dl>
                      <div><dt>档案类别</dt><dd>{statusLabel[card.horse.status]} · {dossierLabel[dossierOf(card.horse)]}</dd></div>
                      <div><dt>性别</dt><dd>{sexLabel[card.horse.sex]}</dd></div>
                      <div><dt>出生登记</dt><dd>{card.horse.birth_date ?? '待补充'}</dd></div>
                      <div><dt>基地</dt><dd>{base?.name ?? '待补充'}</dd></div>
                      <div><dt>所选血缘路径</dt><dd>{card.node.pathLabel}</dd></div>
                      {card.node.link === 'self' ? null : <div><dt>这条关系</dt><dd>{verificationLabel[card.node.verification]}</dd></div>}
                    </dl>
                    <div className="radial-pedigree__actions">
                      {/^SHM-\d{4}$/.test(card.horse.horse_id)
                        ? <Link ref={archiveRef} to={`/breeding/horses/${card.horse.horse_id}`}>查看完整档案</Link>
                        : null}
                      {onHorseChange && card.horse.horse_id !== horseId
                        ? <button type="button" onClick={() => onHorseChange(card.horse.horse_id)}>以此为中心</button>
                        : null}
                    </div>
                    {pedigreeHref ? <Link className="radial-pedigree__expand" to={pedigreeHref}>展开完整血统树</Link> : null}
                  </div>
                </> : <button
                  type="button"
                  className="radial-pedigree__fan-hit"
                  aria-label={`${card.node.name}，${card.node.pathLabel}`}
                  onClick={() => choose(card.node.key)}
                >
                  <span>{card.node.name}</span>
                </button>}
              </div>
            </div>
          })}
        </div>
      </aside>
    </div>
  </section>
}

function pathKeys(node: RadialNode) {
  const keys = new Set<string>(['self'])
  let built = ''
  for (const step of node.path) {
    built = built ? `${built}/${step}` : step
    keys.add(built)
  }
  return keys
}

function labelPlace(node: RadialNode, width: number, height: number) {
  if (node.generation === 1) return 'below'
  if (node.x > width * 0.8) return 'left'
  if (node.x < width * 0.2) return 'right'
  if (node.y < height * 0.12) return 'below'
  if (node.angle > Math.PI / 2 + 0.28) return 'left'
  if (node.angle < Math.PI / 2 - 0.28) return 'right'
  return 'above'
}

function nodeLabel(node: RadialNode) {
  const name = node.horseId ? node.name : '未录入'
  const mark = node.repeated ? '，同一档案' : ''
  const status = node.link === 'self' ? '' : `，${verificationLabel[node.verification]}`
  return `${name}，${node.pathLabel}${status}${mark}`
}

function pedigreeReel(nodes: readonly RadialNode[], shown: Set<string>, horses: readonly Horse[]) {
  const seen = new Set<string>()
  const reel: { node: RadialNode; horse: Horse }[] = []
  const ordered = nodes.filter(node => node.horseId && shown.has(node.key)).sort((a, b) => a.generation - b.generation || a.index - b.index)
  for (const node of ordered) {
    if (!node.horseId || seen.has(node.horseId)) continue
    seen.add(node.horseId)
    const horse = horses.find(item => item.horse_id === node.horseId)
    if (horse) reel.push({ node, horse })
  }
  return reel
}

function fanWindow(reel: readonly { node: RadialNode; horse: Horse }[], centerKey: string) {
  const count = reel.length
  if (count === 0) return []
  const center = Math.max(0, reel.findIndex(item => item.node.key === centerKey))
  const used = new Set<number>()
  const cards: { slot: number; node: RadialNode; horse: Horse }[] = []
  for (const offset of [-2, -1, 0, 1, 2]) {
    const index = (center + offset + count * 8) % count
    if (count < 5 && used.has(index)) continue
    used.add(index)
    const item = reel[index]
    if (!item) continue
    cards.push({ slot: offset + 2, node: item.node, horse: item.horse })
  }
  return cards
}

function fanScale(revealed: number) {
  const scales = [1.08, 1.05, 1.02, 1, 1]
  return scales[Math.min(Math.max(revealed, 1), scales.length) - 1] ?? 1
}

function fanShift(scale: number) {
  return Math.round(-16 - (scale - 1) * 80)
}

function lensFor(revealed: number) {
  const lenses = [2.12, 1.84, 1.58, 1.34, 1.12]
  return lenses[Math.min(Math.max(revealed, 1), lenses.length) - 1] ?? 1.38
}

function roundScale(value: number) {
  return Math.round(value * 100) / 100
}
