import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { PortalFooter } from '../../portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../portal/components/portal-header/PortalHeader'
import { usePageMetadata } from '../../../router/usePageMetadata'
import { useBreeding } from '../store'
import '../breeding.css'

const links = [
  { to: '/breeding', label: '模块首页', end: true },
  { to: '/breeding/horses', label: '一马一档', end: false },
  { to: '/breeding/pedigree', label: '血统谱系', end: false },
  { to: '/breeding/health-genetics', label: '基因与生理', end: false },
  { to: '/breeding/management', label: '繁育管理', end: false },
  { to: '/breeding/analysis', label: '育种辅助分析', end: false },
  { to: '/breeding/gait', label: '跑姿分析', end: false },
]

export function BreedingFrame({
  title,
  description,
  crumbs,
  hero,
  children,
}: {
  title: string
  description: string
  crumbs: { label: string, to?: string }[]
  hero?: ReactNode
  children: ReactNode
}) {
  usePageMetadata(`${title}｜数字育种`, description)
  const reset = useBreeding(state => state.reset)
  const [note, setNote] = useState('')

  return <>
    <a className="skip" href="#breed-main">跳至数字育种内容</a>
    <PortalHeader />
    <div className="breed">
      {hero}
      <div className="breed-wrap">
        <div className="breed-demo" role="note">
          <p>演示数据。档案、检测、繁育和谱系都是固定样例，不是太阳花马的真实检测结果、种群规模或育种结论。</p>
          <button type="button" className="breed-button breed-button--ghost" onClick={() => { reset(); setNote('已恢复初始演示数据。') }}>重置演示数据</button>
          {note ? <p role="status">{note}</p> : null}
        </div>
        <nav aria-label="面包屑" className="breed-crumb">
          <ol>
            {crumbs.map(crumb => <li key={crumb.label}>
              {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
            </li>)}
          </ol>
        </nav>
        <nav aria-label="数字育种栏目" className="breed-subnav">
          {links.map(link => <NavLink key={link.to} to={link.to} end={link.end}>{link.label}</NavLink>)}
        </nav>
        <main id="breed-main">{children}</main>
      </div>
    </div>
    <PortalFooter />
  </>
}
