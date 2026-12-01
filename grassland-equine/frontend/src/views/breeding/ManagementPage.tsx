import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { Drawer } from '../../features/breeding/components/Drawer'
import { ageLabel, breedingStatusLabel, foalingLabel, pregnancyLabel, reviewLabel, sexLabel, sessionNotice, verificationLabel } from '../../features/breeding/labels'
import { useBreeding, type BreedingDraft, type CheckDraft, type FoalingDraft } from '../../features/breeding/store'
import type { FoalingStatus, PregnancyResult, Sex } from '../../features/breeding/types'

const tabs = ['mating', 'pregnancy', 'foaling', 'offspring'] as const
type Tab = typeof tabs[number]

export default function ManagementPage() {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const breedings = useBreeding(state => state.breedings)
  const checks = useBreeding(state => state.checks)
  const foalings = useBreeding(state => state.foalings)
  const createBreeding = useBreeding(state => state.createBreeding)
  const addPregnancyCheck = useBreeding(state => state.addPregnancyCheck)
  const createFoaling = useBreeding(state => state.createFoaling)
  const [params, setParams] = useSearchParams()
  const tab = tabs.includes(params.get('tab') as Tab) ? params.get('tab') as Tab : 'mating'
  const focus = params.get('record') ?? ''
  const [creating, setCreating] = useState(false)
  const [step, setStep] = useState(1)
  const [draft, setDraft] = useState<BreedingDraft>(emptyBreeding())
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])
  const [notice, setNotice] = useState('')
  const [checkFor, setCheckFor] = useState(focus)
  const [foalFor, setFoalFor] = useState('')
  const counts = [
    ['mating', '配种登记', breedings.length],
    ['pregnancy', '妊娠跟踪', checks.length],
    ['foaling', '产驹登记', foalings.length],
    ['offspring', '后代建档', foalings.length],
  ] as const

  function openTab(next: Tab) {
    const following = new URLSearchParams(params)
    following.set('tab', next)
    setParams(following, { replace: true })
  }

  function submitBreeding() {
    const result = createBreeding(draft)
    if (!result.ok) { setErrors(result.errors); return }
    setErrors([])
    setNotice(result.notice)
    setCreating(false)
    setStep(1)
    setDraft(emptyBreeding())
    openTab('mating')
  }

  return <BreedingFrame title="繁育管理" description="登记演示配种、妊娠检查和产驹，幼驹关系初始为待核验。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '繁育管理' }]}>
    <header className="breed-pagehead"><div><h1>繁育管理</h1><p>一条配种记录只表示本次登记，不会自动变成妊娠或产驹。</p></div></header>
    {notice ? <p role="status" className="breed-note">{notice}</p> : null}
    <ol className="breed-flow">{counts.map(([id, label, count]) => <li key={id}><button type="button" onClick={() => openTab(id)}>{label}<small>{count}</small></button></li>)}</ol>
    <div className="breed-tabs" role="tablist">
      {counts.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => openTab(id)}>{label}</button>)}
    </div>
    {tab === 'mating' ? <div>
      <button type="button" className="breed-button" onClick={() => { setCreating(true); setStep(1); setErrors([]) }}>新增配种记录</button>
      <ul className="breed-stack">{breedings.map(record => <li key={record.breeding_id} className={focus === record.breeding_id ? 'is-selected' : undefined}>
        <button type="button" onClick={() => openTab('pregnancy')}>
          <strong>{record.breeding_id}</strong>
          <span>{nameOf(horses, record.sire_id)} × {nameOf(horses, record.dam_id)}</span>
          <span>{record.date} · {record.method} · {record.operator} · {breedingStatusLabel[record.status]}</span>
          <span>{bases.find(base => base.base_id === record.base_id)?.name} · {record.notes}</span>
        </button>
      </li>)}</ul>
    </div> : null}
    {tab === 'pregnancy' ? <div>
      <ul className="breed-stack">{breedings.map(record => <li key={record.breeding_id}>
        <h2>{record.breeding_id}</h2>
        <ol className="breed-timeline">{checks.filter(item => item.breeding_id === record.breeding_id).sort((a, b) => a.check_date.localeCompare(b.check_date)).map(item => <li key={item.check_id}><time>{item.check_date}</time><span>{item.method} · {pregnancyLabel[item.result]}</span><small>{item.next_action} · {reviewLabel[item.review_status]}</small></li>)}
          {checks.every(item => item.breeding_id !== record.breeding_id) ? <li>尚无检查记录</li> : null}
        </ol>
        <button type="button" className="breed-button breed-button--ghost" onClick={() => setCheckFor(record.breeding_id)}>新增检查</button>
      </li>)}</ul>
    </div> : null}
    {tab === 'foaling' ? <div>
      <ul className="breed-stack">{foalings.map(record => <li key={record.foaling_id}>{record.foaling_date} · {record.foaling_id} · 母马 {nameOf(horses, record.dam_id)} · {foalingLabel[record.foaling_status]} · <Link to={`/breeding/horses/${record.offspring_horse_id}`}>{record.offspring_horse_id}</Link><p>{record.notes}</p></li>)}</ul>
      <label className="breed-field">选择配种记录
        <select value={foalFor} onChange={event => setFoalFor(event.target.value)}>
          <option value="">请选择</option>
          {breedings.map(record => <option key={record.breeding_id} value={record.breeding_id}>{record.breeding_id} · {nameOf(horses, record.dam_id)}</option>)}
        </select>
      </label>
      {foalFor ? <FoalingForm breedingId={foalFor} onSubmit={input => {
        const result = createFoaling(input)
        if (!result.ok) return result.errors
        setNotice(result.notice)
        setFoalFor('')
        return []
      }} /> : null}
    </div> : null}
    {tab === 'offspring' ? <ul className="breed-grid-horses">{foalings.map(record => {
      const child = horses.find(item => item.horse_id === record.offspring_horse_id)
      if (!child) return null
      return <li key={record.foaling_id}><Link className="breed-card" to={`/breeding/horses/${child.horse_id}`}>
        <img src={child.photo} alt="" />
        <h3>{child.name}</h3>
        <p>{child.horse_id}</p>
        <p>{sexLabel[child.sex]} · {child.birth_date}</p>
        <p>父 {nameOf(horses, child.sire_horse_id)} · {verificationLabel[child.sire_verification]}</p>
        <p>母 {nameOf(horses, child.dam_horse_id)} · {verificationLabel[child.dam_verification]}</p>
        <p>{bases.find(base => base.base_id === child.base_id)?.name}</p>
      </Link></li>
    })}</ul> : null}
    <Drawer open={creating} title="新增配种记录" onClose={() => setCreating(false)}>
      <p>第 {step} / 4 步</p>
      {step === 1 ? <HorsePick label="种公马" sex="stallion" value={draft.sire_id} onChange={sire_id => setDraft({ ...draft, sire_id })} /> : null}
      {step === 2 ? <HorsePick label="种母马" sex="mare" value={draft.dam_id} onChange={dam_id => setDraft({ ...draft, dam_id })} /> : null}
      {step === 3 ? <div className="breed-form">
        <label>配种日期<input type="date" value={draft.date} onChange={event => setDraft({ ...draft, date: event.target.value })} /></label>
        <label>方式<input value={draft.method} onChange={event => setDraft({ ...draft, method: event.target.value })} /></label>
        <label>执行人员<input value={draft.operator} onChange={event => setDraft({ ...draft, operator: event.target.value })} /></label>
        <label>基地<select value={draft.base_id} onChange={event => setDraft({ ...draft, base_id: event.target.value })}><option value="">请选择</option>{bases.map(base => <option key={base.base_id} value={base.base_id}>{base.name}</option>)}</select></label>
        <label>备注<textarea value={draft.notes} onChange={event => setDraft({ ...draft, notes: event.target.value })} /></label>
        <label className="breed-check"><input type="checkbox" checked={draft.planned} onChange={event => setDraft({ ...draft, planned: event.target.checked })} />这是计划，尚未执行</label>
        <label className="breed-check"><input type="checkbox" checked={draft.acknowledgeDuplicate} onChange={event => setDraft({ ...draft, acknowledgeDuplicate: event.target.checked })} />若当天已有同一对马匹的记录，仍登记为新的演示记录</label>
      </div> : null}
      {step === 4 ? <div>
        <p>公马 {nameOf(horses, draft.sire_id)} · {ageLabel(horses.find(item => item.horse_id === draft.sire_id)?.birth_date ?? null)}</p>
        <p>母马 {nameOf(horses, draft.dam_id)} · {ageLabel(horses.find(item => item.horse_id === draft.dam_id)?.birth_date ?? null)}</p>
        <p>{draft.date} · {draft.method} · {draft.operator}</p>
        <p>{sessionNotice}</p>
      </div> : null}
      {errors.map(error => <p key={error.field} className="breed-error" role="alert">{error.message}</p>)}
      <div className="breed-hero__actions">
        {step > 1 ? <button type="button" className="breed-button breed-button--ghost" onClick={() => setStep(value => value - 1)}>上一步</button> : null}
        {step < 4 ? <button type="button" className="breed-button" onClick={() => setStep(value => value + 1)}>下一步</button> : <button type="button" className="breed-button" onClick={submitBreeding}>确认登记</button>}
      </div>
    </Drawer>
    <Drawer open={Boolean(checkFor)} title="新增妊娠检查" onClose={() => setCheckFor('')}>
      <CheckForm breedingId={checkFor} onSubmit={input => {
        const result = addPregnancyCheck(input)
        if (!result.ok) return result.errors
        setNotice(result.notice)
        setCheckFor('')
        return []
      }} />
    </Drawer>
  </BreedingFrame>
}

function HorsePick({ label, sex, value, onChange }: { label: string, sex: Sex, value: string, onChange: (id: string) => void }) {
  const horses = useBreeding(state => state.horses)
  const [text, setText] = useState('')
  const matches = horses.filter(horse => horse.sex === sex && `${horse.horse_id}${horse.name}`.includes(text.trim())).slice(0, 6)
  const selected = horses.find(horse => horse.horse_id === value)
  return <div>
    <label className="breed-field">{label}<input value={text} onChange={event => setText(event.target.value)} placeholder="名称或编号" /></label>
    <ul className="breed-stack">{matches.map(horse => <li key={horse.horse_id}><button type="button" aria-pressed={horse.horse_id === value} onClick={() => onChange(horse.horse_id)}>{horse.name} {horse.horse_id} · {sexLabel[horse.sex]} · {ageLabel(horse.birth_date)}</button></li>)}</ul>
    {selected ? <p>已选 {selected.name} · {selected.horse_id} · {basesafe(selected.base_id)}</p> : <p>尚未选择</p>}
  </div>
}

function basesafe(baseId: string) {
  return useBreeding.getState().bases.find(base => base.base_id === baseId)?.name ?? '基地待补充'
}

function CheckForm({ breedingId, onSubmit }: { breedingId: string, onSubmit: (input: CheckDraft) => { field: string, message: string }[] }) {
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])
  return <form className="breed-form" onSubmit={event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setErrors(onSubmit({
      breeding_id: breedingId,
      check_date: String(form.get('check_date') ?? ''),
      method: String(form.get('method') ?? ''),
      result: String(form.get('result') ?? 'pending') as PregnancyResult,
      next_action: String(form.get('next_action') ?? ''),
    }))
  }}>
    <label>检查日期<input name="check_date" type="date" required /></label>
    <label>方式<input name="method" required /></label>
    <label>结果<select name="result" defaultValue="pending"><option value="positive">所见为阳性</option><option value="negative">所见为阴性</option><option value="uncertain">结果不确定</option><option value="pending">待出结果</option></select></label>
    <label>后续安排<input name="next_action" /></label>
    {errors.map(error => <p key={error.field} className="breed-error" role="alert">{error.message}</p>)}
    <button className="breed-button" type="submit">保存检查</button>
  </form>
}

function FoalingForm({ breedingId, onSubmit }: { breedingId: string, onSubmit: (input: FoalingDraft) => { field: string, message: string }[] }) {
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])
  return <form className="breed-form" onSubmit={event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setErrors(onSubmit({
      breeding_id: breedingId,
      foaling_date: String(form.get('foaling_date') ?? ''),
      foaling_status: String(form.get('foaling_status') ?? 'unknown') as FoalingStatus,
      offspring_name: String(form.get('offspring_name') ?? ''),
      offspring_sex: String(form.get('offspring_sex') ?? 'stallion') as Sex,
      notes: String(form.get('notes') ?? ''),
    }))
  }}>
    <label>产驹日期<input name="foaling_date" type="date" required /></label>
    <label>产驹情况<select name="foaling_status" defaultValue="normal"><option value="normal">顺产</option><option value="assisted">助产</option><option value="complication">伴有异常情况</option><option value="unknown">情况待补充</option></select></label>
    <label>幼驹名称<input name="offspring_name" required /></label>
    <label>幼驹性别<select name="offspring_sex"><option value="stallion">公马</option><option value="mare">母马</option></select></label>
    <label>备注<textarea name="notes" /></label>
    {errors.map(error => <p key={error.field} className="breed-error" role="alert">{error.message}</p>)}
    <button className="breed-button" type="submit">登记产驹并建立幼驹档案</button>
  </form>
}

function emptyBreeding(): BreedingDraft {
  return { sire_id: '', dam_id: '', date: '', method: '本交', operator: '', base_id: '', notes: '', planned: false, acknowledgeDuplicate: false }
}

function nameOf(horses: { horse_id: string, name: string }[], id: string | null) {
  if (!id) return '待补充'
  return horses.find(horse => horse.horse_id === id)?.name ?? id
}
