import { Brand } from '../../../../components/brand/Brand'
import './portal-header.css'

export function PortalHeader({ overHero = false }: { overHero?: boolean }) {
  return <header className={`portal-header${overHero ? ' portal-header--hero' : ''}`}>
    <div className="portal-header__bar"><Brand /></div>
  </header>
}
