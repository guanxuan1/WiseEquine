import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { HorseReel } from '../../features/breeding/components/HorseReel'
import { breedingHallHref, genomeHallHref, lineageSystemHref } from '../../features/breeding/lineage-system'
import { media } from '../../features/portal/content/home'
import { useBreeding } from '../../features/breeding/store'

const abilities: { title: string, text: string, to?: string, image: string, reload?: boolean }[] = [
  { title: '一马一档', text: '用统一编号归集身份、成长、健康、血统与繁育记录。', to: '/breeding/horses', image: '/media/field-study.webp' },
  { title: '血统谱系', text: '谱系对照先留在这里，不进入其他系统。', image: '/media/bloodline.webp' },
  { title: '基因与生理', text: '进入太阳花马基因星图，对照白音锡勒的耐力与印记。', to: genomeHallHref, image: '/media/pasture-measure.webp', reload: true },
  { title: '繁育管理', text: '进入太阳花马繁育厅，查看种公马吉祥如意与母马。', to: breedingHallHref, image: '/media/mare-foal.webp', reload: true },
  { title: '育种辅助分析', text: '对照双方已录入资料，列出已知、缺失和需要复核的事项。', to: '/breeding/analysis', image: '/media/stud-yard.webp' },
]

function RunningField() {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const node = video.current
    if (!node) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const start = () => {
      if (motion.matches) {
        node.pause()
        return
      }
      node.play().catch(() => undefined)
    }
    start()
    motion.addEventListener('change', start)
    return () => {
      motion.removeEventListener('change', start)
      node.pause()
    }
  }, [])
  return <>
    <img className="breed-hero__still" src={media.filmPoster} alt="示意图：一群马在草坡上奔跑，不对应档案里的某一匹马" />
    <video ref={video} className="breed-hero__film" src={media.filmLoop ?? undefined} poster={media.filmPoster} muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
  </>
}

function watchReveal(node: HTMLElement, mark: string) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined
  node.classList.add(mark)
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    node.classList.add('is-in')
    observer.disconnect()
  }, { threshold: 0.35 })
  observer.observe(node)
  return () => observer.disconnect()
}

function ScrollLine({ children, delay = 0 }: { children: ReactNode, delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => watchReveal(ref.current!, 'breed-line'), [])
  return <span ref={ref} className="breed-scroll" style={{ '--d': `${delay}ms` } as CSSProperties}><span className="breed-line__text">{children}</span></span>
}

function ScrollSoft({ children, delay = 0 }: { children: ReactNode, delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => watchReveal(ref.current!, 'breed-soft'), [])
  return <span ref={ref} className="breed-scroll" style={{ '--d': `${delay}ms` } as CSSProperties}>{children}</span>
}

export default function BreedingHomePage() {
  const horses = useBreeding(state => state.bases && state.horses)

  return <BreedingFrame
    title="数字育种"
    description="围绕统一马匹编号查看档案、血统、检测、成长与繁育的演示模块。"
    crumbs={[{ label: '数字育种' }]}
    hero={<section className="breed-hero">
      <RunningField />
      <div>
        <p className="breed-kicker">数字育种</p>
        <h1>从编号认出一匹马</h1>
        <p>档案、血统、体尺和繁育记在同一条演示记录上。能对上的写出来，缺的留在原处。</p>
        <div className="breed-hero__actions">
          <Link className="breed-button" to="/breeding/horses">查看马匹档案</Link>
          <a className="breed-button breed-button--ghost" href={lineageSystemHref}>探索血统谱系</a>
        </div>
      </div>
    </section>}>
    <div className="breed-hall breed-home-hall">
      <header>
        <div>
          <h2><ScrollLine>全部演示马</ScrollLine></h2>
          <p><ScrollSoft delay={90}>{horses.length} 匹都在这里。照片是示意图，不是这些编号的实拍。</ScrollSoft></p>
        </div>
        <Link to="/breeding/horses"><ScrollSoft delay={150}>查看全部档案</ScrollSoft></Link>
      </header>
      <HorseReel horses={horses} />
    </div>
    <section className="breed-index">
      <h2><ScrollLine>接着可以做的事</ScrollLine></h2>
      <ol>
        {abilities.map((item, index) => {
          const body = <>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3><ScrollLine>{item.title}</ScrollLine></h3>
            <p><ScrollSoft delay={80}>{item.text}</ScrollSoft></p>
            <img src={item.image} alt="" />
          </>
          if (!item.to) return <li key={item.title}><div className="breed-index__row">{body}</div></li>
          return <li key={item.title}>
            {item.reload ? <a className="breed-index__row" href={item.to}>{body}</a> : <Link className="breed-index__row" to={item.to}>{body}</Link>}
          </li>
        })}
      </ol>
    </section>
    <section className="breed-close">
      <h2><ScrollLine>让每一匹马的成长与传承都有迹可循</ScrollLine></h2>
      <div>
        <Link className="breed-button" to="/breeding/horses">进入数字档案</Link>
        <Link className="breed-button breed-button--ghost" to="/contact">了解平台合作</Link>
      </div>
    </section>
  </BreedingFrame>
}
