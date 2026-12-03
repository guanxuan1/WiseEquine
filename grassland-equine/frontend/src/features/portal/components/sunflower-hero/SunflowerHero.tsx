import type { ContentsChapter } from '../sunflower-contents/sunflower-contents.data'
import './sunflower-hero.css'

/**
 * 巨型字展示层：背景照片与大字由篇内目录墙的卡片驱动。
 * 这一层不再自带轮播，也不设标签带，九张卡片是这一组内容唯一的目录。
 */
export function SunflowerHero({ chapters, activeIndex }: {
  chapters: ContentsChapter[]
  /** 当前展示在背景照片与巨型字上的那一章。 */
  activeIndex: number
}) {
  return <div className="sunflower-hero" id="sunflower-hero">
    <p className="sunflower-hero__eyebrow">专题导览 · 太阳花马</p>

    <div className="sunflower-hero__row">
      <div className="sunflower-hero__stage" aria-live="polite">
        {chapters.map((chapter, position) => {
          const content = <>
            {chapter.lead}<br /><span className="sunflower-hero__accent">{chapter.accent}</span>
          </>
          return <div key={chapter.id} className="sunflower-hero__slide"
            data-on={position === activeIndex || undefined}>
            {/* 第一章承担专题标题语义。页面唯一的 h1 在开场舞台的标语上，
                这里降为 h2，避免文档里出现两个一级标题。 */}
            {position === 0
              ? <h2 className="sunflower-hero__big" id="story-title">{content}</h2>
              : <p className="sunflower-hero__big">{content}</p>}
            {chapter.english && <p className="sunflower-hero__english" lang="en">{chapter.english}</p>}
            {chapter.note && <p className="sunflower-hero__note">{chapter.note}</p>}
          </div>
        })}
      </div>
    </div>
  </div>
}
