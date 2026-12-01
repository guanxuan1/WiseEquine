import { shots } from './pasture-journal.data'
import type { CSSProperties } from 'react'
import { media } from '../../content/home'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import './pasture-journal.css'

export function PastureJournal() {
  const { trackRef, active } = useScrollSequence(shots.length, { enterVh: 52 })

  return <section id="pasture" ref={trackRef} className="pasture-journal" aria-labelledby="pasture-journal-title">
    <div className="pasture-journal__pin" style={{ '--pasture-landscape': `url("${media.pasture}")` } as CSSProperties}>
      <h2 id="pasture-journal-title">牧场手记</h2>
      <ol className="pasture-journal__reel" role="list">
        {shots.map((shot, index) => {
          const current = active === index
          return <li key={shot.id} data-frame={shot.id} data-current={current}
            aria-current={current ? 'step' : undefined} style={shot.style}>
            <figure>
              <div className="pasture-journal__window">
                <img src={shot.image} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" />
              </div>
              <figcaption>
                <h3>{shot.title}</h3>
                <p>{shot.caption}</p>
              </figcaption>
            </figure>
          </li>
        })}
      </ol>
    </div>
  </section>
}
