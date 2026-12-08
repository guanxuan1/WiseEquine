import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { media } from '../../features/portal/content/home'
import { publicContact } from '../../features/portal/content/public-information'
import { usePageMetadata } from '../../router/usePageMetadata'
import './contact.css'

export default function PortalContactPage() {
  usePageMetadata('联系我们｜内蒙古马业', '了解内蒙古马业门户，查阅内容合作与资料更正的联络方式。')
  const { email, phone, ranch } = publicContact

  return <>
    <a className="skip" href="#contact-channels">跳至联系方式</a>
    <PortalHeader />
    <main className="portal-contact">
      <div className="portal-contact__spread">
        <div className="portal-contact__intro">
          <h1>联系我们</h1>
          <p>我们记录内蒙古的马和养马的人。在这里可以读到种马的家谱、牧户的四季和冠军马的故事，也能查到每篇专题的资料出处。</p>
        </div>
        <img className="portal-contact__photo" src={media.pastureHandover}
          alt="牧场围栏边，两位牧人当着马的面交接纸质档案" width="900" height="1600" fetchPriority="high" />
        <section className="portal-contact__channels" id="contact-channels" tabIndex={-1} aria-labelledby="channel-heading">
          <h2 id="channel-heading">联系方式</h2>
          <dl>
            <div><dt>公开邮箱</dt><dd>{email ? <a href={`mailto:${email}`}>{email}</a> : '待公布'}</dd></div>
            <div><dt>联系电话</dt><dd>{phone ? <a href={`tel:${phone}`}>{phone}</a> : '待公布'}</dd></div>
            <div><dt>联系马场</dt><dd>{ranch ?? '待公布'}</dd></div>
          </dl>
        </section>
      </div>
      <div className="portal-contact__subjects">
        <section>
          <h2>内容与影像合作</h2>
          <p>欢迎牧场、赛事组织者与影像作者提供拍摄线索。来信可附拍摄地点、时间、作者和可公开范围。</p>
        </section>
        <section>
          <h2>资料核对与更正</h2>
          <p>发现马名、谱系或赛果需要核对，欢迎注明专题名称、对应段落，并附上原始记录或公开出处。</p>
        </section>
      </div>
    </main>
    <PortalFooter />
  </>
}
