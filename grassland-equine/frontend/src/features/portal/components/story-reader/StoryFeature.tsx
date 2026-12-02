import { Link } from 'react-router-dom'
import { usePageMetadata } from '../../../../router/usePageMetadata'
import { PortalHeader } from '../portal-header/PortalHeader'
import { PortalFooter } from '../portal-footer/PortalFooter'
import { SunflowerChat } from '../sunflower-chat/SunflowerChat'
import { SunflowerContents } from '../sunflower-contents/SunflowerContents'
import { SunflowerArchiveGrid } from '../sunflower-archive-grid/SunflowerArchiveGrid'
import { SunflowerFieldNote } from '../sunflower-field-note/SunflowerFieldNote'
import { SunflowerGallery } from '../sunflower-gallery/SunflowerGallery'
import { SunflowerHero } from '../sunflower-hero/SunflowerHero'
import type { PortalStory } from '../../content/stories'
import type { Photograph } from '../../content/story-illustrations'
import { StoryContents } from './StoryContents'
import { getStoryPresentation } from './story-presentation'

function Photo({ image, cover = false }: { image: Photograph; cover?: boolean }) {
  return <figure className={cover ? 'story-cover__photo' : 'story-reader__plate'}>
    <img src={image.src} alt={image.alt} width={image.width} height={image.height}
      loading={cover ? 'eager' : 'lazy'} fetchPriority={cover ? 'high' : 'auto'} decoding="async" />
    <figcaption>{image.caption}<span>{image.credit ?? 'AI 场景示意'}</span></figcaption>
  </figure>
}

export function StoryFeature({ story, next }: { story: PortalStory; next: PortalStory }) {
  const { direction, titleBreak, sections } = getStoryPresentation(story)
  usePageMetadata(`${story.title}｜内蒙古马业`, story.excerpt)

  return <div className={`story-feature story-feature--${story.id}`}>
    {/* 太阳花马的正文在篇内目录的浏览器窗口里，跳转指向窗口所在的一段。 */}
    <a className="story-feature__skip"
      href={story.id === 'sunflower' ? '#sunflower-contents' : '#story-reading'}>跳至专题正文</a>
    <PortalHeader />
    <main>
      <article aria-labelledby={story.id === 'sunflower' ? undefined : 'story-title'}>
        {story.id === 'sunflower'
          ? <>
              <SunflowerFieldNote />
              <SunflowerHero />
              <SunflowerGallery />
              <SunflowerArchiveGrid />
            </>
          : <header className="story-cover">
              <div className="story-cover__type">
                <Link className="story-cover__return" to={`/#${direction.homeId}`}>
                  <span aria-hidden="true">←</span> 首页 · {direction.homeLabel}
                </Link>
                <h1 id="story-title">{titleBreak > 0
                  ? <>{story.title.slice(0, titleBreak)}<span>{story.title.slice(titleBreak)}</span></>
                  : story.title}</h1>
                <p className="story-cover__english" lang="en">{story.english}</p>
                <p className="story-cover__subtitle">{story.subtitle}</p>
              </div>
              <Photo image={direction.cover} cover />
            </header>}
        {story.id === 'sunflower' && <SunflowerChat />}
        {story.id === 'sunflower' && <SunflowerContents />}
        {/* 太阳花马的正文已整篇放进篇内目录的浏览器窗口，页面下方不再重复一遍，
            也就没有空的正文容器可留。 */}
        {story.id !== 'sunflower' && <div className="story-reader" id="story-reading" tabIndex={-1}>
          <StoryContents story={story} />
          <div className="story-reader__text">
            <p className="story-reader__intro">{story.intro}</p>
            {sections.map(section => (
              <section key={section.id} id={section.id} tabIndex={-1} className="story-reader__section" aria-labelledby={`heading-${section.id}`}>
                {section.period && <p className="story-reader__period">{section.period}</p>}
                <h2 id={`heading-${section.id}`}>{section.title}</h2>
                {section.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.entries && <dl className="story-reader__records">
                  {section.entries.map(entry => <div key={entry.term}>
                    <dt>{entry.term}</dt><dd>{entry.detail}</dd>
                  </div>)}
                </dl>}
                <aside className="story-reader__sources" aria-label={`${section.title}的资料出处`}>
                  <span>资料出处</span>
                  <ul>{section.sources.map(source =>
                    <li key={source.id}><a href={source.url}>{source.label}</a></li>)}</ul>
                </aside>
                {direction.plates[section.id] && <Photo image={direction.plates[section.id]} />}
              </section>
            ))}
          </div>
        </div>}
      </article>
      <nav className="story-feature__next" aria-label="继续阅读">
        <Link to={`/stories/${next.id}`}>
          <span>下一篇专题</span>
          <strong>{next.title}</strong>
          <svg width="40" height="30" viewBox="0 0 40 30" fill="none" aria-hidden="true">
            <path d="M1 15h35M24 3l12 12-12 12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
      </nav>
    </main>
    <PortalFooter />
  </div>
}
