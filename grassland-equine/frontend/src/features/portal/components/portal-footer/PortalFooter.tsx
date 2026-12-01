import { NavLink } from 'react-router-dom'
import { Brand } from '../../../../components/brand/Brand'
import { filings } from '../../content/footer'
import { informationPages, internalSites } from '../../content/navigation'
import { usePortalTopics } from '../../hooks/usePortalTopics'
import './portal-footer.css'

export function PortalFooter() {
  const topics = usePortalTopics()
  return <footer className="portal-footer" id="portal-footer">
    <div className="portal-footer__main">
      <div className="portal-footer__about"><Brand/><p>从草场上的一匹马，读到它的家谱、步态与产业故事。</p></div>
      <nav aria-label="专题导览" className="portal-footer__group"><h2>专题导览</h2>
        <ul>{topics.map(topic => <li key={topic.slug}><NavLink end to={`/stories/${topic.slug}`}>{topic.title}</NavLink></li>)}</ul>
      </nav>
      <section className="portal-footer__group"><h2>产业服务</h2>
        <ul>{internalSites.map(site => <li key={site.label}>{site.href
          ? <a href={site.href} target="_blank" rel="noopener noreferrer">{site.label}<span className="sr-only">（在新标签页打开）</span></a>
          : <span className="portal-footer__reserved">{site.label}<small>待接入</small></span>}</li>)}</ul>
      </section>
    </div>
    <div className="portal-footer__base">
      <div className="portal-footer__filings">{filings.map(filing =>
        <span key={filing.label}>{filing.label}　{filing.number && filing.href
          ? <a href={filing.href}>{filing.number}</a> : filing.number ?? '待补充'}</span>)}</div>
      <nav aria-label="门户信息" className="portal-footer__info">
        {informationPages.map(page => <NavLink end key={page.href} to={page.href}>{page.label}</NavLink>)}
      </nav>
    </div>
  </footer>
}
