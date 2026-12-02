import { GaitCharts } from '../../../features/breeding/gait/GaitCharts'
import { gaitById, limbLabel } from '../../../features/breeding/gait/gait.data'
import type { SmartGaitProfile } from '../../../features/portal/content/smart-gait'
import type { SmartResult } from '../../../features/portal/content/smart-racing'

/**
 * 弹框里的跑姿分析正文。
 *
 * 分四层：
 *   ① 成绩摘要 —— 这一场的名次、完赛时间、赛段数、最快赛段
 *   ② 跑姿判定 —— 结论先给（几拍、同落方式），再给读法
 *   ③ 两张示意图 —— 蹄序图 + 惯性信号波形
 *   ④ 技术要点 —— 把跑姿读数翻译回这场比赛
 */
export function GaitAnalysis({
  result,
  profile,
}: {
  result: SmartResult
  profile: SmartGaitProfile
}) {
  const gait = gaitById(profile.gaitId)
  const fastest = result.splits.length > 0
    ? result.splits.reduce((best, split) => (split.speed > best.speed ? split : best))
    : null

  return <>
    {/* ① 成绩摘要 */}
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
        <dt>赛段计时</dt>
        <dd>{result.splits.length > 0 ? `${result.splits.length} 段` : '未记录'}</dd>
      </div>
      <div>
        <dt>最快赛段</dt>
        <dd>{fastest ? `${fastest.speed} 千米/小时` : '—'}</dd>
      </div>
    </dl>

    {/* ② 跑姿判定 */}
    <p className="gait-dialog__verdict">{profile.verdict}</p>
    <p className="gait-dialog__stance">{profile.stance}</p>

    {/* ③ 示意图 */}
    <div className="gait-dialog__charts">
      <GaitCharts gait={gait} />
    </div>

    {/* 落蹄间隔：每一拍之间的毫秒数 */}
    <ul className="gait-dialog__gaps">
      {profile.touchdownGapMs.map((gap, index) => <li key={index}>
        第 {index + 1} 拍 · {gap} 毫秒
      </li>)}
    </ul>

    {/* ④ 技术要点 */}
    <ul className="gait-dialog__tips">
      {profile.coaching.map(item => <li key={item}><span>{item}</span></li>)}
    </ul>

    <p className="gait-dialog__note">
      落蹄顺序：{gait.footfall.map(beat => beat.map(limb => limbLabel[limb]).join('＋')).join(' → ')}；
      同落方式：{gait.lateral === 'lateral' ? '同侧步' : '对角步'}；
      支撑期占周期 {Math.round(gait.duty * 100)}%；
      步频 {profile.cadence.toFixed(2)} 步/秒，步长 {profile.strideLength.toFixed(2)} 米。
      {profile.note}
      <br />
      跑姿读数由前端按落蹄节奏生成，用于讲解节律与支撑期的关系，不代表这一匹马的实测传感记录。
    </p>
  </>
}
