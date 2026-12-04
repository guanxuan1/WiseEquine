import { useEffect, useState } from 'react'
import { media } from '../../../features/portal/content/home'
import { MediaLightbox } from './MediaLightbox'
import './race-scene-reel.css'

/**
 * 赛事超现场：两行横向流动的现场影像带。
 *
 * 做法照「数字育种 → 全部演示马」那套骑卷（HorseReel）：
 *   · 一排卡片排成一条长轨，轨道整体平移，末尾接一份一模一样的副本，
 *     平移半个轨道宽度就等于无缝循环；
 *   · 上下两排方向相反（上一排向左、下排向右），画面更活；
 *   · 鼠标悬停时暂停，方便看清某一张。
 *
 * 素材说明：其中带「AIGC」角标的为 AI 生成的动态影像（自动播放、循环、静音），
 * 其余为示意图，不对应某一场比赛的实拍。
 */

/** 一行里放几张。 */
const PER_ROW = 6

interface Scene {
  /** 静态图地址（AIGC 卡片用它做封面 / 兜底） */
  src: string
  /** 视频地址。有值就渲染 <video> 自动循环播放。 */
  video?: string | null
  alt: string
  /** 角标：赛事或场地 */
  tag: string
  /** 一行说明 */
  note: string
  /** 是否为 AIGC 生成影像 */
  aigc?: boolean
}

const SCENES: Scene[] = [
  {
    src: media.racingPoster,
    video: media.racingLoop,
    alt: '草地跑道上，两名骑手俯身策马向前',
    tag: 'AIGC 冲线',
    note: 'AIGC 生成：出闸后的第一个直道，两匹马贴着内栏并肩。',
    aigc: true,
  },
  {
    src: media.fieldRace,
    alt: '几名骑手在草原上拉开距离，马匹沿平缓草坡向前',
    tag: '草原分组',
    note: '分组赛里马群拉成一条线，间距由起跑反应决定。',
  },
  {
    src: media.hoof,
    alt: '逆光下马蹄即将落向草地',
    tag: '蹄部特写',
    note: '每一步的落地瞬间，蹄铁与草皮接触的那一下。',
  },
  {
    src: media.trainingPoster,
    video: media.trainingReplay,
    alt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
    tag: 'AIGC 固定机位',
    note: 'AIGC 生成：侧面机位跑出的赛段计时，就是从这里一段段读出来的。',
    aigc: true,
  },
  {
    src: media.pasture,
    alt: '六匹马分散在起伏的草坡上低头采食',
    tag: '赛前放牧',
    note: '开赛前 马匹在草坡上散开，状态各不相同。',
  },
  {
    src: media.dusk,
    alt: '暮色里牵马人带着马群走回牧场',
    tag: '赛后归场',
    note: '比赛散场以后，牵马人把马带回棚下。',
  },
  {
    src: media.studYard,
    alt: '一名牵马人从草原围栏旁带出一匹戴笼头的马',
    tag: '备赛区',
    note: '备赛区里戴笼头出场的是下一场的马。',
  },
  {
    src: media.winterHerd,
    alt: '几匹马在覆盖积雪的草地采食',
    tag: '越冬草场',
    note: '同一片草场，冬天只剩下几匹，档案还留着编号。',
  },
  {
    src: media.raceTack,
    alt: '赛事鞍具与缰具的静物',
    tag: '鞍具',
    note: '每一场的鞍具编号，都在成绩单上对得上。',
  },
  {
    src: media.chargeHorseLeft,
    alt: '三匹棕色赛马在草坡上向右冲',
    tag: '对冲开场',
    note: '报头那组对冲画面的左半屏，取的就是这张。',
  },
  {
    src: media.chargeHorseRight,
    alt: '黄衣骑手俯身策马向左冲',
    tag: '对冲开场',
    note: '右半屏。两匹马隔缝相望，滚动时向中缝逼近。',
  },
  {
    src: media.running,
    alt: '暮云下的草原上，一匹栗色马侧身腾跃',
    tag: '档案图',
    note: '马匹档案里的示意图，与成绩单上的名字一一对应。',
  },
]

/** AIGC 生成的动态影像：排在前面，跟着第一排走 */
const AIGC_SCENES: Scene[] = [
  {
    src: media.hero,
    video: media.heroLoop,
    alt: '云影下开阔的草场，风推着草浪起伏',
    tag: 'AIGC 草场',
    note: 'AIGC 生成：赛前两小时的草场，风从远处压过来。',
    aigc: true,
  },
  {
    src: media.filmPoster,
    video: media.film,
    alt: '草原上马群缓慢行进的电影感镜头',
    tag: 'AIGC 影片',
    note: 'AIGC 生成：归场路上的慢镜，草浪和马鬃一起动。',
    aigc: true,
  },
]

const ALL_SCENES: Scene[] = [...AIGC_SCENES, ...SCENES]

export function RaceSceneReel() {
  const mid = Math.ceil(ALL_SCENES.length / 2)
  const rows = [ALL_SCENES.slice(0, mid), ALL_SCENES.slice(mid)].filter(row => row.length > 0)

  // 点开哪一张动态影像，就放大成一层播放。
  const [zoom, setZoom] = useState<Scene | null>(null)

  // 放大层打开时，带子上的小视频全停下，
  // 免得两层同时出声、同时动。
  useEffect(() => {
    const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('.race-scene__video'))
    if (zoom) {
      for (const video of videos) video.pause()
      return
    }
    for (const video of videos) void video.play()?.catch(() => {})
  }, [zoom])

  return <>
    <div className="race-scene">
      {rows.map((row, index) => <div key={row[0].tag} className={index === 0 ? 'race-scene__row' : 'race-scene__row race-scene__row--back'}>
        <div className="race-scene__track">
          <SceneSet scenes={row} onOpenVideo={setZoom} />
          {/* 副本也要能点开：轨道是循环平移的，滚到后半程，
              屏幕上露出的就是这一份，漏了处理器就表现为「有的点不动」。 */}
          <SceneSet scenes={row} hidden onOpenVideo={setZoom} />
        </div>
      </div>)}
    </div>

    {/* key 跟着场景走：换一张就重建整个弹层，
        这样上一张的视频不会留在新一层里继续播。 */}
    {zoom && <MediaLightbox
      key={`${zoom.tag}-${zoom.video ?? zoom.src}`}
      open
      title={zoom.tag}
      tag={zoom.aigc ? 'AIGC 动态影像' : '示意图'}
      note={zoom.note}
      video={zoom.video}
      poster={zoom.src}
      alt={zoom.alt}
      onClose={() => setZoom(null)}
    />}
  </>
}

function SceneSet({
  scenes,
  hidden = false,
  onOpenVideo,
}: {
  scenes: Scene[]
  hidden?: boolean
  onOpenVideo?: (scene: Scene) => void
}) {
  // 一行里按 PER_ROW 循环取，凑够宽度。
  const items = Array.from({ length: PER_ROW }, (_, index) => scenes[index % scenes.length])

  return <ul className="race-scene__set" aria-hidden={hidden || undefined}>
    {items.map((scene, index) => <li key={`${scene.tag}-${index}`}>
      <figure>
        {/* 有视频的整张卡是播放按钮；静态示意图同样能点开放大，
            免得带子里出现「有的点得动、有的点不动」。 */}
        <button
          type="button"
          className="race-scene__play"
          onClick={() => onOpenVideo?.(scene)}
          aria-label={scene.video ? `放大播放：${scene.tag}` : `放大查看：${scene.tag}`}
        >
          {scene.video
            ? <>
              <video
                className="race-scene__video"
                src={scene.video}
                poster={scene.src}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
                tabIndex={-1}
              />
              <span className="race-scene__play-icon" aria-hidden="true" />
            </>
            : <img className="race-scene__still" src={scene.src} alt="" width="480" height="640" loading="lazy" />}
        </button>
        <figcaption>
          <span className={scene.aigc ? 'race-scene__tag race-scene__tag--aigc' : 'race-scene__tag'}>
            {scene.tag}
          </span>
          <span className="race-scene__note">{scene.note}</span>
        </figcaption>
      </figure>
    </li>)}
  </ul>
}
