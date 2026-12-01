import { useId, type CSSProperties } from 'react'
import * as RadioGroup from '@radix-ui/react-radio-group'
import { media } from '../../content/home'
import { connectors, generations, generationLabels, horseAt, relation } from './pedigree-layout'
import { usePedigreeExplorer } from './usePedigreeExplorer'
import './pedigree-explorer.css'

function Engraving({ src }: { src: string }) {
  return <span className="pedigree-explorer__engraving" aria-hidden="true">
    <img src={src} alt="" loading="lazy" decoding="async" />
  </span>
}

export function PedigreeExplorer() {
  const id = useId()
  const {
    trackRef, depth, selected, horse, child, selectedDepth,
    highlightsBranch, selectGeneration, pick, navigate, registerNode, traceParents,
  } = usePedigreeExplorer()

  function node(position: number) {
    const entry = horseAt(position)
    return <button key={position} type="button" className="pedigree-explorer__node" data-position={position}
      data-branch={highlightsBranch(position)} data-illustrated={Boolean(entry.engraving)} aria-pressed={selected === position}
      aria-controls={id + '-record'} onClick={() => pick(position)} onKeyDown={event => navigate(event, position)}
      ref={element => registerNode(position, element)}>
      {entry.engraving && <Engraving src={entry.engraving} />}
      <span className="pedigree-explorer__node-label">
        <small>{position === 1 ? '本马' : relation(position)} · <time>{entry.born}</time></small>
        <strong lang="en">{entry.name}</strong>
      </span>
    </button>
  }

  return <section id="pedigree" ref={trackRef} className="pedigree-explorer" data-depth={depth} aria-labelledby={id + '-title'}>
    <div className="pedigree-explorer__pin">
      <img className="pedigree-explorer__landscape" src={media.winterHerd} width="1600" height="900"
        loading="lazy" decoding="async" alt="" />
      <header className="pedigree-explorer__heading">
        <div className="pedigree-explorer__folio"><span>纯血马种马档案</span><span>登记号 AUS01034456</span></div>
        <div className="pedigree-explorer__mast">
          <h2 id={id + '-title'}>蒙古可汗的家谱</h2>
          <p>2011 年生于澳大利亚塔斯马尼亚。<br />2013 年由内蒙古莱德马业在新西兰购入。</p>
        </div>
      </header>

      <div className="pedigree-explorer__bar">
        <RadioGroup.Root className="pedigree-explorer__steps" orientation="horizontal"
          aria-label="查看哪一代祖先" value={String(depth)} onValueChange={selectGeneration}>
          {generationLabels.slice(1).map((label, index) =>
            <RadioGroup.Item key={label} value={String(index + 1)}
              onFocus={event => {
                // Roving focus can move after a quick arrow key has already been released.
                if (event.currentTarget.matches(':focus-visible')) selectGeneration(String(index + 1))
              }}>{label}</RadioGroup.Item>)}
        </RadioGroup.Root>
        <span className="pedigree-explorer__citation">马匹肖像插绘<span> · 谱系据新西兰纯血马登记册</span></span>
      </div>

      <div className="pedigree-explorer__chart" style={{ '--columns': depth + 1 } as CSSProperties}>
        <svg className="pedigree-explorer__lines" viewBox={'0 0 ' + (depth + 1) * 100 + ' 100'} preserveAspectRatio="none" aria-hidden="true">
          {connectors.slice(0, depth).map(layer => layer.map(line =>
            <path key={line.name} data-highlight={highlightsBranch(line.position)}
              style={{ '--ink-rise': line.rise } as CSSProperties}
              d={line.path} fill="none" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {generations.slice(0, depth + 1).map(({ layer, pairCount, pairs }) => <div key={layer} className="pedigree-explorer__generation"
          data-current={layer === depth} style={{ '--pairs': pairCount } as CSSProperties}>
          {layer === 0 ? node(1) : pairs.map(({ younger, descendant, sire, dam }) => <div key={younger.name} className="pedigree-explorer__pair">
            <button className="pedigree-explorer__descendant" data-descendant={descendant} type="button" onClick={() => pick(descendant)}
              aria-pressed={selected === descendant} aria-controls={id + '-record'} onKeyDown={event => navigate(event, descendant)}>
              {younger.engraving && <Engraving src={younger.engraving} />}
              <span className="pedigree-explorer__pair-label">{descendant === 1 ? '蒙古可汗' : younger.name}<small>的双亲</small></span>
              <svg className="pedigree-explorer__fork" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M50 0 V4 H24 V12" data-highlight={highlightsBranch(sire)} vectorEffect="non-scaling-stroke" />
                <path d="M50 0 V4 H76 V12" data-highlight={highlightsBranch(dam)} vectorEffect="non-scaling-stroke" />
              </svg>
            </button>
            {node(sire)}{node(dam)}
          </div>)}
        </div>)}
      </div>

      <aside className="pedigree-explorer__record" id={id + '-record'} aria-label="当前个体记录">
        <div role="status" aria-atomic="true">
          <strong lang="en">{horse.name}</strong>
          <p>{child ? <><time>{horse.born}</time> 年生，是 <span lang="en">{child.name}</span> 的{relation(selected)}。</> :
            <>2015 年新西兰德比冠军。</>}</p>
        </div>
        {selectedDepth < 3 && <button type="button" onClick={traceParents}>追溯双亲 <span aria-hidden="true">→</span></button>}
      </aside>
    </div>
  </section>
}
