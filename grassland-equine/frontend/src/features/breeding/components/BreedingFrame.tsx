import { useEffect, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { glideScroll } from '../glide-scroll'
import { PortalFooter } from '../../portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../portal/components/portal-header/PortalHeader'
import { usePageMetadata } from '../../../router/usePageMetadata'
import { breedingHallHref, genomeHallHref, lineageSystemHref } from '../lineage-system'
import '../breeding.css'

const links: { href: string, label: string, end?: boolean, reload?: boolean }[] = [
  { href: '/breeding', label: '模块首页', end: true },
  { href: '/breeding/horses', label: '一马一档' },
  { href: lineageSystemHref, label: '血统谱系', reload: true },
  { href: genomeHallHref, label: '基因与生理', reload: true },
  { href: breedingHallHref, label: '繁育管理', reload: true },
  { href: '/breeding/analysis', label: '育种辅助分析' },
]

export function BreedingFrame({
  title,
  description,
  crumbs,
  hero,
  sectionNav = true,
  children,
}: {
  title: string
  description: string
  crumbs: { label: string, to?: string }[]
  hero?: ReactNode
  sectionNav?: boolean
  children: ReactNode
}) {
  usePageMetadata(`${title}｜数字育种`, description)
  useEffect(() => glideScroll(), [])

  return <>
    <a className="skip" href="#breed-main">跳至数字育种内容</a>
    <PortalHeader />
    <div className="breed">
      {hero}
      <div className="breed-wrap">
        <nav aria-label="面包屑" className="breed-crumb">
          <ol>
            {crumbs.map(crumb => <li key={crumb.label}>
              {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
            </li>)}
          </ol>
        </nav>
        {sectionNav ? <nav aria-label="数字育种栏目" className="breed-subnav">
          {links.map(link => link.reload
            ? <a key={link.href} href={link.href}>{link.label}</a>
            : <NavLink key={link.href} to={link.href} end={link.end}>{link.label}</NavLink>)}
        </nav> : null}
        <main id="breed-main">{children}</main>
      </div>
    </div>
    <PortalFooter />
  </>
}
