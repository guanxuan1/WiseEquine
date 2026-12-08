import { useEffect, useRef, useState } from 'react'
import { GaitSkeleton } from './GaitSkeleton'
import { GaitTimeline } from './GaitTimeline'
import type { Gait } from './gait.data'
import './gait-film.css'

/**
 * 跑姿影像：影片 + 骨架叠加 + 控件 + 蹄印时间轴。
 *
 * 这是一段**通用步态形态的演示影片**，不分马匹。
 * 影片里的马是侧拍奔跑帧，骨架是人工精读锚帧加周期样条插值出来的，
 * 不是逐帧运动捕捉，也不是某一匹参赛马的实测记录。
 *
 * 相位只有一个来源：影片的播放进度。控件只改播放速度与领先腿，
 * 时间轴点击时反过来设置影片的当前时间。
 */

export interface GaitFilmProps {
  gait: Gait
  /** 影片地址 */
  src: string
  /** 封面图 */
  poster: string
  /** 影片说明 */
  alt: string
}

const SPEEDS = [0.5, 1, 2]

export function GaitFilm({ gait, src, poster, alt }: GaitFilmProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [lead, setLead] = useState<'left' | 'right'>('right')
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [annotated, setAnnotated] = useState(true)
  const [video, setVideo] = useState<HTMLVideoElement | null>(null)

  // 影片元素交给时间轴，让播放头跟着画面走。
  useEffect(() => {
    setVideo(videoRef.current)
  }, [])

  // 影片可见时播放，离开或切到后台时暂停。
  // 减动效时不自动播放，停在首帧，标注保持可见。
  useEffect(() => {
    const element = videoRef.current
    if (!element) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')

    const sync = () => {
      if (document.hidden || motion.matches) {
        element.pause()
        return
      }
      element.play().catch(() => {})
    }

    const onVisibility = () => sync()
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener('change', sync)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    element.addEventListener('play', onPlay)
    element.addEventListener('pause', onPause)
    sync()

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener('change', sync)
      element.removeEventListener('play', onPlay)
      element.removeEventListener('pause', onPause)
      element.pause()
    }
  }, [])

  function toggle() {
    const element = videoRef.current
    if (!element) return
    if (element.paused) element.play().catch(() => {})
    else element.pause()
  }

  function changeSpeed(value: number) {
    setSpeed(value)
    const element = videoRef.current
    if (element) element.playbackRate = value
  }

  function changeLead(value: 'left' | 'right') {
    setLead(value)
  }

  function seek(phase: number) {
    const element = videoRef.current
    if (!element || !element.duration) return
    element.currentTime = phase * element.duration
  }

  return <div className="gait-film">
    <GaitSkeleton
      src={src}
      poster={poster}
      alt={alt}
      gait={gait}
      lead={lead}
      videoRef={videoRef}
      annotated={annotated}
    />

    <div className="gait-film__controls">
      <button type="button" className="gait-film__button" onClick={toggle}>
        {playing ? '暂停' : '播放'}
      </button>

      <div className="gait-film__group" role="group" aria-label="播放速度">
        {SPEEDS.map(value => <button
          key={value}
          type="button"
          className={speed === value ? 'gait-film__chip is-on' : 'gait-film__chip'}
          aria-pressed={speed === value}
          onClick={() => changeSpeed(value)}
        >
          {value}×
        </button>)}
      </div>

      <div className="gait-film__group" role="group" aria-label="领先腿">
        <button
          type="button"
          className={lead === 'left' ? 'gait-film__chip is-on' : 'gait-film__chip'}
          aria-pressed={lead === 'left'}
          onClick={() => changeLead('left')}
        >
          左领先
        </button>
        <button
          type="button"
          className={lead === 'right' ? 'gait-film__chip is-on' : 'gait-film__chip'}
          aria-pressed={lead === 'right'}
          onClick={() => changeLead('right')}
        >
          右领先
        </button>
      </div>

      <button
        type="button"
        className="gait-film__button"
        aria-pressed={!annotated}
        onClick={() => setAnnotated(value => !value)}
      >
        {annotated ? '隐藏标注' : '显示标注'}
      </button>
    </div>

    <GaitTimeline gait={gait} video={video} onSeek={seek} lead={lead} />

    <p className="gait-film__note">
      影片与骨架演示{gait.label}的通用形态，用来讲解落蹄顺序与支撑的关系，
      不对应某一匹参赛马，也不是某一匹马的实测传感记录。
      上面的步频、步长与触地间隔来自这一匹马的档案读数。
    </p>
  </div>
}
