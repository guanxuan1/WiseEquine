import { lazy, Suspense, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { Drawer } from '../../features/breeding/components/Drawer'
import { metricLabel, reviewLabel } from '../../features/breeding/labels'
import { useBreeding } from '../../features/breeding/store'
import type { MetricCode } from '../../features/breeding/types'

const GrowthChart = lazy(() => import('../../features/breeding/components/GrowthChart'))
const sections = ['tests', 'growth', 'health'] as const
type Section = typeof sections[number]

export default function GeneticsPage() {
  const horses = useBreeding(state => state.horses)
  const tests = useBreeding(state => state.tests)
  const growth = useBreeding(state => state.growth)
  const health = useBreeding(state => state.health)
  const [params, setParams] = useSearchParams()
  const horseId = horses.some(horse => horse.horse_id === params.get('horseId')) ? params.get('horseId') ?? 'SHM-0001' : 'SHM-0001'
  const section = sections.includes(params.get('section') as Section) ? params.get('section') as Section : 'tests'
  const horse = horses.find(item => item.horse_id === horseId)
  const [keyword, setKeyword] = useState('')
  const [openId, setOpenId] = useState(params.get('test') ?? '')
  const [revealed, setRevealed] = useState<string[]>([])
  const [preview, setPreview] = useState('')
  const [metric, setMetric] = useState<MetricCode>('height')
  const [range, setRange] = useState<'6m' | '1y' | 'all'>('all')
  const [healthType, setHealthType] = useState('')
  const mineTests = tests.filter(item => item.horse_id === horseId)
  const openTest = mineTests.find(item => item.test_id === openId)
  const points = growth.filter(item => item.horse_id === horseId && item.metric_code === metric)
    .sort((a, b) => a.record_date.localeCompare(b.record_date))
  const ranged = applyRange(points, range)
  const healthItems = health.filter(item => item.horse_id === horseId && (!healthType || item.record_type === healthType))
  const matches = horses.filter(item => keyword.trim() && `${item.horse_id}${item.name}`.includes(keyword.trim())).slice(0, 6)

  function patch(values: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) next.set(key, value)
    setParams(next, { replace: true })
  }

  return <BreedingFrame title="基因与生理数据" description="查看演示检测报告、体尺和健康记录。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '基因与生理数据' }]}>
    <header className="breed-pagehead">
      <div>
        <h1>基因与生理数据</h1>
        <p>{horse?.name} · {horseId}。检测结果只显示原始记录和机构说明，不推断遗传能力。</p>
      </div>
      <Link to={`/breeding/horses/${horseId}`}>返回档案</Link>
    </header>
    <label className="breed-field">切换马匹
      <input value={keyword} onChange={event => setKeyword(event.target.value)} placeholder="名称或编号" />
    </label>
    <ul className="breed-stack">{matches.map(item => <li key={item.horse_id}><button type="button" onClick={() => { patch({ horseId: item.horse_id }); setKeyword('') }}>{item.name} {item.horse_id}</button></li>)}</ul>
    <div className="breed-tabs" role="tablist">
      {([['tests', '基因检测'], ['growth', '体尺与成长'], ['health', '健康档案']] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={section === id} onClick={() => patch({ section: id })}>{label}</button>)}
    </div>
    {section === 'tests' ? <ul className="breed-stack">{mineTests.length ? mineTests.map(test => <li key={test.test_id} className="breed-record">
      <button type="button" onClick={() => setOpenId(test.test_id)}>
        <strong>{test.sample_date}</strong>
        <span>{test.institution} · {test.results.length} 个项目 · {test.report_id}</span>
        <span>{reviewLabel[test.review_status]} · {test.attachment_name ? '有附件' : '暂无报告附件'}</span>
      </button>
    </li>) : <li className="breed-empty">暂无检测记录</li>}</ul> : null}
    {section === 'growth' ? <div>
      <div className="breed-toolbar">
        {(Object.keys(metricLabel) as MetricCode[]).map(item => <button key={item} type="button" className="breed-chip" aria-pressed={metric === item} onClick={() => setMetric(item)}>{metricLabel[item].label}</button>)}
        {([['6m', '近 6 个月'], ['1y', '近 1 年'], ['all', '全部']] as const).map(([id, label]) => <button key={id} type="button" className="breed-chip" aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>)}
      </div>
      <p className="breed-note">时间范围相对该指标最近一次测量。单位 {metricLabel[metric].unit}。演示数据。</p>
      {ranged.length < 2 ? <p className="breed-empty">{ranged[0] ? `${ranged[0].record_date} 单次记录 ${ranged[0].value} ${ranged[0].unit}，不足两次，不画趋势线。` : '暂无连续测量记录。'}</p> : <Suspense fallback={<p>正在准备曲线。</p>}><GrowthChart points={ranged.map(item => ({ date: item.record_date, value: item.value, recorder: item.recorder, method: item.method }))} unit={metricLabel[metric].unit} label={metricLabel[metric].label} /></Suspense>}
      <table className="breed-table"><caption>测量记录</caption><thead><tr><th>日期</th><th>数值</th><th>方式</th><th>记录人</th></tr></thead>
        <tbody>{ranged.map(item => <tr key={item.growth_id}><td>{item.record_date}</td><td>{item.value} {item.unit}</td><td>{item.method}</td><td>{item.recorder}</td></tr>)}</tbody>
      </table>
    </div> : null}
    {section === 'health' ? <div>
      <label className="breed-field">类型
        <select value={healthType} onChange={event => setHealthType(event.target.value)}>
          <option value="">全部</option>
          {[...new Set(health.filter(item => item.horse_id === horseId).map(item => item.record_type))].map(type => <option key={type}>{type}</option>)}
        </select>
      </label>
      <ol className="breed-timeline">{healthItems.length ? healthItems.sort((a, b) => b.record_date.localeCompare(a.record_date)).map(item => <li key={item.record_id}>
        <time>{item.record_date}</time><strong>{item.record_type}</strong><span>{item.result}</span><small>{item.recorder} · {reviewLabel[item.review_status]}</small>
        <p>处理：{item.treatment}</p>
        <p>{item.attachment_name ? `附件：${item.attachment_name}（演示文本，不是原始病历）` : '暂无附件'}</p>
      </li>) : <li>暂无健康记录</li>}</ol>
    </div> : null}
    <Drawer open={Boolean(openTest)} title={openTest?.report_id ?? '检测记录'} onClose={() => setOpenId('')}>
      {openTest ? <>
        <p>{openTest.sample_date} · {openTest.sample_type} · {openTest.method}</p>
        <p>{reviewLabel[openTest.review_status]}</p>
        {openTest.visibility === 'restricted' && !revealed.includes(openTest.test_id) ? <div>
          <p>这份报告未对公开访问开放。</p>
          <button type="button" className="breed-button" onClick={() => setRevealed(current => [...current, openTest.test_id])}>以演示授权查看</button>
        </div> : <ul>{openTest.results.map(result => <li key={result.item}><strong>{result.item}</strong>：{result.raw}<br />{result.institution_note}</li>)}</ul>}
        {openTest.attachment_name ? <button type="button" className="breed-button breed-button--ghost" onClick={() => setPreview(openTest.test_id)}>预览报告</button> : <p>暂无报告附件</p>}
      </> : null}
    </Drawer>
    <Drawer open={Boolean(preview)} title="报告预览" onClose={() => setPreview('')}>
      <p>演示文本，不是实验室发出的原始文件。</p>
      <pre>{mineTests.find(item => item.test_id === preview)?.results.map(result => `${result.item}\n${result.raw}\n${result.institution_note}`).join('\n\n')}</pre>
    </Drawer>
  </BreedingFrame>
}

function applyRange<T extends { record_date: string }>(records: T[], range: '6m' | '1y' | 'all') {
  if (range === 'all' || !records.length) return records
  const latest = records[records.length - 1]?.record_date
  if (!latest) return records
  const start = new Date(`${latest}T00:00:00`)
  start.setMonth(start.getMonth() - (range === '6m' ? 6 : 12))
  const from = start.toISOString().slice(0, 10)
  return records.filter(record => record.record_date >= from)
}
