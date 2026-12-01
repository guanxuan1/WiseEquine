import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './back-to-top.css'

export function BackToTop() {
  const marker = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const element = marker.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    }, { rootMargin: '320px 0px 0px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  function returnToTop() {
    if (hash) void navigate({ pathname, search }, { replace: true, preventScrollReset: true })
    document.querySelector<HTMLElement>('.portal-header .brand')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return <>
    <span ref={marker} className="back-to-top-marker" aria-hidden="true" />
    {visible && <button type="button" className="back-to-top" onClick={returnToTop}
      aria-label="回到顶部" title="回到顶部">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
        <path d="M5 5h14m-7 15V9m-5 5 5-5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>}
  </>
}
