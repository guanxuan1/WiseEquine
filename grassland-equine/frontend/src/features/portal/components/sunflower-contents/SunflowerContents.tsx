import { useEffect, useRef } from 'react'
import { contentsArticle, contentsChapters } from './sunflower-contents.data'
import { useSunflowerContents } from './useSunflowerContents'
import './sunflower-contents.css'

/** 窗口里的第一页装下整篇文章，其余页签逐章打开。 */
const WHOLE_TAB = 'whole'

export function SunflowerContents() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { playIndex, hoverIndex, openIndex, hint, hover, open, close, setVisible } =
    useSunflowerContents(contentsChapters.length, reduced)
  const wall = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const entries = contentsChapters
  // openIndex 为 null 表示窗口未打开；0 号页签是“整篇”，1 号起才是九章。
  const whole = openIndex === 0
  const chapter = openIndex === null || openIndex === 0 ? null : entries[openIndex - 1]

  useEffect(() => {
    const node = wall.current
    if (!node) return
    if (reduced) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(entriesIn => {
      setVisible(entriesIn[0]?.isIntersecting ?? false)
    }, { threshold: 0.25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced, setVisible])

  // 详情窗口打开时把焦点移入，按 Esc 关闭。
  useEffect(() => {
    if (openIndex === null) return
    dialog.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close, openIndex])

  // 换页即回到章首，读者不必自己把上一章的滚动位置拖回来。
  useEffect(() => {
    if (openIndex === null) return
    const node = panel.current
    if (node) node.scrollTop = 0
  }, [openIndex])

  return <section className="sunflower-contents" id="sunflower-contents"
    aria-labelledby="sunflower-contents-title" ref={wall}>
    <header className="sunflower-contents__head">
      <p className="sunflower-contents__eyebrow">篇内目录</p>
      <h2 id="sunflower-contents-title">九个问题，<span>一篇一篇读</span></h2>
      <p className="sunflower-contents__lead">卡片一次只滚动一张。点一张，在下面的窗口里读完这一章。
        窗口第一页是整篇正文，九章都在里面。</p>
    </header>

    <ul className="sunflower-contents__wall">
      {entries.map((entry, index) => {
        const playing = hoverIndex ?? playIndex
        return <li key={entry.id} className="sunflower-contents__item"
          data-low={index % 2 === 1 || undefined}>
          <a className="sunflower-contents__card" href={`#${entry.id}`}
            data-play={index === playing || undefined}
            onMouseEnter={() => hover(index)}
            onMouseLeave={() => hover(null)}
            onFocus={() => hover(index)}
            onBlur={() => hover(null)}
            onClick={event => {
              event.preventDefault()
              open(index + 1)
            }}>
            <span className="sunflower-contents__scr">
              <img src={entry.photo} alt="" loading={index < 3 ? 'eager' : 'lazy'} decoding="async" />
            </span>
            <span className="sunflower-contents__info">
              <span className="sunflower-contents__kind">{entry.kind}</span>
              <strong className="sunflower-contents__name">{entry.label}</strong>
              <span className="sunflower-contents__go">打开这一章
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
                </svg>
              </span>
            </span>
          </a>
        </li>
      })}
    </ul>

    {openIndex !== null && <div className="sunflower-contents__browser" role="dialog" aria-modal="true"
      aria-labelledby="sunflower-contents-dialog-title" ref={dialog} tabIndex={-1}>
      <div className="sunflower-contents__bar">
        <span className="sunflower-contents__dots" aria-hidden="true"><i /><i /><i /></span>
        <div className="sunflower-contents__tabs" role="tablist" aria-label="专题各章"
          data-hint={hint || undefined}>
          <button type="button" role="tab" id={`sunflower-contents-tab-${WHOLE_TAB}`}
            aria-controls="sunflower-contents-panel"
            aria-selected={whole}
            className="sunflower-contents__tab" data-on={whole || undefined}
            style={{ '--i': 0 } as React.CSSProperties}
            onClick={() => open(0)}>
            <span className="sunflower-contents__fav" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12l-1 8H7z" /><path d="M9 21h6" />
              </svg>
            </span>
            <span className="sunflower-contents__tt">整篇</span>
          </button>
          {entries.map((entry, index) => {
            const on = openIndex === index + 1
            return <button key={entry.id} type="button" role="tab"
              id={`sunflower-contents-tab-${entry.id}`}
              aria-controls="sunflower-contents-panel"
              aria-selected={on}
              className="sunflower-contents__tab" data-on={on || undefined}
              style={{ '--i': index + 1 } as React.CSSProperties}
              onClick={() => open(index + 1)}>
              <span className="sunflower-contents__fav" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3h12l-1 8H7z" /><path d="M9 21h6" />
                </svg>
              </span>
              <span className="sunflower-contents__tt">{entry.label}</span>
            </button>
          })}
        </div>
        <span className="sunflower-contents__hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>选一章
        </span>
      </div>

      <div className="sunflower-contents__tool" aria-hidden="true">
        <span className="sunflower-contents__nav">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </span>
        <span className="sunflower-contents__url">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          <b>白音锡勒的太阳花马</b>
        </span>
        <button type="button" className="sunflower-contents__close" onClick={close}>关闭</button>
      </div>

      <div className="sunflower-contents__view" id="sunflower-contents-panel" role="tabpanel"
        aria-labelledby={whole
          ? `sunflower-contents-tab-${WHOLE_TAB}`
          : chapter ? `sunflower-contents-tab-${chapter.id}` : undefined} tabIndex={0} ref={panel}>
        {whole
          ? <article className="sunflower-contents__page" key="whole">
            <header className="sunflower-contents__chapter">
              <p className="sunflower-contents__kindline">专题导览 · 太阳花马</p>
              <h3 id="sunflower-contents-dialog-title">{contentsArticle.title}</h3>
              {contentsArticle.subtitle && <p className="sunflower-contents__period">{contentsArticle.subtitle}</p>}
            </header>
            <img className="sunflower-contents__photo" src={contentsArticle.cover.src} alt={contentsArticle.cover.alt}
              width={contentsArticle.cover.width} height={contentsArticle.cover.height}
              loading="lazy" decoding="async" />
            <div className="sunflower-contents__body">
              <p>{contentsArticle.intro}</p>
            </div>
            {contentsArticle.chapters.map(chapter => <section key={chapter.id} className="sunflower-contents__section"
              id={`window-${chapter.id}`} aria-labelledby={`window-heading-${chapter.id}`}>
              <header className="sunflower-contents__chapter">
                {chapter.period && <p className="sunflower-contents__period">{chapter.period}</p>}
                <h4 id={`window-heading-${chapter.id}`}>{chapter.title}</h4>
              </header>
              <img className="sunflower-contents__photo" src={chapter.photo} alt={chapter.alt}
                loading="lazy" decoding="async" />
              <div className="sunflower-contents__body">
                {chapter.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
              {chapter.entries && <dl className="sunflower-contents__records">
                {chapter.entries.map(entry => <div key={entry.term}>
                  <dt>{entry.term}</dt><dd>{entry.detail}</dd>
                </div>)}
              </dl>}
              {chapter.sources.length > 0 && <aside className="sunflower-contents__sources"
                aria-label={`${chapter.title}的资料出处`}>
                <span>资料出处</span>
                <ul>{chapter.sources.map(source =>
                  <li key={source.id}><a href={source.url}>{source.label}</a></li>)}</ul>
              </aside>}
            </section>)}
          </article>
          : chapter && <article className="sunflower-contents__page" key={chapter.id}>
            <header className="sunflower-contents__chapter">
              <p className="sunflower-contents__kindline">{chapter.kind}</p>
              {chapter.period && <p className="sunflower-contents__period">{chapter.period}</p>}
              <h3 id="sunflower-contents-dialog-title">{chapter.title}</h3>
            </header>
            <img className="sunflower-contents__photo" src={chapter.photo} alt={chapter.alt}
              loading="lazy" decoding="async" />
            <div className="sunflower-contents__body">
              {chapter.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            {chapter.entries && <dl className="sunflower-contents__records">
              {chapter.entries.map(entry => <div key={entry.term}>
                <dt>{entry.term}</dt><dd>{entry.detail}</dd>
              </div>)}
            </dl>}
            {chapter.sources.length > 0 && <aside className="sunflower-contents__sources"
              aria-label={`${chapter.title}的资料出处`}>
              <span>资料出处</span>
              <ul>{chapter.sources.map(source =>
                <li key={source.id}><a href={source.url}>{source.label}</a></li>)}</ul>
            </aside>}
          </article>}
      </div>
    </div>}
  </section>
}
