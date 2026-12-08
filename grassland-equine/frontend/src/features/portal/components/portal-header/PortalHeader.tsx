import * as Collapsible from '@radix-ui/react-collapsible'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Brand } from '../../../../components/brand/Brand'
import { guideModuleCurrent, guideModules, informationPages } from '../../content/navigation'
import { useHeaderNavigation } from './useHeaderNavigation'
import './portal-header.css'

interface EntryProps {
  label: string
  href: string | null
  external: boolean
  current?: boolean
  onSelect: () => void
}

function NavigationEntry({ label, href, external, current = false, onSelect }: EntryProps) {
  if (!href) return <span className="portal-nav__entry portal-nav__entry--pending">{label}</span>
  if (external) return <a className="portal-nav__entry" href={href}
    target="_blank" rel="noopener noreferrer" onClick={onSelect}>
    {label}<span className="portal-nav__new-tab">（在新标签页打开）</span>
    <span className="portal-nav__arrow" aria-hidden="true">↗</span>
  </a>
  return <Link className="portal-nav__entry" to={href} aria-current={current ? 'page' : undefined} onClick={onSelect}>
    <span>{label}</span><span className="portal-nav__arrow" aria-hidden="true">→</span>
  </Link>
}

export function PortalHeader({ overHero = false, nav = true }: { overHero?: boolean, nav?: boolean }) {
  const { pathname, hash, key } = useLocation()
  const menu = useHeaderNavigation(key)
  const groups = [
    { id: 'topics' as const, label: '专题导览', items: guideModules.map(item => ({ label: item.label, href: item.href, current: guideModuleCurrent(pathname, hash, item.href) })) },
  ]

  return <header className={`portal-header${overHero ? ' portal-header--hero' : ''}`}
    onPointerOver={menu.stay} onPointerLeave={menu.leave}>
    <div className="portal-header__bar">
      <Brand />
      {nav ? <nav aria-label="门户主导航" className="portal-nav" ref={menu.nav} onKeyDown={menu.onKeyDown}>
        <ul className="portal-nav__groups">
          {groups.map(group => <Collapsible.Root asChild key={group.id}
            open={menu.open === group.id} onOpenChange={expanded => menu.toggle(group.id, expanded)}>
            <li className="portal-nav__group"
              onBlur={event => {
                if (menu.open === group.id && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) menu.close()
              }}>
              <Collapsible.Trigger className="portal-nav__trigger" data-current={group.id === 'topics' && (pathname.startsWith('/stories/') || pathname.startsWith('/breeding') || pathname.startsWith('/smart-racing') || pathname.startsWith('/market')) || undefined}
                onPointerOver={event => menu.preview(group.id, event)}
                onPointerLeave={menu.cancelSwitch}>
                {group.label}<span className="portal-nav__chevron" aria-hidden="true" />
              </Collapsible.Trigger>
              <Collapsible.Content className="portal-nav__panel" data-nav-panel="">
                <ul className="portal-nav__entries">
                  {group.items.map(item => <li key={item.label}>
                    <NavigationEntry label={item.label} href={item.href} external={false} current={item.current} onSelect={menu.close} />
                  </li>)}
                </ul>
              </Collapsible.Content>
            </li>
          </Collapsible.Root>)}
          <li className="portal-nav__group">
            <Link className="portal-nav__link" to="/contact" onFocus={menu.close}
              onPointerEnter={event => { if (event.pointerType === 'mouse') menu.close() }}>
              产业服务
            </Link>
          </li>
          {informationPages.map(page => <li className="portal-nav__group" key={page.href}>
            <NavLink end className="portal-nav__link" to={page.href} onFocus={menu.close}
              onPointerEnter={event => { if (event.pointerType === 'mouse') menu.close() }}>
              {page.label}
            </NavLink>
          </li>)}
        </ul>
      </nav> : null}
    </div>
  </header>
}
