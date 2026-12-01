import { Brand } from '../../../../components/brand/Brand'
import { filings } from '../../content/footer'
import './portal-footer.css'

export function PortalFooter() {
  return <footer className="portal-footer" id="portal-footer">
    <div className="portal-footer__main">
      <div className="portal-footer__about"><Brand/><p>从草场上的一匹马，读到它的家谱、步态与产业故事。</p></div>
    </div>
    <div className="portal-footer__base">
      <div className="portal-footer__filings">{filings.map(filing =>
        <span key={filing.label}>{filing.label}　{filing.number && filing.href
          ? <a href={filing.href}>{filing.number}</a> : filing.number ?? '待补充'}</span>)}</div>
    </div>
  </footer>
}
