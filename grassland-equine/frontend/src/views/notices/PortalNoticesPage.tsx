import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { media } from '../../features/portal/content/home'
import { noticeGroups } from '../../features/portal/content/public-information'
import { usePageMetadata } from '../../router/usePageMetadata'
import './notices.css'

export default function PortalNoticesPage() {
  usePageMetadata('系统公告｜内蒙古马业', '内蒙古马业门户的内容更新与赛事日程。')

  return <>
    <a className="skip" href="#notice-list">跳至公告列表</a>
    <PortalHeader />
    <main className="portal-notices">
      <header className="portal-notices__cover">
        <img src={media.fieldRace} alt="" width="1200" height="800" fetchPriority="high" />
        <div className="portal-notices__heading">
          <h1>系统公告</h1>
          <p>门户更新与赛事日程</p>
        </div>
      </header>
      <div id="notice-list" tabIndex={-1}>
        {noticeGroups.map(group => <section className="portal-notices__journal" key={group.id} aria-labelledby={`notice-${group.id}`}>
          <div className="portal-notices__issue">
            <h2 id={`notice-${group.id}`}>{group.title}</h2>
            <p>{group.description}</p>
          </div>
          <ol className="portal-notices__items">
            {group.notices.map(notice => <li key={notice.title}>
              <time dateTime={notice.date}>
                {Number(notice.date.slice(5, 7))} 月 <strong>{notice.date.slice(8)}</strong> 日
              </time>
              <div>
                <p className="portal-notices__category">{notice.category}</p>
                <h3>{notice.title}</h3>
                <p className="portal-notices__body">{notice.body}</p>
                {notice.sources && <p className="portal-notices__sources">
                  {notice.sources.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}</a>)}
                </p>}
              </div>
            </li>)}
          </ol>
        </section>)}
      </div>
    </main>
    <PortalFooter />
  </>
}
