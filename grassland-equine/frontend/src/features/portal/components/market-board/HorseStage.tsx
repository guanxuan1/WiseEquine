import { useEffect, useRef, useState } from 'react'
import { media } from '../../content/home'

/**
 * 报价列表悬停预览的舞台：静帧用档案照片，允许动效时叠真实奔马短片。
 * 短片是赛道侧拍循环，不对应档案里的某一匹马。
 */
export function HorseStage({
  photo,
  alt,
  playing = false,
  hero = false,
}: {
  photo: string
  alt: string
  playing?: boolean
  hero?: boolean
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)
  const loop = media.racingLoop

  useEffect(() => {
    const stage = stageRef.current
    const video = videoRef.current
    if (!stage || !video || !loop) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let armed = playing
    let request = 0

    function sync() {
      if (!video) return
      if (!armed || motion.matches || document.hidden) {
        request += 1
        video.pause()
        setLive(false)
        return
      }
      if (!video.getAttribute('src')) video.src = loop
      const attempt = ++request
      void video.play().then(() => {
        if (attempt === request) setLive(true)
      }).catch(() => {
        if (attempt === request) setLive(false)
      })
    }

    function arm() {
      armed = true
      sync()
    }

    function disarm() {
      if (playing) return
      armed = false
      sync()
    }

    const row = stage.closest('.market-row')

    function onFocusOut(event: FocusEvent) {
      if (row && event.relatedTarget instanceof Node && row.contains(event.relatedTarget)) return
      disarm()
    }

    row?.addEventListener('pointerenter', arm)
    row?.addEventListener('pointerleave', disarm)
    row?.addEventListener('focusin', arm)
    row?.addEventListener('focusout', onFocusOut)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    sync()

    return () => {
      request += 1
      row?.removeEventListener('pointerenter', arm)
      row?.removeEventListener('pointerleave', disarm)
      row?.removeEventListener('focusin', arm)
      row?.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      video.pause()
      setLive(false)
    }
  }, [loop, playing])

  return <div
    ref={stageRef}
    className={hero ? 'market-stage market-stage--hero' : 'market-stage'}
    data-playing={playing ? '' : undefined}
    data-live={live ? '' : undefined}
  >
    <img className="market-stage__photo" src={photo} alt={alt} width="640" height="400" />
    {loop ? <video
      ref={videoRef}
      className="market-stage__film"
      muted
      loop
      playsInline
      preload="none"
      poster={media.racingPoster}
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    /> : null}
  </div>
}
