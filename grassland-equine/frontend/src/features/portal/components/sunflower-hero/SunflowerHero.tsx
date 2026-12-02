import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { sunflowerHeroSlides } from './sunflower-hero.data'
import { useSunflowerHero } from './useSunflowerHero'
import './sunflower-hero.css'

export function SunflowerHero() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { index, playing, select, step, setVisible } = useSunflowerHero(sunflowerHeroSlides.length, reduced)
  const stage = useRef<HTMLDivElement>(null)
  const slides = sunflowerHeroSlides
  const current = slides[index]

  useEffect(() => {
    const node = stage.current
    if (!node) return
    if (reduced) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      setVisible(entries[0]?.isIntersecting ?? false)
    }, { threshold: 0.3 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced, setVisible])

  return <section className="sunflower-hero" id="sunflower-hero" ref={stage}
    aria-label="太阳花马专题封面" data-playing={playing || undefined}>
    <div className="sunflower-hero__media" aria-hidden="true">
      {slides.map((slide, position) => <div key={slide.id} className="sunflower-hero__bg" data-on={position === index || undefined}>
        <img src={slide.photo} alt="" loading={position === 0 ? 'eager' : 'lazy'} decoding="async"
          style={{ objectPosition: slide.focus }} />
      </div>)}
    </div>

    <div className="sunflower-hero__inner">
      <p className="sunflower-hero__eyebrow">专题导览 · 太阳花马</p>

      <div className="sunflower-hero__row">
        <div className="sunflower-hero__stage" aria-live="polite">
          {slides.map((slide, position) => {
            // 与参考一致：只有首幕承担标题语义，其余幕以正文级样式出现。
            const content = <>
              {slide.lead}<br /><span className="sunflower-hero__accent">{slide.accent}</span>
            </>
            return <div key={slide.id} className="sunflower-hero__slide" data-on={position === index || undefined}
              id={`sunflower-hero-${slide.id}`} role="tabpanel" aria-labelledby={`sunflower-hero-tab-${slide.id}`}>
              {/* 首幕承担专题标题语义。页面唯一的 h1 在开场舞台的标语上，
                  这里降为 h2，避免文档里出现两个一级标题。 */}
              {position === 0
                ? <h2 className="sunflower-hero__big" id="story-title">{content}</h2>
                : <p className="sunflower-hero__big">{content}</p>}
              {slide.english && <p className="sunflower-hero__english" lang="en">{slide.english}</p>}
              {slide.note && <p className="sunflower-hero__note">{slide.note}</p>}
            </div>
          })}
        </div>

        <div className="sunflower-hero__nav">
          <button type="button" className="sunflower-hero__arrow" aria-label="上一幕"
            onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button type="button" className="sunflower-hero__arrow" aria-label="下一幕"
            onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      <div className="sunflower-hero__tabs" role="tablist" aria-label="太阳花马专题各幕">
        {slides.map((slide, position) => <button key={slide.id} type="button" role="tab"
          id={`sunflower-hero-tab-${slide.id}`} aria-controls={`sunflower-hero-${slide.id}`}
          aria-selected={position === index}
          className="sunflower-hero__tab" data-on={position === index || undefined}
          onClick={() => select(position)}>
          <i aria-hidden="true" /><span>{slide.label}</span>
        </button>)}
      </div>

      <p className="sunflower-hero__exit">
        <Link to="/stories/sunflower">阅读太阳花马专题</Link>
      </p>
    </div>
  </section>
}
