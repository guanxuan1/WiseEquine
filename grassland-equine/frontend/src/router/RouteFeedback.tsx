import { useEffect } from 'react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { usePageMetadata } from './usePageMetadata'
import { canRetryModuleLoad } from './module-recovery'
import './route-feedback.css'

export function PageLoading() {
  return <main className="route-feedback" aria-busy="true">
    <p role="status">正在载入门户内容…</p>
  </main>
}

export function NotFound() {
  usePageMetadata('页面未找到｜内蒙古马业')
  return <main className="route-feedback">
    <h1>页面未找到</h1>
    <p>这个地址没有对应的门户内容。</p>
    <Link to="/">回到门户首页</Link>
  </main>
}

export function RouteError() {
  const error = useRouteError()
  if ((isRouteErrorResponse(error) || error instanceof Response) && error.status === 404) return <NotFound />
  return <LoadFailure error={error} />
}

function LoadFailure({ error }: { error: unknown }) {
  usePageMetadata('页面加载失败｜内蒙古马业')
  useEffect(() => {
    if (canRetryModuleLoad(error)) window.location.reload()
  }, [error])
  return <main className="route-feedback">
    <h1>页面暂时无法加载</h1>
    <p>可以重新载入这一页，或回到首页继续浏览。</p>
    <nav aria-label="页面恢复">
      <button type="button" onClick={() => window.location.reload()}>重新载入</button>
      <a href="/">回到门户首页</a>
    </nav>
  </main>
}
