import { useParams } from 'react-router-dom'
import { stories } from '../content/stories'

// 已撤下的专题留在 stories 里留档，不再作为可读页面出现。
const readable = stories.filter(story => !story.withdrawn)

export function useStoryPage() {
  const { slug } = useParams()
  const index = readable.findIndex(story => story.id === slug)
  if (index < 0) throw new Response(null, { status: 404, statusText: 'Not Found' })
  return { story: readable[index], next: readable[(index + 1) % readable.length] }
}
