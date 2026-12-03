import { useEffect, useState } from 'react'

const FALLBACK = '/media/avatars/placeholder.svg'

export function SafeImg({
  src,
  alt = '',
  className,
  fallback = FALLBACK,
}: {
  src?: string | null
  alt?: string
  className?: string
  fallback?: string
}) {
  const [url, setUrl] = useState(src || fallback)

  useEffect(() => {
    setUrl(src || fallback)
  }, [src, fallback])

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (url !== fallback) setUrl(fallback)
      }}
    />
  )
}
