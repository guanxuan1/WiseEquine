import { useEffect } from 'react'
import { useStore } from 'zustand'
import { portalTopicStore } from '../stores/portal-topics'

export function usePortalTopics() {
  const topics = useStore(portalTopicStore, state => state.topics)
  useEffect(() => portalTopicStore.getState().observe(), [])
  return topics
}
