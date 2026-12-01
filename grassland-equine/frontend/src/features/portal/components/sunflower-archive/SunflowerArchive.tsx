import type { CSSProperties } from 'react'
import { frames } from './sunflower-archive.data'
import { anchorPosition, useSunflowerArchive } from './useSunflowerArchive'
import './sunflower-archive.css'

export function SunflowerArchive() {
  const { trackRef, active, pinned, navigate, registerPhoto } = useSunflowerArchive()

  return <section id="sunflower" ref={trackRef} className="sunflower-archive" aria-labelledby="sunflower-archive-title">
    {pinned && frames.map((frame, index) => <span key={frame.id} id={frame.id} className="sunflower-archive__anchor"
      aria-hidden="true" style={{ top: anchorPosition(index) }} />)}
    <div className="sunflower-archive__pin" role="group" tabIndex={0} data-shot={active} onKeyDown={navigate}
      aria-label="太阳花马来历与摄影年鉴，可用方向键逐幕阅读" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home End">
      <header className="sunflower-archive__header"><h2 id="sunflower-archive-title">太阳花马年鉴</h2></header>
      <div className="sunflower-archive__filmstrip">
        {frames.map((frame, index) => <figure key={frame.id} id={pinned ? undefined : frame.id} data-scene={frame.scene}
          className="sunflower-archive__frame" ref={node => registerPhoto(index, node)}
          style={{ '--cut': index / frames.length } as CSSProperties}>
          <div className="sunflower-archive__exposure">
            <img src={frame.photo} alt={frame.alt} loading="lazy" decoding="async" />
          </div>
          <figcaption className="sunflower-archive__caption">
            {frame.year && <time dateTime={frame.date}><span className="sunflower-archive__year">{frame.year}</span>{' '}
              <span className="sunflower-archive__day">{frame.day}</span></time>}
            <h3>{frame.title}</h3>
            <p><span className="sunflower-archive__place">{frame.place}</span>{' '}{frame.line}</p>
          </figcaption>
        </figure>)}
      </div>
    </div>
  </section>
}
