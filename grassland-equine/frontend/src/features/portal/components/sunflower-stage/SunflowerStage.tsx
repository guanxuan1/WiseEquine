import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { sunflowerStage, sunflowerStageActions } from './sunflower-stage.data'
import { useSunflowerStage } from './useSunflowerStage'
import './sunflower-stage.css'

export function SunflowerStage() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { refs } = useSunflowerStage(reduced)
  const data = sunflowerStage

  // 减动效时舞台保持静态，不再滚动贴顶。
  useEffect(() => {
    const node = refs.stage.current
    if (!node) return
    node.dataset.static = reduced ? 'on' : 'off'
  }, [reduced, refs.stage])

  return <section className="sunflower-stage" aria-label="太阳花马与草原影像">
    <div className="sunflower-stage__track" ref={refs.track}>
      <div className="sunflower-stage__stage" ref={refs.stage}>
        <canvas className="sunflower-stage__topography" ref={refs.topography} aria-hidden="true" />
        <div className="sunflower-stage__copy" aria-hidden="true" ref={refs.copy}>
          <div className="sunflower-stage__row" ref={refs.rowHan}>{data.hanRow.repeat(8)}</div>
          <div className="sunflower-stage__row sunflower-stage__row--latin" ref={refs.rowLatin}>
            {data.latinRow.repeat(8)}
          </div>
        </div>
        <p className="sunflower-stage__message" ref={refs.message}>{data.message}</p>

        <figure className="sunflower-stage__frame" ref={refs.frame}>
          <div className="sunflower-stage__subject" ref={refs.subject}>
            <img className="sunflower-stage__face" ref={refs.face} fetchPriority="high"
              src={data.image.src} width={data.image.width} height={data.image.height} alt={data.image.alt} />
            <img className="sunflower-stage__colour" ref={refs.colour}
              src={data.image.src} width={data.image.width} height={data.image.height} alt="" />
            <canvas className="sunflower-stage__paint" ref={refs.paint} aria-hidden="true" />
          </div>
          <div className="sunflower-stage__screen" ref={refs.screen} aria-hidden="true" />
          <figcaption className="sunflower-stage__caption" ref={refs.caption}>
            <strong>{data.image.title}</strong>
          </figcaption>
        </figure>

        <div className="sunflower-stage__story" ref={refs.hud}>
          <p className="sunflower-stage__kicker" lang="en">{data.kicker}</p>
          <h1 className="sunflower-stage__title">
            <span>{data.titleLead}</span>
            <strong>{data.titleRest}<wbr /><b className="sunflower-stage__identity">{data.titleAccent}</b></strong>
          </h1>
          <p className="sunflower-stage__deck">{data.deck}</p>
          <div className="sunflower-stage__actions">
            {sunflowerStageActions.map(action => <Link key={action.to} to={action.to}
              className={`sunflower-stage__action sunflower-stage__action--${action.variant}`}>
              {action.label} <span aria-hidden="true">{action.arrow}</span>
            </Link>)}
          </div>
        </div>

        <div className="sunflower-stage__film-tools" ref={refs.tools}>
          <button type="button" className="sunflower-stage__touch" ref={refs.touch} aria-pressed="false">
            开启触摸显影
          </button>
        </div>
      </div>
    </div>
  </section>
}
