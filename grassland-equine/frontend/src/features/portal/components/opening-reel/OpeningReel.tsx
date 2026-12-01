import { ViewportFilm } from '../viewport-film/ViewportFilm'
import { media, opening } from '../../content/home'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import { useStoryScroll } from '../../hooks/useStoryScroll'

function BloodlineReel() {
  const { trackRef } = useScrollSequence(2, { enterVh: 68, exitVh: 52 })
  return <section id="bloodline" ref={trackRef} className="story-pass scene-bloodline" aria-labelledby="bloodline-title">
    <div className="stage">
      <div className="origin-shot origin-shot--portrait">
        <img className="chapter-photo" src={media.bloodline} width="1200" height="675" loading="lazy"
          alt="栗色马侧过头，皮革笼头沿着马眼下方斜穿过脸颊" />
        <div className="bloodline-words scene-words">
          <h2 id="bloodline-title">从祖辈读起</h2>
          <p>认出一匹马，从毛色和斑纹开始。<br />读懂它的来处，要沿着父母的登记往回找。</p>
        </div>
      </div>
      <figure className="origin-shot origin-shot--winter">
        <img src={media.winterHerd} width="1600" height="900" loading="lazy" alt="冬日草场上，一匹白马立在风中，身后几匹马正在雪地上采食" />
        <figcaption className="origin-record">
          <p className="origin-record__place">2026 年 4 月 · 西乌珠穆沁旗</p>
          <h3>给草原上的白马建档</h3>
          <p>全旗六千余匹乌珠穆沁白马完成了芯片植入。<br />每一匹，都有了自己的身份记录。</p>
        </figcaption>
      </figure>
    </div>
  </section>
}

export function OpeningReel() {
  const { reelRef, onAir } = useStoryScroll()
  return <section className="story-reel" ref={reelRef} aria-label="草原与种源">
    <section id="home" className="story-pass scene-home" aria-labelledby="home-title">
      <div className="stage">
        <ViewportFilm src={media.heroLoop} poster={media.hero} alt={opening.alt}
          priority onAir={onAir === null || onAir === 'home'} />
        <div className="opening-words scene-words">
          <h1 id="home-title">{opening.title}</h1>
          <div className="opening-signature" lang="en">{opening.english}</div>
          <p>{opening.intro}</p>
        </div>
      </div>
    </section>
    <BloodlineReel />
  </section>
}
