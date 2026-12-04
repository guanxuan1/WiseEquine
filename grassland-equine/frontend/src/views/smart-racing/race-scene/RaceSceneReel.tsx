import { useEffect, useRef, useState } from 'react'
import { media } from '../../../features/portal/content/home'
import { MediaLightbox } from './MediaLightbox'
import './race-scene-reel.css'

/**
 * 赛事超现场：夜色底上的竖屏手机墙。
 *
 * 十只手机都有影像。进入视口且系统允许动效时循环播放，离开或减动效时停在封面。
 * 带「AIGC」角标的两只是生成影像。固定机位是页面原有的赛道侧拍。
 * 另外七只是接上的场景短片，不对应本页某一场或某一匹马的实拍记录。
 * 点开任何一只都放大：有影像的用原生控件播放，示意图只放大、没有播放控件。
 */

interface Scene {
  /** 静态图地址（AIGC 卡片用它做封面 / 兜底） */
  src: string
  /** 视频地址。有值就在手机屏里循环播放。 */
  video?: string | null
  alt: string
  /** 角标：赛事或场地 */
  tag: string
  /** 一行说明 */
  note: string
  /** 是否为 AIGC 生成影像 */
  aigc?: boolean
}

/** 两行、每行五只，十只都播放。 */
const WALL_SCENES: Scene[] = [
  {
    src: media.hero,
    video: media.heroLoop,
    alt: '云影下开阔的草场，风推着草浪起伏',
    tag: 'AIGC 草场',
    note: 'AIGC 生成：赛前两小时的草场，风从远处压过来。',
    aigc: true,
  },
  {
    src: media.trainingPoster,
    video: media.trainingReplay,
    alt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
    tag: '固定机位',
    note: '侧面机位里，骑手沿白栏从左向右跑过。',
  },
  {
    src: media.racingPoster,
    video: media.racingLoop,
    alt: '草地跑道上，两名骑手俯身策马向前',
    tag: 'AIGC 冲线',
    note: 'AIGC 生成：出闸后的第一个直道，两匹马贴着内栏并肩。',
    aigc: true,
  },
  {
    src: '/media/scene-gate.webp',
    video: '/media/scene-gate.mp4',
    alt: '闸门打开，一匹戴绿号衣的马贴着闸杆冲出',
    tag: '出闸',
    note: '闸门拉开，绿号衣的马贴着闸杆冲出去。',
  },
  {
    src: '/media/scene-hoof.webp',
    video: '/media/scene-hoof.mp4',
    alt: '低机位看马蹄掠过草皮，尘土跟着扬起',
    tag: '落地',
    note: '低机位里，马蹄掠过草皮，尘土跟着起来。',
  },
  {
    src: '/media/scene-rail.webp',
    video: '/media/scene-rail.mp4',
    alt: '一匹深色马贴着白色护栏跑过，骑手伏在颈侧',
    tag: '护栏',
    note: '深色马贴着白护栏跑过，骑手伏在颈侧。',
  },
  {
    src: '/media/scene-mud.webp',
    video: '/media/scene-mud.mp4',
    alt: '一匹灰马的前蹄踏进泥水，泥点溅开',
    tag: '泥地',
    note: '灰马的前蹄踏进泥水，泥点溅起来。',
  },
  {
    src: '/media/scene-night.webp',
    video: '/media/scene-night.mp4',
    alt: '夜里一匹马从灯光下掠过，湿跑道反着光',
    tag: '夜赛',
    note: '夜里一匹马从灯光下掠过，跑道反着光。',
  },
  {
    src: '/media/scene-beam.webp',
    video: '/media/scene-beam.mp4',
    alt: '几道光柱打在夜跑道上，一匹马从光里跑过',
    tag: '光柱',
    note: '几道光打在跑道上，一匹马从光里跑过。',
  },
  {
    src: '/media/scene-pair.webp',
    video: '/media/scene-pair.mp4',
    alt: '两匹马沿着白栏并排，靠前的一匹鞍布上是 3 号',
    tag: '并排',
    note: '两匹马沿着白栏并排，靠前的一匹鞍布上是 3 号。',
  },
]

export function RaceSceneReel() {
  const [open, setOpen] = useState<Scene | null>(null)

  return <>
    <ul className="race-scene">
      {WALL_SCENES.map(scene => <li key={`${scene.tag}-${scene.src}`}>
        <ScenePhone scene={scene} quiet={open !== null} onOpen={() => setOpen(scene)} />
      </li>)}
    </ul>
    {open && <MediaLightbox
      key={`${open.tag}-${open.video ?? open.src}`}
      open
      title={open.tag}
      tag={open.aigc ? 'AIGC 动态影像' : '示意图'}
      note={open.note}
      video={open.video}
      poster={open.src}
      alt={open.alt}
      onClose={() => setOpen(null)}
    />}
  </>
}

function ScenePhone({ scene, quiet, onOpen }: { scene: Scene, quiet: boolean, onOpen: () => void }) {
  const frame = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const box = frame.current
    const video = videoRef.current
    if (!scene.video || !box || !video || !('IntersectionObserver' in window)) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false

    function sync() {
      if (!video || !scene.video) return
      if (!visible || document.hidden || motion.matches || quiet) {
        video.pause()
        return
      }
      video.muted = true
      if (!video.getAttribute('src')) video.src = scene.video
      video.play().catch(() => {})
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: 0.2 })
    observer.observe(box)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      video.pause()
    }
  }, [scene.video, quiet])

  const label = scene.video ? `放大播放：${scene.tag}` : `放大查看：${scene.tag}`

  return <div className="race-phone">
    <button type="button" className="race-phone__hit" aria-label={`${label}。${scene.note}`} onClick={onOpen} />
    <div className="race-phone__bezel">
      <div className="race-phone__screen" ref={frame}>
        <span className="race-phone__island" aria-hidden="true" />
        <img
          className="race-phone__media"
          src={scene.src}
          alt={scene.video ? '' : scene.alt}
          width="480"
          height="1040"
          loading="lazy"
        />
        {scene.video && <video
          ref={videoRef}
          className={playing ? 'race-phone__media race-phone__media--on' : 'race-phone__media race-phone__media--film'}
          muted
          loop
          playsInline
          preload="none"
          aria-label={scene.alt}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />}
      </div>
    </div>
    <span className="race-phone__caption" aria-hidden="true">
      <span className={scene.aigc ? 'race-phone__tag race-phone__tag--aigc' : 'race-phone__tag'}>
        {scene.tag}
      </span>
      <span className="race-phone__note">{scene.note}</span>
    </span>
  </div>
}
