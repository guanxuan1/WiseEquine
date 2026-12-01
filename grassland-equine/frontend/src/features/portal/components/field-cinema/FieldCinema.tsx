import * as Toggle from '@radix-ui/react-toggle'
import { useHoofCloseup } from './useHoofCloseup'
import { film, media } from '../../content/home'
import { useScrollSequence } from '../../hooks/useScrollSequence'
import { ViewportFilm } from '../viewport-film/ViewportFilm'
import './field-cinema.css'

function HoofCloseup({ interactive }: { interactive: boolean }) {
  const { frame, enlarged, onPointer, onPointerMove, onKeyDown, setEnlarged } = useHoofCloseup()

  return <figure ref={frame} className="field-cinema__hoof" data-enlarged={enlarged}>
    <img className="field-cinema__still" src={media.hoof} width="1600" height="900" loading="lazy"
      alt="逆光里，前蹄擦过草尖，细小的草籽从蹄下飞起" />
    <div className="field-cinema__glass" aria-hidden="true">
      <img className="field-cinema__still" src={media.hoof} width="1600" height="900" loading="lazy" alt="" />
    </div>
    <div className="field-cinema__rim" aria-hidden="true" />
    <figcaption className="field-cinema__type">
      <h3>落蹄</h3><p>草籽擦过蹄缘，在逆光里亮了一瞬。</p>
    </figcaption>
    <Toggle.Root className="field-cinema__inspect" aria-label="增强落蹄特写的放大倍率"
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space"
      pressed={enlarged} disabled={!interactive} onPointerDown={onPointer}
      onPointerMove={onPointerMove}
      onPressedChange={setEnlarged} onKeyDown={onKeyDown} />
  </figure>
}

export function FieldCinema() {
  const { trackRef, active } = useScrollSequence(24)
  return <section ref={trackRef} id="cinema" className="field-cinema" aria-labelledby="cinema-title">
    <div className="field-cinema__pin">
      <header className="field-cinema__valley">
        <div className="field-cinema__film">
          <ViewportFilm src={media.film} poster={media.filmPoster} alt={film.alt} captions={film.captions}
            onAir={active < 11} />
        </div>
        <img className="field-cinema__contact" src={media.dusk} width="1600" height="900"
          loading="lazy" alt="" aria-hidden="true" />
        <div className="field-cinema__type">
          <h2 id="cinema-title">旷野三镜</h2>
          <p>越过草坡，看一匹马如何落蹄，又如何随群暮归。</p>
        </div>
      </header>
      <HoofCloseup interactive={active >= 11 && active < 16} />
      <figure className="field-cinema__dusk">
        <img className="field-cinema__still" src={media.dusk} width="1600" height="900" loading="lazy"
          alt="晚霞的最后一线光里，一匹幼驹沿山脊跟着马群往回走" />
        <figcaption className="field-cinema__type">
          <h3>暮归</h3><p>最后一匹幼驹，跟上了山脊上的队伍。</p>
        </figcaption>
      </figure>
    </div>
  </section>
}
