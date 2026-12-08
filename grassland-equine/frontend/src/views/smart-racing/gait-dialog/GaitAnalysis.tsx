import { GaitCharts } from '../../../features/breeding/gait/GaitCharts'
import { GaitFilm } from '../../../features/breeding/gait/GaitFilm'
import { gaitById, limbLabel, suspensionOf } from '../../../features/breeding/gait/gait.data'
import type { SmartGaitProfile } from '../../../features/portal/content/smart-gait'
import type { SmartResult } from '../../../features/portal/content/smart-racing'

/** 点开卡片时带上的这一场，用来把跑姿读数放回比赛。 */
export interface GaitRaceContext {
  eventName: string
  date: string
  venue: string
  source: string
  heatLabel: string
  className: string
  distance: number
  condition: string
  starters: number
}

/**
 * 弹框里的跑姿分析正文。
 *
 * 先交代这一场的成绩，再按拍拆开落蹄、支撑和步频步长，
 * 有赛段计时就逐段列出。数字来自成绩单和演示节律，不是传感实测。
 */
export function GaitAnalysis({
  result,
  profile,
  race,
}: {
  result: SmartResult
  profile: SmartGaitProfile
  race: GaitRaceContext
}) {
  const gait = gaitById(profile.gaitId)
  const fastest = result.splits.length > 0
    ? result.splits.reduce((best, split) => (split.speed > best.speed ? split : best))
    : null
  const cycleMs = 1000 / profile.cadence
  const supportMs = gait.duty * cycleMs
  const flightShare = suspensionOf(gait)
  const kinematic = profile.cadence * profile.strideLength * 3.6
  const raceSpeed = (race.distance / (result.timeMs / 1000)) * 3.6
  const pairing = gait.lateral === 'lateral' ? '同侧步' : '对角步'

  return <>
    <section className="gait-dialog__block" aria-labelledby="gait-race-title">
      <h3 id="gait-race-title" className="gait-dialog__section">这一场</h3>
      <p className="gait-dialog__where">
        {race.date} · {race.venue} · {race.heatLabel} · {race.className} · {race.condition}
        <span>出场 {race.starters} 匹</span>
      </p>
      <dl className="gait-dialog__figures">
        <div>
          <dt>名次</dt>
          <dd>第 {result.rank} 名</dd>
        </div>
        <div>
          <dt>完赛成绩</dt>
          <dd>{result.time}</dd>
        </div>
        <div>
          <dt>途程均速</dt>
          <dd>{raceSpeed.toFixed(1)} 千米/小时</dd>
        </div>
        <div>
          <dt>编号</dt>
          <dd>{result.gate} 号</dd>
        </div>
        <div>
          <dt>骑师</dt>
          <dd>{result.rider}</dd>
        </div>
        <div>
          <dt>途程</dt>
          <dd>{race.distance} 米</dd>
        </div>
      </dl>
      <p className="gait-dialog__report">{result.note}</p>
    </section>

    <section className="gait-dialog__block" aria-labelledby="gait-read-title">
      <h3 id="gait-read-title" className="gait-dialog__section">跑姿判定</h3>
      <p className="gait-dialog__verdict">{profile.verdict}</p>
      <p className="gait-dialog__stance">{profile.stance}</p>
      <p className="gait-dialog__stance">{profile.note}</p>

      <h3 className="gait-dialog__section">这一步</h3>
      <dl className="gait-dialog__figures">
        <div>
          <dt>步态</dt>
          <dd>{gait.label}<span lang="en"> {gait.english}</span></dd>
        </div>
        <div>
          <dt>拍数</dt>
          <dd>{gait.beats} 拍</dd>
        </div>
        <div>
          <dt>同落</dt>
          <dd>{pairing}</dd>
        </div>
        <div>
          <dt>一步</dt>
          <dd>{cycleMs.toFixed(0)} 毫秒</dd>
        </div>
        <div>
          <dt>支撑期</dt>
          <dd>{Math.round(gait.duty * 100)}% · {supportMs.toFixed(0)} 毫秒</dd>
        </div>
        <div>
          <dt>腾空</dt>
          <dd>{Math.round(flightShare * 100)}%</dd>
        </div>
        <div>
          <dt>步频</dt>
          <dd>{profile.cadence.toFixed(2)} 步/秒</dd>
        </div>
        <div>
          <dt>步长</dt>
          <dd>{profile.strideLength.toFixed(2)} 米</dd>
        </div>
        <div>
          <dt>节律速度</dt>
          <dd>{kinematic.toFixed(1)} 千米/小时</dd>
        </div>
      </dl>
      <p className="gait-dialog__aside">
        途程均速按完赛时间和 {race.distance} 米算出。节律速度按上面的步频乘步长推算，用来对照落蹄快慢，不是赛道计时。
        {fastest ? ` 已记赛段里最快的是${fastest.name}，${fastest.speed} 千米/小时。` : ''}
      </p>

      <ol className="gait-dialog__beats">
        {gait.footfall.map((beat, index) => <li key={index}>
          <span>第 {index + 1} 拍</span>
          <b>{beat.map(limb => limbLabel[limb]).join('、')}</b>
          <span>{profile.touchdownGapMs[index] ?? '—'} 毫秒后到下一拍</span>
        </li>)}
      </ol>
      <p className="gait-dialog__aside">
        {gait.beats === 4 && gait.id === 'gallop'
          ? '袭步也是四拍，但先落后肢、再落前肢，顺序和常步相反。'
          : gait.id === 'walk'
            ? '常步每一拍只落一蹄，四拍才走完一步，蹄子在地上的时间最长。'
            : gait.beats === 2
              ? `${pairing}：同一拍里落地的两蹄${gait.lateral === 'lateral' ? '在身体同一侧' : '是斜对角'}。拍数相同的另一种两拍步，差的就是这一对蹄。`
              : '三拍里有一拍是两蹄同时落地，前后各有一蹄单独落地。'}
      </p>
    </section>

    <section className="gait-dialog__block" aria-labelledby="gait-film-title">
      <h3 id="gait-film-title" className="gait-dialog__section">跑姿影像</h3>
      <p className="gait-dialog__aside">
        影片演示{gait.label}的落蹄顺序：骨架上的点是每一帧的关节位置，着地的腿会亮起来。
        下面四行是蹄印时间轴，横条是蹄子撑在地上的时间，斜纹带是四蹄全离的腾空期。
      </p>
      <GaitFilm
        gait={gait}
        src="/media/gait-loop.mp4"
        poster="/media/gait-poster.webp"
        alt={`${gait.label}的跑姿演示影片：侧拍奔跑的马匹，身上叠加关键点骨架`}
      />
    </section>

    <section className="gait-dialog__block" aria-labelledby="gait-chart-title">
      <h3 id="gait-chart-title" className="gait-dialog__section">示意图</h3>
      <p className="gait-dialog__aside">
        左图每一行是一只蹄，横条是它撑在地上的时间，圆点是落地的那一下。右图把支撑和摆动收成一条示意波形，峰在支撑，谷在腾空。
      </p>
      <div className="gait-dialog__charts">
        <GaitCharts gait={gait} />
      </div>
    </section>

    <section className="gait-dialog__block" aria-labelledby="gait-split-title">
      <h3 id="gait-split-title" className="gait-dialog__section">赛段</h3>
      {result.splits.length > 0
        ? <table className="gait-dialog__splits">
          <caption className="sr-only">{result.horse}这一场的赛段计时</caption>
          <thead>
            <tr>
              <th scope="col">赛段</th>
              <th scope="col">区间</th>
              <th scope="col">用时</th>
              <th scope="col">均速</th>
            </tr>
          </thead>
          <tbody>
            {result.splits.map(split => <tr key={split.name}>
              <th scope="row">{split.name}</th>
              <td>{split.fromM}–{split.toM} 米</td>
              <td>{split.seconds.toFixed(1)} 秒</td>
              <td>{split.speed.toFixed(1)} 千米/小时</td>
            </tr>)}
          </tbody>
        </table>
        : <p className="gait-dialog__aside">
          这一场的成绩单没有分段计时。上面的步频、步长和落蹄间隔是整场的演示节律，不能拆到起跑或冲刺的某一段。
        </p>}
    </section>

    <section className="gait-dialog__block" aria-labelledby="gait-coach-title">
      <h3 id="gait-coach-title" className="gait-dialog__section">这场怎么看</h3>
      <ul className="gait-dialog__tips">
        {profile.coaching.map(item => <li key={item}><span>{item}</span></li>)}
      </ul>
    </section>

    <p className="gait-dialog__note">
      出处：{race.source}。
      落蹄顺序、支撑期和步频步长由前端按{gait.label}的节律生成，用来讲解拍数和支撑的关系，不代表这一匹马的实测传感记录。
      上面的影片与骨架演示的是通用步态形态，同样不对应这一匹马。
    </p>
  </>
}
