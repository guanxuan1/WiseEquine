import { useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'

export function useAuditLog() {
  const addAuditEntry = useAppStore((s) => s.addAuditEntry)

  const log = useCallback(
    (action: string, page: string, target?: string) => {
      addAuditEntry({ action, page, target })
    },
    [addAuditEntry],
  )

  return { log }
}
