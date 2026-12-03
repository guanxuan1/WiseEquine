import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { HorseCard } from '../../features/breeding/components/HorseCard'
import { dossierLabel, sexLabel } from '../../features/breeding/labels'
import { queryHorses, useBreeding, type HorseQuery } from '../../features/breeding/store'
import type { Dossier, Sex } from '../../features/breeding/types'

export default function HorseListPage() {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const [params, setParams] = useSearchParams()
  const query = readQuery(params)
  const [draft, setDraft] = useState(query.keyword)
  const [loading, setLoading] = useState(true)

  useEffect(() => { setDraft(query.keyword) }, [query.keyword])
  useEffect(() => {
    if (draft === query.keyword) return
    const timer = window.setTimeout(() => replace({ q: draft, page: '' }), 300)
    return () => window.clearTimeout(timer)
  }, [draft, query.keyword])
  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 220)
    return () => window.clearTimeout(timer)
  }, [params])

  const result = queryHorses(horses, query)
  const active = [
    query.keyword ? { key: 'q', label: `关键词 ${query.keyword}` } : null,
    query.sex ? { key: 'sex', label: sexLabel[query.sex] } : null,
    query.age ? { key: 'age', label: query.age === '9+' ? '9 岁及以上' : `${query.age} 岁` } : null,
    query.baseId ? { key: 'base', label: bases.find(base => base.base_id === query.baseId)?.name ?? query.baseId } : null,
    query.dossier ? { key: 'dossier', label: dossierLabel[query.dossier] } : null,
  ].filter(item => item !== null)

  function replace(patch: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }

  return <BreedingFrame
    title="一马一档"
    description="按统一编号检索演示马匹档案。"
    crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档' }]}>
    <div className="breed-list">
    <header className="breed-pagehead">
      <div>
        <h1>一马一档</h1>
        <p>以统一编号归集身份、成长、健康、血统与繁育记录。</p>
      </div>
      <p>当前 {loading ? '…' : result.total} 条 <small>演示数据</small></p>
    </header>
    <form className="breed-toolbar" onSubmit={event => event.preventDefault()}>
      <label className="breed-field">名称或编号
        <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="例如 SHM-0001" />
      </label>
      {draft ? <button type="button" className="breed-button breed-button--ghost" onClick={() => setDraft('')}>清空</button> : null}
      <label className="breed-field">性别
        <select value={query.sex} onChange={event => replace({ sex: event.target.value })}>
          <option value="">全部</option>
          <option value="stallion">公马</option>
          <option value="mare">母马</option>
          <option value="gelding">骟马</option>
        </select>
      </label>
      <label className="breed-field">年龄
        <select value={query.age} onChange={event => replace({ age: event.target.value })}>
          <option value="">全部</option>
          <option value="0-3">0–3 岁</option>
          <option value="4-8">4–8 岁</option>
          <option value="9+">9 岁及以上</option>
        </select>
      </label>
      <label className="breed-field">基地
        <select value={query.baseId} onChange={event => replace({ base: event.target.value })}>
          <option value="">全部</option>
          {bases.map(base => <option key={base.base_id} value={base.base_id}>{base.name}</option>)}
        </select>
      </label>
      <label className="breed-field">档案状态
        <select value={query.dossier} onChange={event => replace({ dossier: event.target.value })}>
          <option value="">全部</option>
          <option value="complete">完整</option>
          <option value="partial">部分缺失</option>
          <option value="pending">待核验</option>
          <option value="archived">已归档</option>
        </select>
      </label>
      <label className="breed-field">排序
        <select value={query.sort} onChange={event => replace({ sort: event.target.value })}>
          <option value="updated">最近更新</option>
          <option value="birth">出生日期</option>
          <option value="name">名称</option>
        </select>
      </label>
      <button type="button" className="breed-button breed-button--ghost" aria-pressed={query.direction === 'asc'} onClick={() => replace({ dir: query.direction === 'asc' ? 'desc' : 'asc' })}>
        {query.direction === 'asc' ? '升序' : '降序'}
      </button>
    </form>
    {active.length ? <div className="breed-chips">
      {active.map(item => <button key={item.key} type="button" className="breed-chip" onClick={() => replace({ [item.key]: '' })}>{item.label} ×</button>)}
      <button type="button" className="breed-button--text" onClick={() => setParams({}, { replace: true })}>清空筛选</button>
    </div> : null}
    {loading ? <p className="breed-empty">正在检索档案。</p> : result.total === 0 ? <div className="breed-empty">
      <p>没有符合条件的马匹。</p>
      <button type="button" className="breed-button" onClick={() => { setDraft(''); setParams({}, { replace: true }) }}>清空筛选</button>
    </div> : <div className="breed-hall"><div className="breed-grid-horses" id="horse-list">
      {result.items.map(horse => <HorseCard key={horse.horse_id} horse={horse} listSearch={params.toString() ? `?${params.toString()}` : ''} baseName={bases.find(base => base.base_id === horse.base_id)?.name ?? '基地待补充'} />)}
    </div></div>}
    </div>
  </BreedingFrame>
}

function readQuery(params: URLSearchParams): HorseQuery {
  const sex = params.get('sex')
  const age = params.get('age')
  const dossier = params.get('dossier')
  const sort = params.get('sort')
  return {
    keyword: params.get('q') ?? '',
    sex: isSex(sex) ? sex : '',
    age: age === '0-3' || age === '4-8' || age === '9+' ? age : '',
    baseId: params.get('base') ?? '',
    dossier: isDossier(dossier) ? dossier : '',
    sort: sort === 'birth' || sort === 'name' ? sort : 'updated',
    direction: params.get('dir') === 'asc' ? 'asc' : 'desc',
    page: 1,
    pageSize: 0,
  }
}

function isSex(value: string | null): value is Sex {
  return value === 'stallion' || value === 'mare' || value === 'gelding'
}

function isDossier(value: string | null): value is Dossier {
  return value === 'complete' || value === 'partial' || value === 'pending' || value === 'archived'
}
