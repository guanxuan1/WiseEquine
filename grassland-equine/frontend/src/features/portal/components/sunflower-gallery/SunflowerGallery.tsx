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
 * 草原影像手记：一段宣言加一条横向照片带。
 * 照片带随页面滚动横向推进，图注时间码对应门户影片中的位置。
 */
export function SunflowerGallery() {
  const { sectionRef, trackRef, windowRef } = useSunflowerGallery()

  return <section className="sunflower-gallery" ref={sectionRef} aria-labelledby="sunflower-gallery-title">
    <header className="sunflower-gallery__manifesto">
      <img className="sunflower-gallery__cover" src={sunflowerGalleryCover.src} alt={sunflowerGalleryCover.alt}
        loading="eager" decoding="async" style={{ objectPosition: sunflowerGalleryCoverFocus }} />
      <h2 id="sunflower-gallery-title">
        <span className="sunflower-gallery__wipe">一匹马的成长，</span>
        <span className="sunflower-gallery__wipe">从<em>草原</em>开始。</span>
      </h2>
      <p>循着影像中的马群、牧人和骑手，走近太阳花马的生活与培育。</p>
    </header>

    <div className="sunflower-gallery__viewport" ref={windowRef}
      aria-label="草原影像手记，图注时间对应门户影片">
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
            <figcaption><span>{plate.title}</span><span>{plate.time}</span></figcaption>
          </figure>
        })}
      </div>
    </div>
  </section>
}
