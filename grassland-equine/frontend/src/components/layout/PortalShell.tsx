import { Outlet, ScrollRestoration } from 'react-router-dom'

export function PortalShell() {
  return <>
    <Outlet />
    <ScrollRestoration getKey={location => location.key === 'default'
      ? location.pathname + location.search + location.hash
      : location.key} />
  </>
}
