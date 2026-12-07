import { useEffect, useRef, useState } from 'react'
import type { MarketRace } from '../../content/market'

export function HorseRaceDeck({ races, horseName }: { races: MarketRace[], horseName: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  function sync() {
    const node = trackRef.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    setCanPrev(node.scrollLeft > 8)
    setCanNext(node.scrollLeft < max - 8)
  }

  useEffect(() => {
    const node = trackRef.current
    if (!node) return
    sync()
    node.addEventListener('scroll', sync, { passive: true })
    const observer = new ResizeObserver(sync)
    observer.observe(node)
    return () => {
      node.removeEventListener('scroll', sync)
      observer.disconnect()
    }
  }, [races])

  function step(direction: -1 | 1) {
    const node = trackRef.current
    if (!node) return
    const card = node.querySelector<HTMLElement>('.market-race-card')
    const amount = (card?.offsetWidth ?? 280) + 16
    node.scrollBy({ left: direction * amount, behavior: prefersStill() ? 'auto' : 'smooth' })
  }

  return <div className="market-race-deck">
    <div className="market-race-deck__track" ref={trackRef} tabIndex={0} aria-label={`${horseName}的相关比赛`}>
      {races.map(race => <article key={`${race.date}-${race.meet}`} className="market-race-card">
        <div className="market-race-card__media">
          <img src={race.photo} alt="" loading="lazy" />
        </div>
        <div className="market-race-card__body">
          <h3>{race.meet}</h3>
          <p className="market-race-card__meta">
            <time dateTime={race.date}>{race.date}</time>
            <span>{race.distance}</span>
            <span>{race.place}</span>
          </p>
          <p className="market-race-card__note">{race.note}</p>
        </div>
      </article>)}
    </div>
    <div className="market-race-deck__nav" role="group" aria-label="比赛卡片翻阅">
      <button type="button" className="market-race-deck__flip" aria-label="上一场"
        disabled={!canPrev} onClick={() => step(-1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <button type="button" className="market-race-deck__flip" aria-label="下一场"
        disabled={!canNext} onClick={() => step(1)}>
        <span aria-hidden="true">›</span>
      </button>
    </div>
  </div>
}

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
