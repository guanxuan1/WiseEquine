import { useLayoutEffect } from 'react'

// Restore the portal's original metadata when leaving a story or error page.
export function usePageMetadata(title: string, description?: string) {
  useLayoutEffect(() => {
    const previousTitle = document.title
    const meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = meta?.content
    document.title = title
    if (meta && description !== undefined) meta.content = description
    return () => {
      document.title = previousTitle
      if (meta && previousDescription !== undefined) meta.content = previousDescription
    }
  }, [title, description])
}
