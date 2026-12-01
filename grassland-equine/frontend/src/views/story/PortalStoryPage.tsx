import { StoryFeature } from '../../features/portal/components/story-reader/StoryFeature'
import { useStoryPage } from '../../features/portal/hooks/useStoryPage'
import './story.css'

export default function PortalStoryPage() {
  const { story, next } = useStoryPage()
  return <StoryFeature key={story.id} story={story} next={next} />
}
