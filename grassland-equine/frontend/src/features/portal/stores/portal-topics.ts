import { createStore } from 'zustand/vanilla'
import { portalApiEnabled } from '../../../api/config'
import { publishedTopics, type PortalTopic } from '../content/navigation'

type LoadTopics = (signal: AbortSignal) => Promise<PortalTopic[]>

interface TopicCatalog {
  topics: PortalTopic[]
  status: 'published' | 'loading' | 'ready'
  observe: () => () => void
}

export function createPortalTopicStore(load?: LoadTopics) {
  return createStore<TopicCatalog>((set, get) => {
    let observers = 0
    let request: AbortController | undefined

    async function refresh(loader: LoadTopics) {
      const controller = new AbortController()
      request = controller
      set({ status: 'loading' })
      try {
        const topics = await loader(controller.signal)
        if (!controller.signal.aborted) set({ topics, status: 'ready' })
      } catch {
        if (!controller.signal.aborted) set({ topics: publishedTopics, status: 'published' })
      } finally {
        if (request === controller) request = undefined
      }
    }

    function observe() {
      observers++
      if (load && !request && get().status !== 'ready') void refresh(load)
      return () => {
        observers--
        if (observers || !request) return
        // The next route can subscribe to the same catalog request before it is cancelled.
        queueMicrotask(() => {
          if (observers || !request) return
          request.abort()
          request = undefined
          set({ status: 'published' })
        })
      }
    }

    return { topics: publishedTopics, status: 'published', observe }
  })
}

export const portalTopicStore = createPortalTopicStore(portalApiEnabled ? async signal => {
  const { fetchPortalTopics } = await import('../api/topics.api')
  signal.throwIfAborted()
  return fetchPortalTopics(signal)
} : undefined)
