import { media } from '../../../features/portal/content/home'
import './race-scene-reel.css'

/**
 * 赛事现场：两行横向流动的图片带。
 *
 * 做法照「数字育种 → 全部演示马」那套骑卷（HorseReel）：
 *   · 一排图片排成一条长轨，轨道整体平移，末尾接一份一模一样的副本，
 *     平移半个轨道宽度就等于无缝循环；
 *   · 上下两排方向相反（上一排向左、下排向右），画面更活；
 *   · 鼠标悬停时暂停，方便看清某一张。
 *
 * 素材说明：图是示意图，不对应某一场比赛的实拍。
 */

/** 一行里放几张。 */
const PER_ROW = 6

interface Scene {
  src: string
  alt: string
  /** 角标：赛事或场地 */
  tag: string
  /** 一行说明 */
  note: string
}

const SCENES: Scene[] = [
  {
    src: media.racing,
    alt: '草地跑道上，两名骑手俯身策马向前',
    tag: '草地赛道',
    note: '出闸后的第一个直道，两匹马贴着内栏并肩。',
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
    alt: '固定机位下，骑手随马群沿白色护栏从左向右跑过',
    tag: '固定机位',
    note: '侧面机位跑出的赛段计时，就是从这里一段段读出来的。',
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

export function RaceSceneReel() {
  const mid = Math.ceil(SCENES.length / 2)
  const rows = [SCENES.slice(0, mid), SCENES.slice(mid)].filter(row => row.length > 0)

  return <div className="race-scene">
    {rows.map((row, index) => <div key={row[0].tag} className={index === 0 ? 'race-scene__row' : 'race-scene__row race-scene__row--back'}>
      <div className="race-scene__track">
        <SceneSet scenes={row} />
        <SceneSet scenes={row} hidden />
      </div>
    </div>)}
  </div>
}

function SceneSet({ scenes, hidden = false }: { scenes: Scene[], hidden?: boolean }) {
  // 一行里按 PER_ROW 循环取，凑够宽度。
  const items = Array.from({ length: PER_ROW }, (_, index) => scenes[index % scenes.length])

  return <ul className="race-scene__set" aria-hidden={hidden || undefined}>
    {items.map((scene, index) => <li key={`${scene.tag}-${index}`}>
      <figure>
        <img src={scene.src} alt="" width="480" height="640" loading="lazy" />
        <figcaption>
          <span className="race-scene__tag">{scene.tag}</span>
          <span className="race-scene__note">{scene.note}</span>
        </figcaption>
      </figure>
    </li>)}
  </ul>
}
