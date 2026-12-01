import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'

export default function PortalHomePage() {
  return <>
    <PortalHeader />
    <main style={{ margin: "var(--margin)", minHeight: "40vh" }}>
      <h1>内蒙古马业</h1>
      <p>认识草原马匹，查阅种源、牧养和赛事资料。</p>
    </main>
    <PortalFooter />
  </>
}
