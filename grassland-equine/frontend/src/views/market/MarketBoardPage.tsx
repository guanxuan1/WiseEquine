import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { MarketBoard } from '../../features/portal/components/market-board/MarketBoard'
import { usePageMetadata } from '../../router/usePageMetadata'

export default function MarketBoardPage() {
  usePageMetadata('产业市场一览｜内蒙古马业', '查看马匹的近月价格走势与当前报价。')
  return <>
    <a className="skip" href="#market-listing-title">跳至报价列表</a>
    <PortalHeader overHero />
    <MarketBoard />
    <PortalFooter />
  </>
}
