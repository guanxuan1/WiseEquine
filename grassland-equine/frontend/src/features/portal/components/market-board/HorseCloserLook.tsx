import { useEffect, useRef, useState } from 'react'
import type { MarketFacet, MarketHorse } from '../../content/market'

type FacetName = MarketFacet['name']

interface FacetScene {
  src: string
  position: string
  caption: string
}

function facetScene(name: FacetName, horse: MarketHorse): FacetScene {
  switch (name) {
    case '血统':
      return { src: '/media/bloodline.webp', position: 'center 42%', caption: '亲缘谱系示意，不对应某一匹演示马的实拍' }
    case '类型':
      return { src: '/media/field-study.webp', position: 'center 40%', caption: '用途与类型观察示意' }
    case '体尺':
      return { src: '/media/pasture-measure.webp', position: 'center 45%', caption: '体尺测定示意' }
    case '外貌':
      return { src: horse.photo, position: 'center 28%', caption: horse.sceneAlt }
    case '步法':
      return { src: '/media/pacing-study-1887.webp', position: 'center 50%', caption: '步法与落蹄示意' }
    case '性能':
      return { src: '/media/racing.webp', position: 'center 42%', caption: '出场与性能示意' }
    case '健康':
      return { src: '/media/daily-care.webp', position: 'center 40%', caption: '照料与健康观察示意' }
    case '性情':
      return { src: '/media/grazing.webp', position: 'center 48%', caption: '性情与环境反应示意' }
    case '繁殖':
      return { src: '/media/mare-foal.webp', position: 'center 40%', caption: '繁育相关示意' }
  }
}

export function HorseCloserLook({ facets, horse }: { facets: MarketFacet[], horse: MarketHorse }) {
  const [active, setActive] = useState<FacetName>(facets[0]?.name ?? '血统')
  const [frame, setFrame] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)
  const index = Math.max(0, facets.findIndex(item => item.name === active))

  useEffect(() => {
    setActive(facets[0]?.name ?? '血统')
    setFrame(0)
  }, [horse.id])

  useEffect(() => {
    const root = menuRef.current
    if (!root) return
    const node = root.querySelector<HTMLElement>('[data-open]')
    node?.scrollIntoView({ block: 'nearest', behavior: prefersStill() ? 'auto' : 'smooth' })
  }, [active])

  function choose(name: FacetName) {
    if (name === active) return
    setActive(name)
    setFrame(value => value + 1)
  }

  function step(delta: number) {
    const next = facets[index + delta]
    if (!next) return
    choose(next.name)
  }

  const current = facets[index] ?? facets[0]
  const scene = current ? facetScene(current.name, horse) : null

  return <div className="market-closer">
    <div className="market-closer__rail" role="group" aria-label="维度翻阅">
      <button type="button" className="market-closer__flip" aria-label="上一项"
        disabled={index <= 0} onClick={() => step(-1)}>
        <span aria-hidden="true">⌃</span>
      </button>
      <button type="button" className="market-closer__flip" aria-label="下一项"
        disabled={index >= facets.length - 1} onClick={() => step(1)}>
        <span aria-hidden="true">⌄</span>
      </button>
    </div>

    <div className="market-closer__menu" role="list" ref={menuRef} tabIndex={-1}>
      {facets.map(facet => {
        const open = facet.name === active
        return <div key={facet.name} className="market-closer__item" data-open={open || undefined} role="listitem">
          <button type="button" className="market-closer__trigger" aria-expanded={open}
            aria-controls={`market-closer-panel-${facet.name}`}
            id={`market-closer-trigger-${facet.name}`}
            onClick={() => choose(facet.name)}>
            <span className="market-closer__mark" aria-hidden="true">{open ? '·' : '+'}</span>
            <span className="market-closer__label">{facet.name}</span>
          </button>
          {open ? <div className="market-closer__panel" id={`market-closer-panel-${facet.name}`}
            role="region" aria-labelledby={`market-closer-trigger-${facet.name}`}>
            <p>{facet.text}</p>
          </div> : null}
        </div>
      })}
    </div>

    <figure className="market-closer__stage" aria-live="polite">
      {scene ? <>
        <div key={`${horse.id}-${active}-${frame}`} className="market-closer__frame">
          <img src={scene.src} alt="" style={{ objectPosition: scene.position }} />
        </div>
        <figcaption>{current?.name} · {scene.caption}</figcaption>
      </> : null}
    </figure>
  </div>
}

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
