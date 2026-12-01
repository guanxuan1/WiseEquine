import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { ageLabel, metricLabel, sexLabel } from '../../features/breeding/labels'
import { latestMetric, useBreeding, verifiedAncestors } from '../../features/breeding/store'
import type { MetricCode } from '../../features/breeding/types'

export default function AnalysisPage() {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const growth = useBreeding(state => state.growth)
  const tests = useBreeding(state => state.tests)
  const health = useBreeding(state => state.health)
  const breedings = useBreeding(state => state.breedings)
  const [sireId, setSireId] = useState('SHM-0002')
  const [damId, setDamId] = useState('SHM-0001')
  const [reportAt, setReportAt] = useState('')
  const sire = horses.find(horse => horse.horse_id === sireId)
  const dam = horses.find(horse => horse.horse_id === damId)
  const common = useMemo(() => {
    if (!sire || !dam) return []
    const left = verifiedAncestors(horses, sire.horse_id)
    const right = verifiedAncestors(horses, dam.horse_id)
    return [...left].filter(id => right.has(id)).map(id => horses.find(horse => horse.horse_id === id)).filter(horse => horse !== undefined)
  }, [horses, sire, dam])
  const gaps = gapsFor(sireId, damId)

  return <BreedingFrame title="育种辅助分析" description="对照两匹马已录入的演示资料，列出缺失和待复核事项。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '育种辅助分析' }]}>
    <header className="breed-pagehead">
      <div>
        <h1>育种辅助分析</h1>
        <p>基于已录入资料进行对比与信息提示，供专业人员参考。</p>
      </div>
      <p className="breed-status">辅助参考 / 演示数据</p>
    </header>
    <div className="breed-compare">
      <Picker label="种公马" sex="stallion" value={sireId} onChange={setSireId} />
      <Picker label="种母马" sex="mare" value={damId} onChange={setDamId} />
    </div>
    {sire && dam ? <>
      <section className="breed-section">
        <h2>基础指标</h2>
        <table className="breed-table"><caption>只比较单位一致的最近一次测量</caption>
          <thead><tr><th>指标</th><th>{sire.name}</th><th>{dam.name}</th></tr></thead>
          <tbody>
            <tr><td>年龄</td><td>{ageLabel(sire.birth_date)}</td><td>{ageLabel(dam.birth_date)}</td></tr>
            {(Object.keys(metricLabel) as MetricCode[]).map(metric => {
              const left = latestMetric(growth, sire.horse_id, metric)
              const right = latestMetric(growth, dam.horse_id, metric)
              const comparable = left && right && left.unit === right.unit
              return <tr key={metric}><td>{metricLabel[metric].label}</td><td>{left ? `${left.value} ${left.unit}` : '暂无数据'}</td><td>{comparable || !left ? (right ? `${right.value} ${right.unit}` : '暂无数据') : '单位不一致，不作对比'}</td></tr>
            })}
          </tbody>
        </table>
      </section>
      <section className="breed-section">
        <h2>已核验谱系中的共同祖先</h2>
        {common.length ? <ul>{common.map(horse => <li key={horse.horse_id}><Link to={`/breeding/horses/${horse.horse_id}`}>{horse.name} {horse.horse_id}</Link> · 演示关系</li>)}</ul> : <p>谱系资料不足，或在已核验关系中暂未发现共同祖先。</p>}
      </section>
      <section className="breed-section">
        <h2>检测与健康资料</h2>
        <p>{sire.name}：{tests.filter(item => item.horse_id === sire.horse_id).length} 条检测，{health.filter(item => item.horse_id === sire.horse_id).length} 条健康记录。</p>
        <p>{dam.name}：{tests.filter(item => item.horse_id === dam.horse_id).length} 条检测，{health.filter(item => item.horse_id === dam.horse_id).length} 条健康记录。</p>
        <p>待审核结果单独保留，不写入确认结论。</p>
        <Link to={`/breeding/health-genetics?horseId=${sire.horse_id}`}>查看公马资料</Link>
        <Link to={`/breeding/health-genetics?horseId=${dam.horse_id}`}>查看母马资料</Link>
      </section>
      <section className="breed-section">
        <h2>双方已有的配种记录</h2>
        <ul>{breedings.filter(item => item.sire_id === sire.horse_id || item.dam_id === sire.horse_id || item.sire_id === dam.horse_id || item.dam_id === dam.horse_id).map(item => <li key={item.breeding_id}><Link to={`/breeding/management?record=${item.breeding_id}`}>{item.breeding_id} · {item.date}</Link> · {horses.find(horse => horse.horse_id === item.sire_id)?.name ?? item.sire_id} × {horses.find(horse => horse.horse_id === item.dam_id)?.name ?? item.dam_id}</li>)}</ul>
      </section>
      <section className="breed-section">
        <h2>待核实事项</h2>
        <ul>{gaps.map(item => <li key={item.href}><Link to={item.href}>{item.text}</Link></li>)}</ul>
      </section>
      <button type="button" className="breed-button" onClick={() => setReportAt(new Date().toLocaleString('zh-CN', { hour12: false }))}>生成辅助分析摘要</button>
      {reportAt ? <article className="breed-report">
        <h2>辅助分析摘要</h2>
        <p>规则版本 demo-rules-1 · 生成时间 {reportAt}</p>
        <p>资料范围：{sire.name}（{sire.horse_id}，{bases.find(base => base.base_id === sire.base_id)?.name}）与 {dam.name}（{dam.horse_id}，{bases.find(base => base.base_id === dam.base_id)?.name}）的演示档案。</p>
        <p>已知：双方身份编号、性别和已录入的最近体尺；已核验共同祖先 {common.length ? common.map(horse => horse.name).join('、') : '未发现'}。</p>
        <p>缺失或待复核：{gaps.map(item => item.text).join('；')}。</p>
        <p>本摘要只整理已录入资料，不判断后代品质、遗传表现或配种结果。</p>
        <button type="button" className="breed-button breed-button--ghost breed-no-print" onClick={() => window.print()}>打印摘要</button>
      </article> : null}
    </> : <p className="breed-empty">请分别选择一匹公马和一匹母马。</p>}
  </BreedingFrame>
}

function Picker({ label, sex, value, onChange }: { label: string, sex: 'stallion' | 'mare', value: string, onChange: (id: string) => void }) {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const [text, setText] = useState('')
  const selected = horses.find(horse => horse.horse_id === value)
  const matches = horses.filter(horse => horse.sex === sex && `${horse.horse_id}${horse.name}`.includes(text.trim())).slice(0, 5)
  return <section>
    <h2>{label}</h2>
    <label className="breed-field">搜索<input value={text} onChange={event => setText(event.target.value)} /></label>
    <ul className="breed-stack">{matches.map(horse => <li key={horse.horse_id}><button type="button" aria-pressed={horse.horse_id === value} onClick={() => onChange(horse.horse_id)}>{horse.name} {horse.horse_id}</button></li>)}</ul>
    {selected ? <p>{selected.name} · {selected.horse_id} · {sexLabel[selected.sex]} · {ageLabel(selected.birth_date)} · {bases.find(base => base.base_id === selected.base_id)?.name}</p> : null}
  </section>
}

function gapsFor(sireId: string, damId: string) {
  const { horses, tests, growth } = useBreeding.getState()
  return [sireId, damId].flatMap(id => {
    const horse = horses.find(item => item.horse_id === id)
    if (!horse) return []
    const items: { href: string, text: string }[] = []
    if (!horse.birth_date) items.push({ href: `/breeding/horses/${id}`, text: `${horse.name}缺少出生日期` })
    if (horse.sire_verification !== 'verified' || horse.dam_verification !== 'verified') items.push({ href: `/breeding/pedigree?horseId=${id}`, text: `${horse.name}的父母关系尚未全部核验` })
    if (!tests.some(item => item.horse_id === id && item.review_status === 'approved')) items.push({ href: `/breeding/health-genetics?horseId=${id}`, text: `${horse.name}没有已审核的检测报告` })
    const latest = growth.filter(item => item.horse_id === id).map(item => item.record_date).sort().at(-1)
    if (!latest) items.push({ href: `/breeding/health-genetics?horseId=${id}&section=growth`, text: `${horse.name}没有体尺记录` })
    return items
  })
}
