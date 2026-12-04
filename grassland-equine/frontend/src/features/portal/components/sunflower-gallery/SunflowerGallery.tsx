import {
  galleryFocus,
  galleryPhoto,
  sunflowerGalleryCover,
  sunflowerGalleryCoverFocus,
  sunflowerGalleryNote,
  sunflowerGalleryPlates,
} from './sunflower-gallery.data'
import { useSunflowerGallery } from './useSunflowerGallery'
import './sunflower-gallery.css'

/**
 * 草原影像手记：一片暮归实景，加一条横向照片带。
 *
 * 暮归这张照片铺成整节的场景层，随滚动钉在视口上；
 * 宣言标题与横向推进的照片带都浮在这一层之上，
 * 读起来是一片连续的草原，而不是两段各自为政的版面。
 */
export function SunflowerGallery() {
  const { sectionRef, trackRef, windowRef, titleRef, revealed } = useSunflowerGallery()

  return <section className="sunflower-gallery" ref={sectionRef} aria-labelledby="sunflower-gallery-title">
    <div className="sunflower-gallery__scene" aria-hidden="true">
      <img className="sunflower-gallery__cover" src={sunflowerGalleryCover.src} alt=""
        loading="eager" decoding="async" style={{ objectPosition: sunflowerGalleryCoverFocus }} />
      <span className="sunflower-gallery__veil" />
    </div>

    <header className="sunflower-gallery__manifesto">
      <h2 id="sunflower-gallery-title" ref={titleRef} data-revealed={revealed || undefined}>
        <span className="sunflower-gallery__wipe">一匹马的成长，</span>
        <span className="sunflower-gallery__wipe">从<em>草原</em>开始。</span>
      </h2>
      <p>循着影像中的马群、牧人和骑手，走近太阳花马的生活与培育。</p>
    </header>

    <div className="sunflower-gallery__viewport" ref={windowRef}
      aria-label="草原影像手记，太阳花马专题的现场画面">
      <div className="sunflower-gallery__track" ref={trackRef}>
        {sunflowerGalleryPlates.map((plate, index) => {
          // 第三格前插入通栏标题，照片带读到中间才出现这一句。
          const note = index === 3
            ? <h3 className="sunflower-gallery__note" key="note">
              <span>{sunflowerGalleryNote.first}</span>
              <em>{sunflowerGalleryNote.second}</em>
            </h3>
            : null
          return <figure key={plate.key} className={`sunflower-gallery__photo sunflower-gallery__photo--${plate.variant}`}>
            {note}
            <img src={galleryPhoto(plate.key)} alt={plate.alt} loading={index < 3 ? 'eager' : 'lazy'}
              decoding="async" style={{ objectPosition: galleryFocus(plate.key) }} />
            {/* 图注只留画面主句。 */}
            <figcaption><span>{plate.title}</span></figcaption>
          </figure>
        })}
      </div>
    </div>
  </section>
}
