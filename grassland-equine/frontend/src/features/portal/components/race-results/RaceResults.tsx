import { champions } from './race-results.data'
import { media } from '../../content/home'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import { ViewportFilm } from '../viewport-film/ViewportFilm'
import './race-results.css'

export function RaceResults() {
  // The first fifth blends the handover into the course. The four race shots follow.
  const { trackRef, active } = useScrollSequence(5)
  return <section id="race-results" ref={trackRef} className="race-results" aria-labelledby="race-results-title"
    data-handoff={active === 0} data-shot={Math.max(0, active - 1)}>
    <span id="racing" className="race-results__anchor" aria-hidden="true" />
    <div className="race-results__pin">
      <div className="race-results__optics" aria-hidden="true">
        <div className="race-results__bend"><img src={media.racing} width="1200" height="675" loading="lazy" alt="" /></div>
        <div className="race-results__gate">
          {[0, 1, 2].map(blade => <div key={blade} className="race-results__blade">
            <img src={media.fieldRace} width="1200" height="800" loading="lazy" alt="" />
          </div>)}
        </div>
        <div className="race-results__stride"><img src={media.hoof} width="1200" height="675" loading="lazy" alt="" /></div>
        <div className="race-results__freeze"><img src={media.racing} width="1200" height="675" loading="lazy" alt="" /></div>
        {media.championFilm && <div className="race-results__official">
          <ViewportFilm src={media.championFilm} poster={media.fieldRace} alt="" onAir={active > 0 && active < 4} />
        </div>}
      </div>

      <div className="race-results__moment race-results__opening">
        <img className="race-results__still" src={media.fieldRace} width="1200" height="800" loading="lazy" alt="" />
        <div className="race-results__words">
          <p className="race-results__stage">赛前列阵</p>
          <h2 id="race-results-title">冠军冲线</h2>
          <p className="race-results__caption"><time dateTime="2025-08-24">2025 年 8 月 24 日</time>，呼和浩特。<br />两场 3800 米，各有一匹冠军。</p>
        </div>
      </div>
      {champions.map((finish, index) => <article key={finish.horse}
        className={'race-results__moment ' + (index === 0 ? 'race-results__turn-copy' : 'race-results__sprint-copy')}>
        <img className="race-results__still" src={finish.still} width="1200" height="675" loading="lazy" alt="" />
        <div className="race-results__words">
          <p className="race-results__stage">{finish.shot}</p>
          <h3>{finish.horse}</h3>
          <p className="race-results__caption">{finish.rider}{finish.account}</p>
        </div>
      </article>)}
      <div className="race-results__moment race-results__freeze-copy">
        <div className="race-results__words">
          <p className="race-results__stage">呼和浩特站 · 冲线定格</p>
          <div className="race-results__names">{champions.map(finish =>
            <div key={finish.horse}><span>{finish.heat}</span><strong>{finish.horse}</strong></div>
          )}</div>
        </div>
      </div>
    </div>
  </section>
}
