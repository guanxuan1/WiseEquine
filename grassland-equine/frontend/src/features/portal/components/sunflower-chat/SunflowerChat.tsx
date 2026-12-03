import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { sunflowerAnswerExits, sunflowerAnswers } from '../../content/sunflower-answers'
import { sunflowerChatBackdrop } from './sunflower-chat.data'
import { useSunflowerChat } from './useSunflowerChat'
import './sunflower-chat.css'

export function SunflowerChat() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { lines, typing, activeIndex, pick, setVisible } = useSunflowerChat(sunflowerAnswers, reduced)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = stage.current
    if (!node) return
    if (reduced) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      setVisible(entries[0]?.isIntersecting ?? false)
    }, { threshold: 0.35 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced, setVisible])

  return <section className="sunflower-chat" aria-labelledby="sunflower-chat-title">
    <img className="sunflower-chat__backdrop" src={sunflowerChatBackdrop.src} alt=""
      loading="eager" decoding="async" style={{ objectPosition: sunflowerChatBackdrop.focus }} />
    <div className="sunflower-chat__veil" aria-hidden="true" />
    <div className="sunflower-chat__wrap">
      <header className="sunflower-chat__head">
        <p className="sunflower-chat__eyebrow">太阳花马问答</p>
        <h2 id="sunflower-chat-title">有问题，<span>问一问</span></h2>
        <p className="sunflower-chat__lead">点一条问题，右侧的回答会把专题里已经公开的记录讲一遍。</p>
      </header>

      <div className="sunflower-chat__stage" ref={stage}
        style={{ '--chat-rows': Math.ceil(sunflowerAnswers.length / 2) } as CSSProperties}>
        <div className="sunflower-chat__device">
          <div className="sunflower-chat__phone">
            <span className="sunflower-chat__island" aria-hidden="true" />
            <div className="sunflower-chat__status" aria-hidden="true">
              <b>9:41</b>
              <span className="sunflower-chat__icons">
                <svg viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                <svg viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0M4 7.3a6 6 0 0 1 8 0M6.6 10a2.4 2.4 0 0 1 2.8 0" /></svg>
                <svg viewBox="0 0 26 12" fill="none"><rect x=".7" y=".7" width="21.6" height="10.6" rx="3.2" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.2" /><rect x="2.4" y="2.4" width="16" height="7.2" rx="1.8" fill="currentColor" /><path d="M24 4v4" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </span>
            </div>
            <div className="sunflower-chat__bar">
              <span className="sunflower-chat__av" aria-hidden="true"><img src="/media/field-study.webp" alt="" width="240" height="240" loading="lazy" decoding="async" /></span>
              <span className="sunflower-chat__av" aria-hidden="true"><img src="/media/stud-yard.webp" alt="" width="240" height="240" loading="lazy" decoding="async" /></span>
              <span className="sunflower-chat__who">
                <b>太阳花马档案</b>
                <small><i aria-hidden="true" />在线</small>
              </span>
            </div>

            <div className="sunflower-chat__body" role="log" aria-live="polite" aria-label="问答记录">
              {lines.map(line => <p key={line.id}
                className={`sunflower-chat__msg sunflower-chat__msg--${line.side}`}>{line.text}</p>)}
              {typing && <div className="sunflower-chat__typing" role="status" aria-label="正在输入">
                <span /><span /><span />
              </div>}
              {lines.some(line => line.side === 'in') && <div className="sunflower-chat__ctas">
                <p>想接着往下聊？</p>
                {sunflowerAnswerExits.map((exit, index) => <Link key={exit.href}
                  className={index === 0 ? 'is-primary' : 'is-secondary'} to={exit.href}>{exit.label}</Link>)}
              </div>}
            </div>

            <div className="sunflower-chat__input">
              <span>向太阳花马档案提问</span>
              <span className="sunflower-chat__send" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>
              </span>
            </div>
            <span className="sunflower-chat__home" aria-hidden="true" />
          </div>
        </div>

        <ol className="sunflower-chat__boxes" aria-label="太阳花马常见问题">
          {sunflowerAnswers.map((item, index) => <li key={item.question}>
            <button type="button" className="sunflower-chat__box" data-on={index === activeIndex || undefined}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => pick(index)}>
              <span className="sunflower-chat__n">{String(index + 1).padStart(2, '0')}</span>
              <b className="sunflower-chat__q">{item.question}</b>
              <span className="sunflower-chat__go" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
                </svg>
              </span>
            </button>
          </li>)}
        </ol>
      </div>
    </div>
  </section>
}
