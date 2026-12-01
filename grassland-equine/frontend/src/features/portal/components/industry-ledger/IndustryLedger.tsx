import { spreads } from './industry-ledger.data'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import './industry-ledger.css'

export function IndustryLedger() {
  const { trackRef } = useScrollSequence(spreads.length, { enterVh: 36, exitVh: 36 })
  return <section ref={trackRef} id="industry" className="industry-ledger" aria-labelledby="industry-heading">
    <div className="industry-ledger__pin">
      <h2 id="industry-heading">从牧场到市场</h2>
      {spreads.map(spread => <article key={spread.scene} className="industry-ledger__spread" data-scene={spread.scene}>
        <figure className="industry-ledger__plate">
          <img src={spread.photo} width="1600" height="900" alt={spread.alt} loading="lazy" decoding="async" />
        </figure>
        <div className="industry-ledger__type">
          <p className="industry-ledger__topic">{spread.topic}</p>
          <h3>{spread.title.map(line => <span key={line}>{line}</span>)}</h3>
          <p className="industry-ledger__story">{spread.story}</p>
          <p className="industry-ledger__note">{spread.note}</p>
        </div>
      </article>)}
    </div>
  </section>
}
