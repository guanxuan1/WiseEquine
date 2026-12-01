import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { HorseReel } from '../../features/breeding/components/HorseReel'
import { ageLabel, metricLabel } from '../../features/breeding/labels'
import { useBreeding } from '../../features/breeding/store'
import type { MetricCode } from '../../features/breeding/types'

const GrowthChart = lazy(() => import('../../features/breeding/components/GrowthChart'))

const abilities = [
  { title: '一马一档', text: '用统一编号归集身份、成长、健康、血统与繁育记录。', to: '/breeding/horses', image: '/media/field-study.webp' },
  { title: '血统谱系', text: '按编号查看父系、母系和后代，缺资料与待核验分开显示。', to: '/breeding/pedigree?horseId=SHM-0001', image: '/media/bloodline.webp' },
  { title: '基因与生理', text: '保留检测原文、体尺单位和健康记录，不自行解释遗传能力。', to: '/breeding/health-genetics?horseId=SHM-0001', image: '/media/pasture-measure.webp' },
  { title: '繁育管理', text: '登记配种、检查、产驹，并为幼驹建立待核验的父母关系。', to: '/breeding/management', image: '/media/mare-foal.webp' },
  { title: '育种辅助分析', text: '对照双方已录入资料，列出已知、缺失和需要复核的事项。', to: '/breeding/analysis', image: '/media/stud-yard.webp' },
]

const preview = [
  { id: 'SHM-0001', role: '当前马匹' },
  { id: 'SHM-0004', role: '父马' },
  { id: 'SHM-0005', role: '母马' },
  { id: 'SHM-0008', role: '祖父' },
  { id: 'SHM-0009', role: '祖母' },
]

export default function BreedingHomePage() {
  const horses = useBreeding(state => state.bases && state.horses)
  const growth = useBreeding(state => state.growth)
  const [metric, setMetric] = useState<MetricCode>('height')
  const [range, setRange] = useState<'6m' | '1y' | 'all'>('1y')
  const points = filterGrowth(growth, 'SHM-0001', metric, range)

  return <BreedingFrame
    title="数字育种"
    description="围绕统一马匹编号查看档案、血统、检测、成长与繁育的演示模块。"
    crumbs={[{ label: '数字育种' }]}
    hero={<section className="breed-hero">
      <img src="/media/hero-field.webp" alt="示意图：草原上的马，不对应某一匹档案马" />
      <div>
        <p className="breed-kicker">数字育种</p>
        <h1>从编号认出一匹马</h1>
        <p>档案、血统、体尺和繁育记在同一条演示记录上。能对上的写出来，缺的留在原处。</p>
        <div className="breed-hero__actions">
          <Link className="breed-button" to="/breeding/horses">查看马匹档案</Link>
          <Link className="breed-button breed-button--ghost" to="/breeding/pedigree?horseId=SHM-0001">探索血统谱系</Link>
        </div>
      </div>
    </section>}>
    <div className="breed-hall breed-home-hall">
      <header>
        <div>
          <h2>全部演示马</h2>
          <p>{horses.length} 匹都在这里。照片是示意图，不是这些编号的实拍。</p>
        </div>
        <Link to="/breeding/horses">查看全部档案</Link>
      </header>
      <HorseReel horses={horses} />
    </div>
    <section className="breed-index">
      <h2>接着可以做的事</h2>
      <ol>
        {abilities.map((item, index) => <li key={item.title}>
          <Link to={item.to}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <img src={item.image} alt="" />
          </Link>
        </li>)}
      </ol>
    </section>
    <section className="breed-section">
      <div className="breed-section__head">
        <h2>昭昭的近亲</h2>
        <Link to="/breeding/pedigree?horseId=SHM-0001">查看完整谱系</Link>
      </div>
      <ul className="breed-lineage">
        {preview.map(item => {
          const horse = horses.find(entry => entry.horse_id === item.id)
          return <li key={item.id}><Link to={`/breeding/horses/${item.id}`}><small>{item.role}</small><strong>{horse?.name}</strong><span>{item.id}</span></Link></li>
        })}
      </ul>
    </section>
    <section className="breed-measure">
      <div className="breed-section__head">
        <h2>昭昭的{metricLabel[metric].label}</h2>
        <p>演示测量 · 单位 {metricLabel[metric].unit} · 样例来自固定记录</p>
      </div>
      <div className="breed-toolbar">
        {(['height', 'weight', 'girth'] as MetricCode[]).map(item => <button key={item} type="button" className="breed-chip" aria-pressed={metric === item} onClick={() => setMetric(item)}>{metricLabel[item].label}</button>)}
        {([['6m', '近 6 个月'], ['1y', '近 1 年'], ['all', '全部']] as const).map(([id, label]) => <button key={id} type="button" className="breed-chip" aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>)}
      </div>
      {points.length < 2
        ? <p className="breed-empty">这个时间范围内不足两次测量，不连成趋势线。{points[0] ? `${points[0].date} 为 ${points[0].value} ${metricLabel[metric].unit}。` : '暂无连续测量记录。'}</p>
        : <Suspense fallback={<p>正在准备曲线。</p>}>
          <GrowthChart points={points} unit={metricLabel[metric].unit} label={metricLabel[metric].label} />
        </Suspense>}
      <p className="breed-note">年龄示例：昭昭现为 {ageLabel(horses.find(horse => horse.horse_id === 'SHM-0001')?.birth_date ?? null)}，由出生日期计算。</p>
    </section>
    <section className="breed-close">
      <h2>让每一匹马的成长与传承都有迹可循</h2>
      <div>
        <Link className="breed-button" to="/breeding/horses">进入数字档案</Link>
        <Link className="breed-button breed-button--ghost" to="/contact">了解平台合作</Link>
      </div>
    </section>
  </BreedingFrame>
}

function filterGrowth(records: ReturnType<typeof useBreeding.getState>['growth'], horseId: string, metric: MetricCode, range: '6m' | '1y' | 'all') {
  const mine = records.filter(record => record.horse_id === horseId && record.metric_code === metric)
    .sort((a, b) => a.record_date.localeCompare(b.record_date))
  const latest = mine.at(-1)?.record_date
  if (!latest || range === 'all') return mine.map(point)
  const start = new Date(`${latest}T00:00:00`)
  start.setMonth(start.getMonth() - (range === '6m' ? 6 : 12))
  const from = start.toISOString().slice(0, 10)
  return mine.filter(record => record.record_date >= from).map(point)
}

function point(record: { record_date: string, value: number, recorder: string, method: string }) {
  return { date: record.record_date, value: record.value, recorder: record.recorder, method: record.method }
}
