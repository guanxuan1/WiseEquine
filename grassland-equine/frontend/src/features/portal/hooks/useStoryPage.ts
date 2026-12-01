import { useParams } from 'react-router-dom'
import { stories } from '../content/stories'

export function useStoryPage() {
  const { slug } = useParams()
  const index = stories.findIndex(story => story.id === slug)
  if (index < 0) throw new Response(null, { status: 404, statusText: 'Not Found' })
  return { story: stories[index], next: stories[(index + 1) % stories.length] }
}
