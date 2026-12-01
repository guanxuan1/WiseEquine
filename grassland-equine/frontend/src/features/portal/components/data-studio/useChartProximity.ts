import { useEffect, useRef, useState } from 'react'

// Fetch the chart library as the visitor approaches the film, outside the opening bundle.
export function useChartProximity() {
  const ref = useRef<HTMLDivElement>(null)
  const [nearby, setNearby] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true)
        observer.disconnect()
      }
    }, { rootMargin: '600px 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return { ref, nearby }
}
