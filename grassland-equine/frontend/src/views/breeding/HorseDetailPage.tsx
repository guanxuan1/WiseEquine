import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { Drawer } from '../../features/breeding/components/Drawer'
import { ageYears, breedName, breedingStatusLabel, dossierLabel, dossierOf, metricLabel, reviewLabel, sexLabel, statusLabel, verificationLabel } from '../../features/breeding/labels'
import { useBreeding, type HorseDraft } from '../../features/breeding/store'

const tabs = [
  ['overview', '概览'],
  ['pedigree', '血统'],
  ['genetics', '基因检测'],
  ['health', '健康与成长'],
  ['breeding', '繁育'],
  ['racing', '赛事'],
  ['trade', '交易'],
] as const

type Tab = typeof tabs[number][0]

export default function HorseDetailPage() {
  const { horseId = '' } = useParams()
  const location = useLocation()
  const list = typeof location.state === 'object' && location.state && 'list' in location.state && typeof location.state.list === 'string' ? location.state.list : ''
  const [params, setParams] = useSearchParams()
  const tab = tabs.some(([id]) => id === params.get('tab')) ? params.get('tab') as Tab : 'overview'
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const tests = useBreeding(state => state.tests)
  const growth = useBreeding(state => state.growth)
  const health = useBreeding(state => state.health)
  const breedings = useBreeding(state => state.breedings)
  const foalings = useBreeding(state => state.foalings)
  const competitions = useBreeding(state => state.competitions)
  const trades = useBreeding(state => state.trades)
  const audits = useBreeding(state => state.audits)
  const saveHorse = useBreeding(state => state.saveHorse)
  const horse = horses.find(item => item.horse_id === horseId)
  const [editing, setEditing] = useState(false)
  const [baseOpen, setBaseOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [copied, setCopied] = useState('')
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<{ field: string, message: string }[]>([])

  if (!horse) {
    return <BreedingFrame title="未找到马匹" description="这个编号没有对应的演示档案。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: '/breeding/horses' }, { label: '未找到' }]}>
      <div className="breed-empty"><p>没有编号为 {horseId} 的档案。</p><Link className="breed-button" to="/breeding/horses">返回列表</Link></div>
    </BreedingFrame>
  }

  const base = bases.find(item => item.base_id === horse.base_id)
  const sire = horses.find(item => item.horse_id === horse.sire_horse_id)
  const dam = horses.find(item => item.horse_id === horse.dam_horse_id)
  const mine = {
    tests: tests.filter(item => item.horse_id === horse.horse_id),
    growth: growth.filter(item => item.horse_id === horse.horse_id),
    health: health.filter(item => item.horse_id === horse.horse_id),
    breedings: breedings.filter(item => item.sire_id === horse.horse_id || item.dam_id === horse.horse_id),
    offspring: horses.filter(item => item.sire_horse_id === horse.horse_id || item.dam_horse_id === horse.horse_id),
    races: competitions.filter(item => item.horse_id === horse.horse_id),
    trades: trades.filter(item => item.horse_id === horse.horse_id),
  }
  const events = [
    ...mine.growth.map(item => ({ date: item.record_date, summary: `${metricLabel[item.metric_code].label} ${item.value} ${item.unit}`, source: item.recorder })),
    ...mine.health.map(item => ({ date: item.record_date, summary: item.item, source: item.recorder })),
    ...mine.tests.map(item => ({ date: item.sample_date, summary: `检测 ${item.report_id}`, source: item.institution })),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const latestGrowth = [...mine.growth].sort((a, b) => a.record_date.localeCompare(b.record_date)).at(-1)
  const years = ageYears(horse.birth_date)
  const counts = [
    ['基因检测', mine.tests.length, '次'],
    ['健康记录', mine.health.length, '条'],
    ['成长记录', mine.growth.length, '条'],
    ['繁育记录', mine.breedings.length, '条'],
    ['后代', mine.offspring.length, '匹'],
    ['赛事摘录', mine.races.length, '条'],
  ] as const

  function openTab(next: Tab) {
    const following = new URLSearchParams(params)
    following.set('tab', next)
    setParams(following, { replace: true })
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

  const rows: { label: string, value: ReactNode }[] = [
    { label: '性别', value: sexLabel[horse.sex] },
    { label: '年龄', value: years === null ? '待补充' : years === 0 ? '未满 1 岁' : <>{years}<small>岁</small></> },
    { label: '毛色', value: horse.coat_color ?? '待补充' },
    { label: '出生日期', value: horse.birth_date ?? '待补充' },
    { label: '父马', value: sire ? <><Link to={`/breeding/horses/${sire.horse_id}`}>{sire.name}</Link><small>{verificationLabel[horse.sire_verification]}</small></> : '资料待补充' },
    { label: '母马', value: dam ? <><Link to={`/breeding/horses/${dam.horse_id}`}>{dam.name}</Link><small>{verificationLabel[horse.dam_verification]}</small></> : '资料待补充' },
    { label: '所在地点', value: base?.name ?? '基地待补充' },
    { label: '档案状态', value: <>{statusLabel[horse.status]}<small>{dossierLabel[dossierOf(horse)]}</small></> },
    ...counts.map(([label, value, unit]) => ({ label, value: <CountFigure value={value} unit={unit} /> })),
    { label: latestGrowth ? `最近${metricLabel[latestGrowth.metric_code].label}` : '最近体尺', value: latestGrowth ? <>{latestGrowth.value}<small>{latestGrowth.unit} · {latestGrowth.record_date}</small></> : '暂无' },
    { label: '档案更新', value: horse.updated_at },
  ]

  return <BreedingFrame title={horse.name} description={`${horse.horse_id} 的演示档案。`} crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '一马一档', to: `/breeding/horses${list}` }, { label: `${horse.name} ${horse.horse_id}` }]}>
    <article className="breed-run">
      <figure className="breed-run__scene">
        <img src="/media/hero.webp" alt="" />
        <figcaption>示意图，不是 {horse.horse_id} 的实拍。画面是门户里向右奔跑的马。</figcaption>
      </figure>
      <div className="breed-run__data">
        <header>
          <h1>{horse.name}</h1>
          <p>
            <button type="button" className="breed-button--text" onClick={() => navigator.clipboard.writeText(horse.horse_id).then(() => setCopied('已复制编号'), () => setCopied('复制失败，请手动选择编号'))}>{horse.horse_id}</button>
            {copied ? <span role="status">{copied}</span> : null}
            <span>{breedName}</span>
          </p>
          <p>
            <button type="button" className="breed-button--text" onClick={() => setBaseOpen(true)}>{base?.name ?? '基地待补充'}</button>
            <button type="button" className="breed-button--text" onClick={() => setStatusOpen(true)}>{dossierLabel[dossierOf(horse)]} · {statusLabel[horse.status]}</button>
          </p>
          <div className="breed-hero__actions">
            <Link className="breed-button breed-button--ghost" to={`/breeding/horses${list}`}>返回列表</Link>
            <Link className="breed-button breed-button--ghost" to={`/breeding/pedigree?horseId=${horse.horse_id}`}>查看血统</Link>
            <button type="button" className="breed-button" onClick={() => setEditing(true)}>编辑档案</button>
          </div>
          <p className="breed-note">当前为演示中的育种员身份，修改只留在本次会话。</p>
          {notice ? <p role="status">{notice}</p> : null}
        </header>
        <dl>
          {rows.map((row, index) => <div key={row.label} style={{ '--i': index } as CSSProperties}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>)}
        </dl>
      </div>
    </article>
    <div className="breed-tabs" role="tablist" aria-label="档案分类">
      {tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => openTab(id)}>{label}</button>)}
    </div>
    <section className="breed-panel" role="tabpanel">
      {tab === 'overview' ? <>
        {events.length
          ? <ol className="breed-timeline">{events.map(event => <li key={`${event.date}-${event.summary}`}><time>{event.date}</time><span>{event.summary}</span><small>{event.source}</small></li>)}</ol>
          : <p>暂无成长、健康或检测事件。</p>}
        {audits.filter(item => item.horse_id === horse.horse_id).map(item => <p key={item.id}>{item.at} {item.summary}</p>)}
      </> : null}
      {tab === 'pedigree' ? <div>
        <p>父马 {sire ? `${sire.name}（${sire.horse_id}）` : '待补充'}，{verificationLabel[horse.sire_verification]}。</p>
        <p>母马 {dam ? `${dam.name}（${dam.horse_id}）` : '待补充'}，{verificationLabel[horse.dam_verification]}。</p>
        <Link className="breed-button" to={`/breeding/pedigree?horseId=${horse.horse_id}`}>展开完整血统树</Link>
      </div> : null}
      {tab === 'genetics' ? <ul className="breed-stack">{mine.tests.length ? mine.tests.map(test => <li key={test.test_id}><Link to={`/breeding/health-genetics?horseId=${horse.horse_id}&test=${test.test_id}`}>{test.sample_date} · {test.institution} · {test.report_id} · {reviewLabel[test.review_status]}</Link></li>) : <li>暂无检测记录</li>}</ul> : null}
      {tab === 'health' ? <div>
        <p>{mine.growth.length ? `已有 ${mine.growth.length} 条体尺记录。` : '暂无连续测量记录。'}</p>
        <ul className="breed-stack">{mine.health.map(item => <li key={item.record_id}>{item.record_date} · {item.record_type} · {item.result} · {reviewLabel[item.review_status]}</li>)}</ul>
        <Link to={`/breeding/health-genetics?horseId=${horse.horse_id}&section=growth`}>查看成长曲线</Link>
      </div> : null}
      {tab === 'breeding' ? <ul className="breed-stack">{mine.breedings.length ? mine.breedings.map(item => <li key={item.breeding_id}><Link to={`/breeding/management?record=${item.breeding_id}`}>{item.breeding_id} · {item.date} · {breedingStatusLabel[item.status]}</Link></li>) : <li>暂无繁育记录</li>}
        {mine.offspring.map(child => <li key={child.horse_id}>后代 <Link to={`/breeding/horses/${child.horse_id}`}>{child.name} {child.horse_id}</Link> · 父 {verificationLabel[child.sire_verification]} / 母 {verificationLabel[child.dam_verification]}</li>)}
        {foalings.filter(item => item.offspring_horse_id === horse.horse_id).map(item => <li key={item.foaling_id}>产驹记录 {item.foaling_id}：{item.notes}</li>)}
      </ul> : null}
      {tab === 'racing' ? <ul className="breed-stack">{mine.races.length ? mine.races.map(item => <li key={item.record_id}>{item.date} · {item.event_name} · {item.class_name} · {item.result_summary} · {item.rank} · {item.status === 'pending' ? '待发布' : '演示摘录'}</li>) : <li>暂无赛事摘录。正式成绩由赛事模块维护。</li>}</ul> : null}
      {tab === 'trade' ? <ul className="breed-stack">{mine.trades.length ? mine.trades.map(item => <li key={item.transaction_id}>{item.date} · {item.trade_type} · {item.region} · {item.authorization_status === 'granted' ? item.price_summary : '交易信息受权限保护'}</li>) : <li>暂无授权展示的交易摘要。</li>}</ul> : null}
    </section>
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

function CountFigure({ value, unit }: { value: number, unit: string }) {
  const shown = useCounted(value)
  return <>{shown}<small>{unit}</small></>
}

function useCounted(target: number) {
  const [value, setValue] = useState(target)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) {
      setValue(target)
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 720)
      setValue(Math.round(target * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    setValue(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return value
}
