import { Outlet, ScrollRestoration } from 'react-router-dom'
import { BackToTop } from '../back-to-top/BackToTop'

export function PortalShell() {
  return <>
    <Outlet />
    <BackToTop />
    <ScrollRestoration getKey={location => location.key === 'default'
      ? location.pathname + location.search + location.hash
      : location.key} />
  </>
}
