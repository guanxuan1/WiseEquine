import type { PortalStory } from '../../content/stories'
import { illustrations, type ArtDirection } from '../../content/story-illustrations'

export function getStoryPresentation(story: PortalStory) {
  const direction: ArtDirection = illustrations[story.id]
  const titleBreak = story.id === 'sunflower' ? story.title.indexOf('太阳花马') : -1
  const sourcesById = new Map(story.sources.map(source => [source.id, source]))
  const sections = story.sections.map(section => ({
    ...section,
    sources: section.sourceIds.map(id => sourcesById.get(id)).filter(source => source !== undefined),
  }))
  return { direction, titleBreak, sections }
}
