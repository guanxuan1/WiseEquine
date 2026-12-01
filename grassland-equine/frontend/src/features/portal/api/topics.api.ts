import { http } from '../../../api/http/client'
import { publishedTopics, type PortalTopic } from '../content/navigation'

function isTopicList(value: unknown): value is PortalTopic[] {
  if (!Array.isArray(value) || value.length !== publishedTopics.length) return false

  const unseen = new Set<string>(publishedTopics.map(topic => topic.slug))
  return value.every((topic: unknown) =>
    typeof topic === 'object' && topic !== null
    && 'title' in topic && typeof topic.title === 'string' && topic.title.trim().length > 0
    && 'slug' in topic && typeof topic.slug === 'string' && unseen.delete(topic.slug))
}

export function fetchPortalTopics(signal: AbortSignal) {
  return http.get('/portal/topics', isTopicList, { signal })
}
