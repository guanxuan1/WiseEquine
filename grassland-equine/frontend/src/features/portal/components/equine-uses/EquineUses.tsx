import { plate, ring, horseStories } from './equine-uses.data'
import { stridePosition, useGaitSequence } from './useGaitSequence'
import { media } from '../../content/home'
import './equine-uses.css'

function UseStory({ story }: { story: typeof horseStories[keyof typeof horseStories] }) {
  return <div className="equine-uses__copy">
    <h3>{story.title}</h3><p className="equine-uses__lead">{story.lead}</p>
    <p>{story.body}</p>
    <p className="equine-uses__case">{story.example}</p>
  </div>
}

/** The museum plate has twenty real exposures in chronological order, five across. */
function GaitStudy({ frame }: { frame: number }) {
  function exposure(index: number, position = 0) {
    return <div className="equine-uses__exposure" key={position}>
      <img src={plate} loading="lazy" decoding="async" alt="" style={stridePosition(index)} />
    </div>
  }
  return <figure className="equine-uses__study" aria-label="1887年，马匹 Pronto 的连续侧面摄影">
    <div className="equine-uses__projection">{exposure(frame)}</div>
    <div className="equine-uses__contact" aria-hidden="true">{[0, 5, 10, 15].map(exposure)}</div>
    <figcaption>迈布里奇《Pronto 的步态》，1887 年<span>美国国家美术馆藏</span></figcaption>
  </figure>
}

export function EquineUses() {
  const { trackRef, gaitFrame } = useGaitSequence()

  return <section id="equine-uses" ref={trackRef} className="equine-uses" aria-labelledby="equine-uses-title">
    <div className="equine-uses__pin">
      <h2 id="equine-uses-title">马的三种身手</h2>
      <article className="equine-uses__scene equine-uses__racing">
        <img className="equine-uses__track-photo" src={media.racing} alt="弯道上两匹马并排疾驰，骑手俯身贴近马颈" loading="lazy" />
        <UseStory story={horseStories.racing} />
      </article>
      <article className="equine-uses__scene equine-uses__gait">
        <img className="equine-uses__gait-field" src={media.fieldRace} width="1200" height="800" alt="" loading="lazy" decoding="async" />
        <GaitStudy frame={gaitFrame} />
        <UseStory story={horseStories.gait} />
      </article>
      <article className="equine-uses__scene equine-uses__show">
        <figure className="equine-uses__standing">
          <img src={ring} alt="牵马人立在马头一侧，栗褐色马的头颈、背线与四肢完整可见" loading="lazy" width="1599" height="900" />
          <figcaption><img src={media.raceTack} alt="马鞍皮革边缘垂着金属马镫" loading="lazy" width="1200" height="800" /><span>鞍具细部</span></figcaption>
        </figure>
        <UseStory story={horseStories.show} />
      </article>
    </div>
  </section>
}
