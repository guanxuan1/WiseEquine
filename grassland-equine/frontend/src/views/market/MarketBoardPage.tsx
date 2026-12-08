import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { MarketBoard } from '../../features/portal/components/market-board/MarketBoard'
import { usePortalPageScroll } from '../../features/portal/hooks/usePortalPageScroll'
import { usePageMetadata } from '../../router/usePageMetadata'

export default function MarketBoardPage() {
  usePageMetadata('产业市场一览｜内蒙古马业', '查看马匹的近月价格走势与当前报价。')
  // 页面滚动由共用层接管，读起来与专题导览的太阳花马页一致。
  usePortalPageScroll()
  return <>
    <a className="skip" href="#market-listing-title">跳至报价列表</a>
    <PortalHeader overHero />
    <MarketBoard />
    <PortalFooter />
  </>
}
