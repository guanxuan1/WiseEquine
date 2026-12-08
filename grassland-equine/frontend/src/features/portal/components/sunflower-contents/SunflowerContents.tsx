import { useEffect, useRef } from 'react'
import { contentsArticle, contentsChapters } from './sunflower-contents.data'
import { SunflowerChapterBody } from './SunflowerChapterBody'
import { SunflowerHero } from '../sunflower-hero/SunflowerHero'
import { useSunflowerContents } from './useSunflowerContents'
import './sunflower-contents.css'

export function SunflowerContents() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const rail = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const { playIndex, playItem, hoverIndex, readIndex, openIndex, activeIndex, seen, railHover, windowHover,
    hover, enterWindow, leaveWindow, open, close, hoverRail, hoverWindow } =
    useSunflowerContents(contentsChapters.length, reduced, rail)
  const entries = contentsChapters
  // openIndex 为 null 表示窗口未固定；0 是“整篇”，1 号起才是九章。
  const whole = openIndex === 0
  // 固定打开的一章优先，否则显示轨道上此刻停在阅读位置的那一章。
  const pinned = openIndex === null || openIndex === 0 ? null : entries[openIndex - 1]
  // 指针指着哪张卡片，窗口里就显示哪一章。
  // 没有点开固定时，窗口跟着指针走；指针挪进窗口读时，
  // 窗口里继续显示读者最后指着的那一章，不换页。
  // 指针只是扫过卡片墙而没落在某一张上，就退回轨道上正在播放的那一章。
  const showing = pinned
    ?? (hoverIndex !== null ? entries[hoverIndex] : entries[readIndex ?? playIndex])
  // 下方的窗口在指着卡片墙或指着窗口本身时浮出来，不常驻。
  // 读者把指针挪进窗口读，窗口不收；指针彻底离开这一片才收。
  const expanded = openIndex !== null || (seen && (railHover || windowHover))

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
    aria-labelledby="story-title">
    {/* 背景照片层：与巨型字同属一组，随当前章切换。 */}
    <div className="sunflower-contents__media" aria-hidden="true">
      {entries.map((entry, position) => <div key={entry.id}
        className="sunflower-contents__bg" data-on={position === activeIndex || undefined}>
        <img src={entry.photo} alt="" loading={position === 0 ? 'eager' : 'lazy'} decoding="async"
          style={{ objectPosition: entry.focus }} />
      </div>)}
    </div>
    <div className="sunflower-contents__veil" aria-hidden="true" />

    <div className="sunflower-contents__stage">
      <SunflowerHero chapters={entries} activeIndex={activeIndex} />

      {/* 目录轨道：章节排成一条循环流动的带子，自动往前滚，没有滚动条。
          内部放三段章节（左侧一份副本、九章、右侧一份副本），停位一律落在
          画面正中，两侧才有内容可看；走到副本的起点就拨回起点，画面上仍是
          同一张卡片，读起来一圈接一圈。副本只作视觉，不进无障碍树。
          指着这一片时，下方的浏览器窗口才从上往下展开。 */}
      <div className="sunflower-contents__rail" ref={rail}
        onMouseEnter={() => hoverRail(true)}
        onMouseLeave={() => hoverRail(false)}>
        <ul className="sunflower-contents__track">
          {[-1, 0, 1].map(copy => entries.map((entry, index) => {
            // 轨道里同一章有三个位置，序号是「哪一段的第几张」。
            const position = (copy + 1) * entries.length + index
            return (
            <li key={`${copy}-${entry.id}`} className="sunflower-contents__item"
              data-low={index % 2 === 1 || undefined}
              aria-hidden={copy !== 0 || undefined}>
              <a className="sunflower-contents__card" href={`#${entry.id}`}
                data-play={position === playItem || undefined}
                data-hover={copy === 0 && index === hoverIndex || undefined}
                tabIndex={copy !== 0 ? -1 : undefined}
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
            )
          }))}
        </ul>
      </div>
    </div>

    {/* 浏览器窗口：指着哪张卡片，窗口里就显示哪一章。
        窗口不常驻，指针离开卡片墙与窗口这一片即收回；
        读者把指针挪进窗口读时窗口不收，指针彻底离开窗口才收。
        收起时窗口压成一条边，指针划过那一线不应把窗口叫出来，
        所以只有窗口开着的时候才听指针进入这一片。 */}
    <div className="sunflower-contents__browser" data-open={expanded || undefined}
      role="dialog" aria-modal="false"
      aria-labelledby="sunflower-contents-dialog-title" ref={dialog} tabIndex={-1}
      onMouseEnter={expanded ? () => { hoverWindow(true); enterWindow() } : undefined}
      onMouseLeave={expanded ? () => { hoverWindow(false); leaveWindow() } : undefined}>
      <div className="sunflower-contents__bodyframe">
      {/* 工具条与地址栏已撤下，改由窗口右上角的锁形图标回到「整篇」，
          图标之外不再显示任何文字。 */}
      <button type="button" className="sunflower-contents__whole" onClick={() => open(0)}
        aria-pressed={whole} aria-label="回到整篇">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      </button>

      <div className="sunflower-contents__view" id="sunflower-contents-panel"
        role="region" aria-label="太阳花马专题正文" tabIndex={0} ref={panel}>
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
              {chapter.entries && <div className="sunflower-contents__records-block">
                <p className="sunflower-contents__records-label">关键事实</p>
                <dl className="sunflower-contents__records">
                  {chapter.entries.map(entry => <div key={entry.term}>
                    <dt>{entry.term}</dt><dd>{entry.detail}</dd>
                  </div>)}
                </dl>
              </div>}
              {chapter.sources.length > 0 && <aside className="sunflower-contents__sources"
                aria-label={`${chapter.title}的资料出处`}>
                <span className="sunflower-contents__sources-label">资料出处</span>
                <ol>{chapter.sources.map(source =>
                  <li key={source.id}><a href={source.url}>{source.label}</a></li>)}</ol>
              </aside>}
            </section>)}
          </article>
          : showing && <article className="sunflower-contents__page" key={showing.id}>
            <SunflowerChapterBody chapter={showing} />
          </article>}
      </div>
      </div>
    </div>
  </section>
}
