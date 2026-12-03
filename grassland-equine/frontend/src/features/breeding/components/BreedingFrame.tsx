import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { glideScroll } from '../glide-scroll'
import { leftFromHome, rememberedHomeScroll, trackBreedingPath } from '../home-return'
import { PortalFooter } from '../../portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../portal/components/portal-header/PortalHeader'
import { usePageMetadata } from '../../../router/usePageMetadata'
import { breedingHallHref, genomeHallHref } from '../lineage-system'
import '../breeding.css'

const links: { href: string, label: string, end?: boolean, reload?: boolean }[] = [
  { href: '/breeding', label: '模块首页', end: true },
  { href: '/breeding/horses', label: '一马一档' },
  { href: '/breeding/pedigree', label: '血统谱系' },
  { href: genomeHallHref, label: '基因与生理', reload: true },
  { href: breedingHallHref, label: '繁育管理', reload: true },
  { href: '/breeding/analysis', label: '育种辅助分析' },
]

function HomeChapterLink() {
  const navigate = useNavigate()
  return <NavLink to="/breeding" end onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    const index = (window.history.state as { idx?: number } | null)?.idx
    if (leftFromHome() && typeof index === 'number' && index > 0) {
      event.preventDefault()
      navigate(-1)
      return
    }
    const top = rememberedHomeScroll()
    if (top == null) return
    event.preventDefault()
    navigate('/breeding', { state: { homeScroll: top } })
  }}>模块首页</NavLink>
}

function SectionIndex() {
  return <nav aria-label="数字育种栏目" className="breed-chapters">
    <ol>
      {links.map(link => <li key={link.href}>
        {link.href === '/breeding'
          ? <HomeChapterLink />
          : link.reload
            ? <a href={link.href}>{link.label}</a>
            : <NavLink to={link.href} end={link.end}>{link.label}</NavLink>}
      </li>)}
    </ol>
  </nav>
}

export function BreedingFrame({
  title,
  description,
  crumbs,
  hero,
  overHero = false,
  deck = false,
  canvas = false,
  night = false,
  sectionNav = true,
  children,
}: {
  title: string
  description: string
  crumbs: { label: string, to?: string }[]
  hero?: ReactNode
  overHero?: boolean
  deck?: boolean
  canvas?: boolean
  night?: boolean
  sectionNav?: boolean
  children: ReactNode
}) {
  usePageMetadata(`${title}｜数字育种`, description)
  const { pathname } = useLocation()
  useEffect(() => { trackBreedingPath(pathname) }, [pathname])
  useEffect(() => glideScroll(), [])

  const trail = <nav aria-label="面包屑" className="breed-crumb">
    <ol>
      {crumbs.map(crumb => <li key={crumb.label}>
        {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
      </li>)}
    </ol>
  </nav>
  const lead = <>
    {sectionNav && crumbs.length <= 2 ? null : trail}
    {sectionNav ? <SectionIndex /> : null}
  </>

  return <>
    <a className="skip" href="#breed-main">跳至数字育种内容</a>
    {canvas ? null : <PortalHeader overHero={overHero} />}
    <div className={`breed${overHero ? ' breed--film' : ''}${deck ? ' breed--deck' : ''}${canvas ? ' breed--canvas' : ''}${night ? ' breed--night' : ''}`}>
      {hero}
      {overHero ? <div className="breed-bridge">{sectionNav ? <div className="breed-bridge__inner">{lead}</div> : null}</div> : null}
      {!canvas && !overHero && !deck ? <div className="breed-mast"><div className="breed-mast__inner">{lead}</div></div> : null}
      <div className="breed-wrap">
        <main id="breed-main">{children}</main>
      </div>
    </div>
    <PortalFooter />
  </>
}
