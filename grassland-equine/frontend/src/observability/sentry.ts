import {
  captureException, captureReactException, dedupeIntegration, globalHandlersIntegration, init,
  type ErrorEvent, type EventHint, type StackFrame,
} from '@sentry/react'
import { isRouteErrorResponse } from 'react-router-dom'
import type { ErrorInfo } from 'react'

function isExpected(error: unknown) {
  if (isRouteErrorResponse(error) || error instanceof Response) return error.status === 404
  return error instanceof Error && error.name === 'AbortError'
}

function publicFrame(frame: StackFrame): StackFrame {
  // Only retain application code locations. Frame URLs can contain queries or fragment tokens.
  const path = frame.filename?.split(/[?#]/, 1)[0].match(/\/(?:assets|src)\/[\w./-]+\.[cm]?[jt]sx?$/)?.[0]
  return { filename: path, lineno: frame.lineno, colno: frame.colno, in_app: Boolean(path) }
}

function prepareErrorEvent(event: ErrorEvent, hint: EventHint): ErrorEvent | null {
  if (isExpected(hint.originalException)) return null
  const exceptions = event.exception?.values?.map(exception => {
    const type = exception.type && /^[a-zA-Z][\w.]{0,63}$/.test(exception.type) ? exception.type : 'Error'
    return {
      type,
      // Raw messages may include a failed request URL or values from a rejected payload.
      value: type,
      stacktrace: { frames: exception.stacktrace?.frames?.map(publicFrame) ?? [] },
      mechanism: exception.mechanism && { type: exception.mechanism.type, handled: exception.mechanism.handled },
    }
  })
  if (!exceptions?.length) return null
  return {
    type: undefined, event_id: event.event_id, timestamp: event.timestamp, level: event.level,
    platform: event.platform, release: event.release, environment: event.environment,
    tags: { 'portal.source': event.tags?.['portal.source'] ?? 'browser' },
    exception: { values: exceptions },
  }
}

export function configureSentry(dsn: string) {
  init({
    dsn,
    environment: import.meta.env.MODE,
    dataCollection: {
      userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false,
      stackFrameVariables: false, frameContextLines: 0,
    },
    maxBreadcrumbs: 0,
    defaultIntegrations: false,
    integrations: [globalHandlersIntegration(), dedupeIntegration()],
    sendClientReports: false,
    beforeSend: prepareErrorEvent,
  })
  const captured = new WeakSet<object>()
  return (error: unknown, info?: ErrorInfo) => {
    if (isExpected(error)) return
    if (error !== null && typeof error === 'object') {
      if (captured.has(error)) return
      captured.add(error)
    }
    if (info) {
      captureReactException(error, info, { tags: { 'portal.source': 'react' } })
    } else {
      captureException(error instanceof Error ? error : new Error('Portal route failure'), { tags: { 'portal.source': 'route' } })
    }
  }
}
