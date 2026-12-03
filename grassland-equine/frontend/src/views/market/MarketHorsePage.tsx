import { useParams } from 'react-router-dom'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { MarketDetail, MarketMissing } from '../../features/portal/components/market-board/MarketDetail'
import { findMarketHorse } from '../../features/portal/content/market'
import { usePageMetadata } from '../../router/usePageMetadata'

export default function MarketHorsePage() {
  const { horseId = '' } = useParams()
  const horse = findMarketHorse(horseId)
  usePageMetadata(
    horse ? `${horse.name}的价格走势｜内蒙古马业` : '未找到马匹｜内蒙古马业',
    horse ? `${horse.name}的报价、近月走势和基础资料。` : '这个编号不在产业市场的名单里。',
  )
  return <>
    <a className="skip" href="#market-detail">跳至价格走势</a>
    <PortalHeader />
    {horse ? <MarketDetail horse={horse} /> : <MarketMissing />}
    <PortalFooter />
  </>
}
