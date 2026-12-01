import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { ageLabel, sexLabel, verificationLabel } from '../../features/breeding/labels'
import { buildPedigree, pedigreeNodeSize, type PedigreeLine } from '../../features/breeding/pedigree-layout'
import { useBreeding } from '../../features/breeding/store'
import type { Verification } from '../../features/breeding/types'

export default function PedigreePage() {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const [params, setParams] = useSearchParams()
  const horseId = horses.some(horse => horse.horse_id === params.get('horseId')) ? params.get('horseId') ?? 'SHM-0001' : 'SHM-0001'
  const generations = [2, 3, 4, 5].includes(Number(params.get('generations'))) ? Number(params.get('generations')) : 2
  const line = isLine(params.get('line')) ? params.get('line') as PedigreeLine : 'all'
  const status = isStatus(params.get('status')) ? params.get('status') as Verification : 'all'
  const [expanded, setExpanded] = useState<string[]>([])
  const [pending, setPending] = useState('')
  const [selected, setSelected] = useState(horseId)
  const [keyword, setKeyword] = useState('')
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 24, y: 24 })
  const drag = useRef<{ x: number, y: number, ox: number, oy: number } | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const figure = buildPedigree(horses, horseId, generations, line, expanded, status)
  const selectedHorse = horses.find(horse => horse.horse_id === selected)
  const matches = horses.filter(horse => keyword.trim() && `${horse.horse_id}${horse.name}`.toLowerCase().includes(keyword.trim().toLowerCase())).slice(0, 6)

  useEffect(() => { setSelected(horseId) }, [horseId])
  useEffect(() => {
    const node = board.current
    if (!node) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      setScale(current => Math.min(1.8, Math.max(0.45, current + (event.deltaY < 0 ? 0.08 : -0.08))))
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [])

  function patch(values: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) next.set(key, value)
    if (!next.get('horseId')) next.set('horseId', horseId)
    setParams(next, { replace: true })
  }

  function expand(id: string) {
    setPending(id)
    window.setTimeout(() => {
      setExpanded(current => current.includes(id) ? current : [...current, id])
      setPending('')
    }, 220)
  }

  return <BreedingFrame title="血统谱系" description="按马匹查看演示谱系，缺失和待核验关系分开显示。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '血统谱系' }]}>
    <header className="breed-pagehead"><div><h1>血统谱系</h1><p>默认两代。虚线表示待核验或资料缺失，重复出现的编号指向同一档案。</p></div></header>
    <div className="breed-pedigree">
      <aside>
        <label className="breed-field">搜索马匹
          <input value={keyword} onChange={event => setKeyword(event.target.value)} placeholder="名称或编号" />
        </label>
        <ul className="breed-stack">{matches.map(horse => <li key={horse.horse_id}><button type="button" onClick={() => { patch({ horseId: horse.horse_id }); setKeyword('') }}>{horse.name} {horse.horse_id}</button></li>)}</ul>
        <p>当前中心：{horses.find(horse => horse.horse_id === horseId)?.name} {horseId}</p>
        <fieldset>
          <legend>代数</legend>
          {[2, 3, 4, 5].map(value => <label key={value}><input type="radio" name="generations" checked={generations === value} onChange={() => patch({ generations: String(value) })} />{value} 代</label>)}
        </fieldset>
        <label className="breed-field">支系
          <select value={line} onChange={event => patch({ line: event.target.value })}>
            <option value="all">全部</option>
            <option value="sire">父系</option>
            <option value="dam">母系</option>
            <option value="offspring">后代</option>
          </select>
        </label>
        <label className="breed-field">关系状态
          <select value={status} onChange={event => patch({ status: event.target.value })}>
            <option value="all">全部</option>
            <option value="verified">已核验</option>
            <option value="pending">待核验</option>
            <option value="rejected">未通过</option>
            <option value="missing">资料待补充</option>
          </select>
        </label>
        <button type="button" className="breed-button breed-button--ghost" onClick={() => patch({ line: 'all', status: 'all', generations: '2' })}>恢复全部</button>
      </aside>
      <div className="breed-canvas" ref={board}
        onPointerDown={event => {
          if (event.target !== event.currentTarget && !(event.target instanceof Element && event.target.classList.contains('breed-canvas__stage'))) return
          drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (!drag.current) return
          setOffset({ x: drag.current.ox + event.clientX - drag.current.x, y: drag.current.oy + event.clientY - drag.current.y })
        }}
        onPointerUp={() => { drag.current = null }}>
        <div className="breed-canvas__tools">
          <button type="button" onClick={() => setScale(value => Math.min(1.8, value + 0.1))}>+</button>
          <button type="button" onClick={() => setScale(value => Math.max(0.45, value - 0.1))}>−</button>
          <button type="button" onClick={() => { setScale(1); setOffset({ x: 24, y: 24 }) }}>重置</button>
          <button type="button" onClick={() => {
            const view = board.current?.clientWidth ?? 800
            setScale(Math.min(1, (view - 48) / Math.max(figure.width, 1)))
            setOffset({ x: 24, y: 24 })
          }}>适配画布</button>
        </div>
        <div className="breed-canvas__stage" style={{ width: figure.width, height: figure.height, transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}>
          <svg width={figure.width} height={figure.height} aria-hidden="true">
            {figure.edges.map(edge => {
              const from = figure.nodes.find(node => node.key === edge.from)
              const to = figure.nodes.find(node => node.key === edge.to)
              if (!from || !to) return null
              const x1 = from.x + pedigreeNodeSize.width / 2
              const y1 = from.y + pedigreeNodeSize.height / 2
              const x2 = to.x + pedigreeNodeSize.width / 2
              const y2 = to.y + pedigreeNodeSize.height / 2
              const active = selected === from.horseId || selected === to.horseId
              return <g key={edge.id}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} className={active ? 'is-active' : undefined} strokeDasharray={edge.verification === 'verified' ? undefined : '5 4'} />
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2}>{edge.label}</text>
              </g>
            })}
          </svg>
          {figure.nodes.map(node => <button key={node.key} type="button" className={`breed-node${node.center ? ' breed-node--center' : ''}${node.horseId ? '' : ' breed-node--missing'}${selected === node.horseId ? ' is-selected' : ''}`}
            style={{ left: node.x, top: node.y, width: pedigreeNodeSize.width, height: pedigreeNodeSize.height }}
            onClick={() => node.horseId && setSelected(node.horseId)}
            onDoubleClick={() => node.horseId && node.canExpand && expand(node.horseId)}>
            <strong>{node.name}</strong>
            <span>{node.code}</span>
            <span>{node.sex} · {node.year}</span>
            <small>{verificationLabel[node.verification]}{node.repeat ? ' · 同一档案' : ''}</small>
            {node.canExpand ? <span>{pending === node.horseId ? '正在读取上一代' : '双击展开父母'}</span> : null}
          </button>)}
        </div>
      </div>
      <aside className="breed-side">
        {selectedHorse ? <>
          <img src={selectedHorse.photo} alt="" />
          <p className="breed-card__photo-note">示意图片</p>
          <h2>{selectedHorse.name}</h2>
          <p>{selectedHorse.horse_id}</p>
          <p>{sexLabel[selectedHorse.sex]} · {ageLabel(selectedHorse.birth_date)}</p>
          <p>{bases.find(base => base.base_id === selectedHorse.base_id)?.name}</p>
          <p>父马 {selectedHorse.sire_horse_id ?? '待补充'} · {verificationLabel[selectedHorse.sire_verification]}</p>
          <p>母马 {selectedHorse.dam_horse_id ?? '待补充'} · {verificationLabel[selectedHorse.dam_verification]}</p>
          <p>关系来自演示档案。未核验的编号不能当作已确认亲子。</p>
          <Link className="breed-button" to={`/breeding/horses/${selectedHorse.horse_id}`}>查看完整档案</Link>
        </> : <p>选择一个节点查看档案摘要。</p>}
      </aside>
    </div>
  </BreedingFrame>
}

function isLine(value: string | null): value is PedigreeLine {
  return value === 'all' || value === 'sire' || value === 'dam' || value === 'offspring'
}

function isStatus(value: string | null): value is Verification {
  return value === 'verified' || value === 'pending' || value === 'rejected' || value === 'missing'
}
