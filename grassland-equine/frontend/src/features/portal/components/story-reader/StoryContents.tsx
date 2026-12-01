import * as Collapsible from '@radix-ui/react-collapsible'
import type { PortalStory } from '../../content/stories'
import { useStoryContents } from './useStoryContents'

export function StoryContents({ story }: { story: PortalStory }) {
  const { current, currentTitle, expanded, opener, onKeyDown, setExpanded, close } = useStoryContents(story)
  return <Collapsible.Root asChild open={expanded} onOpenChange={setExpanded}>
    <nav className="story-toc" aria-label="篇内目录" onKeyDown={onKeyDown}>
      <div className="story-toc__title">篇内目录</div>
      <Collapsible.Trigger ref={opener} className="story-toc__toggle">
        <span>篇内目录</span><strong>{currentTitle}</strong>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="m2 5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" /></svg>
      </Collapsible.Trigger>
      <Collapsible.Content asChild forceMount>
        <ol>
          {story.sections.map((section, i) => <li key={section.id}>
            <a href={`#${section.id}`} aria-current={section.id === current ? 'location' : undefined}
              onClick={close}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{section.title}
            </a>
          </li>)}
        </ol>
      </Collapsible.Content>
    </nav>
  </Collapsible.Root>
}
