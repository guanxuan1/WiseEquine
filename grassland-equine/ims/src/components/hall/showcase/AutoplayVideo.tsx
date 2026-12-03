import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type VideoHTMLAttributes } from 'react'

type AutoplayVideoProps = VideoHTMLAttributes<HTMLVideoElement> & {
  src: string
  fallbackPoster?: string
  onLoadError?: () => void
}

export const AutoplayVideo = forwardRef<HTMLVideoElement, AutoplayVideoProps>(
  function AutoplayVideo(
    { src, autoPlay = true, muted = true, preload = 'auto', fallbackPoster, onLoadError, ...props },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const [failed, setFailed] = useState(false)

    useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement)

    useEffect(() => {
      setFailed(false)
    }, [src])

    useEffect(() => {
      const v = videoRef.current
      if (!v || !autoPlay || failed) return

      v.muted = true

      const tryPlay = () => {
        void v.play().catch(() => {})
      }

      const onError = () => {
        setFailed(true)
        onLoadError?.()
      }

      tryPlay()
      v.addEventListener('loadeddata', tryPlay)
      v.addEventListener('canplay', tryPlay)
      v.addEventListener('canplaythrough', tryPlay)
      v.addEventListener('error', onError)

      return () => {
        v.removeEventListener('loadeddata', tryPlay)
        v.removeEventListener('canplay', tryPlay)
        v.removeEventListener('canplaythrough', tryPlay)
        v.removeEventListener('error', onError)
      }
    }, [src, autoPlay, failed, onLoadError])

    if (failed) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-black/90 p-6 text-center">
          {fallbackPoster && (
            <img src={fallbackPoster} alt="" className="max-h-[40%] max-w-full rounded-lg object-contain opacity-60" />
          )}
          <p className="text-sm text-white/50">视频暂时无法加载</p>
          <p className="text-[11px] text-white/30">请检查网络，或使用下方控件重试</p>
          <button
            type="button"
            className="rounded-lg border border-white/15 px-4 py-2 text-[12px] text-white/70 hover:text-white"
            onClick={() => setFailed(false)}
          >
            重试播放
          </button>
        </div>
      )
    }

    return (
      <video
        ref={videoRef}
        src={src}
        autoPlay={autoPlay}
        muted={muted}
        playsInline
        preload={preload}
        {...props}
      />
    )
  },
)
