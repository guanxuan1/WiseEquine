import { lazy, Suspense, type CSSProperties } from 'react'
import { scenes, markerRows } from './data-studio.data'
import { ViewportFilm } from '../viewport-film/ViewportFilm'
import { useChartProximity } from './useChartProximity'
import { media } from '../../content/home'
import { usePinnedSequenceLayout, useScrollSequence } from '../../hooks/useScrollSequence'
import { HelixStudy } from './HelixStudy'
import { CohortLedger } from './CohortLedger'
import { WaveformBoundary } from './WaveformBoundary'
import './data-studio.css'

const GaitWaveform = lazy(() => import('./GaitWaveform'))

function MarkerStudy() {
  return <figure className="data-studio__plate data-studio__genetics-art" aria-label="双螺旋结构与三份标记记录的概念图">
    <HelixStudy />
    <figcaption className="data-studio__marker">
      <span className="data-studio__plate-label">亲子标记比对示意</span>
      {markerRows.map(row => <div key={row.label} className="data-studio__marker-row">
        <span>{row.label}</span>
        {row.markers.map((pair, i) => <div className="data-studio__marker-pair" aria-hidden="true" key={i}>
          {pair.map(({ value, from }, j) => <i key={j} data-from={from} style={{ '--allele': value } as CSSProperties} />)}
        </div>)}
      </div>)}
    </figcaption>
  </figure>
}

function GaitSignal() {
  const { ref, nearby } = useChartProximity()
  return <figure className="data-studio__plate data-studio__gait-art" aria-label="示意步态信号，标记一只蹄触地和离地的时刻">
    <div className="data-studio__hoof-study">
      <img src={media.hoof} width="1600" height="900" alt="逆光下马蹄即将落向草地" loading="lazy" />
      <span className="data-studio__hairline" aria-hidden="true" />
    </div>
    <figcaption>
      <span className="data-studio__plate-label">惯性信号示意</span>
      <div ref={ref} className="data-studio__wave" aria-hidden="true">
        {nearby && <WaveformBoundary><Suspense fallback={null}><GaitWaveform /></Suspense></WaveformBoundary>}
      </div>
      <div className="data-studio__events" aria-hidden="true"><span>触地</span><span>离地</span></div>
    </figcaption>
  </figure>
}

function TrainingReplay({ onAir }: { onAir: boolean }) {
  return <figure className="data-studio__plate data-studio__training-art">
    <div className="data-studio__course">
      <ViewportFilm src={media.trainingReplay} poster={media.trainingPoster} onAir={onAir}
        alt="固定机位下，骑手随马群沿白色护栏从左向右跑过" />
    </div>
    <figcaption className="data-studio__replay-credit"><span>赛道侧拍</span><span lang="en">Mossan Cat / Pexels</span></figcaption>
  </figure>
}

export function DataStudio() {
  // Two beats in each chapter let the final ledger narrow from all foals to the auction cohort.
  const { trackRef, active } = useScrollSequence(scenes.length * 2, { enterVh: 36 })
  const pinned = usePinnedSequenceLayout()
  const sceneIndex = Math.floor(active / 2)
  return <section ref={trackRef} id="data-studio" className="data-studio" data-shot={sceneIndex} aria-labelledby="data-studio-heading">
    <div className="data-studio__pin">
      <header className="data-studio__mast"><h2 id="data-studio-heading">马匹数据档案</h2></header>
      {scenes.map(scene => <article key={scene.id} className={'data-studio__scene data-studio__scene--' + scene.id}
        aria-labelledby={'data-studio-' + scene.id}>
        {scene.id === 'genetics' && <img className="data-studio__backdrop" src={media.sirePortrait} width="720" height="720" alt="" loading="lazy"/>}
        {scene.id === 'cohort' && <img className="data-studio__backdrop" src={media.pastureHandover} width="1600" height="900" alt="" loading="lazy"/>}
        <div className="data-studio__copy">
          <p className="data-studio__topic">{scene.topic}</p><h3 id={'data-studio-' + scene.id}>{scene.title}</h3>
          <p>{scene.intro}</p><p>{scene.detail}</p>
        </div>
        {scene.id === 'genetics' && <MarkerStudy />}
        {scene.id === 'gait' && <GaitSignal />}
        {scene.id === 'training' && <TrainingReplay onAir={!pinned || sceneIndex === 2} />}
        {scene.id === 'cohort' && <CohortLedger pinned={pinned} offeredOnly={active === 7} />}
      </article>)}
    </div>
  </section>
}
