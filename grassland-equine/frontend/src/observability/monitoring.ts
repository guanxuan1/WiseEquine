import type { ErrorInfo } from 'react'

export function startMonitoring(dsn: string | undefined) {
  if (!dsn?.trim()) return
  // React can render while the optional SDK loads. A missing chunk must not block the portal.
  const reporter = import('./sentry')
    .then(({ configureSentry }) => configureSentry(dsn.trim()))
    .catch(() => undefined)

  function reportReactError(error: unknown, info: ErrorInfo) {
    void reporter.then(report => report?.(error, info))
  }

  return {
    rootOptions: {
      onCaughtError: reportReactError,
      onUncaughtError: reportReactError,
      onRecoverableError: reportReactError,
    },
    onRouteError(error: unknown) {
      void reporter.then(report => report?.(error))
    },
  }
}
