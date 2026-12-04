import { useState } from 'react'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { GaitCharts } from '../../features/breeding/gait/GaitCharts'
import { gaits, gaitById, limbLabel, touchdownGaps } from '../../features/breeding/gait/gait.data'
import type { GaitId } from '../../features/breeding/gait/gait.data'

export default function GaitPage() {
  const [activeId, setActiveId] = useState<GaitId>('pace')
  const gait = gaitById(activeId)
  const gaps = touchdownGaps(gait)

  return <BreedingFrame
    title="跑姿分析"
    description="对照步态分类、蹄序与支撑期，讲解如何从落蹄节奏读出跑姿。"
    crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '跑姿分析' }]}>
    <header className="breed-pagehead">
      <div>
        <h1>跑姿分析</h1>
        <p>同样是一匹马，跑姿不同，落蹄的拍数和蹄序就不同。先分清步态，再谈成绩。</p>
      </div>
      <p className="breed-status">演示数据 / 前端生成</p>
    </header>

    {/* 步态速查：常步、快步、跑步、顺马、袭步。 */}
    <section className="breed-section" aria-labelledby="gait-taxonomy-title">
      <div className="breed-section__head">
        <h2 id="gait-taxonomy-title">五种常见跑姿</h2>
        <span className="breed-note">拍数指一个步周期内落蹄的节拍数。</span>
      </div>
      <ul className="gait-tabs" role="tablist" aria-label="跑姿分类">
        {gaits.map(item => <li key={item.id} role="none">
          <button type="button" role="tab" id={`gait-tab-${item.id}`}
            aria-selected={item.id === activeId}
            aria-controls="gait-panel"
            className="gait-tab"
            onClick={() => setActiveId(item.id)}>
            <span className="gait-tab-label">{item.label}</span>
            <span className="gait-tab-english" lang="en">{item.english}</span>
            <span className="gait-tab-beats">{item.beats} 拍</span>
          </button>
        </li>)}
      </ul>

      <div id="gait-panel" role="tabpanel" aria-labelledby={`gait-tab-${activeId}`} className="gait-panel">
        <div className="gait-panel__head">
          <h3>{gait.label}<span lang="en">{gait.english}</span></h3>
          <p className="gait-verdict">{gait.verdict}</p>
        </div>
        <p className="gait-note">{gait.note}</p>

        <GaitCharts gait={gait} />

        <dl className="gait-figures">
          <div>
            <dt>落蹄顺序</dt>
            <dd>{gait.footfall.map(beat => beat.map(limb => limbLabel[limb]).join('＋')).join(' → ')}</dd>
          </div>
          <div>
            <dt>同落方式</dt>
            <dd>{gait.lateral === 'lateral' ? '同侧步' : '对角步'}</dd>
          </div>
          <div>
            <dt>支撑期占周期</dt>
            <dd>{Math.round(gait.duty * 100)}%</dd>
          </div>
          <div>
            <dt>示例步频</dt>
            <dd>{gait.cadence.toFixed(2)} 步/秒</dd>
          </div>
          <div>
            <dt>示例步长</dt>
            <dd>{gait.strideLength.toFixed(2)} 米</dd>
          </div>
          <div>
            <dt>落蹄间隔</dt>
            <dd>{gaps.map(gap => Math.round((gap / gait.cadence) * 1000)).join(' / ')} 毫秒</dd>
          </div>
        </dl>
      </div>
    </section>

    {/* 顺马与快步的差别：这正是走马比赛要看的。 */}
    <section className="breed-section" aria-labelledby="gait-contrast-title">
      <div className="breed-section__head">
        <h2 id="gait-contrast-title">顺马和快步差在哪</h2>
        <span className="breed-note">两者都是两拍，区别在同一拍里落地的是哪两蹄。</span>
      </div>
      <table className="breed-table">
        <caption>对照同侧步与对角步的落地组合</caption>
        <thead>
          <tr>
            <th scope="col">跑姿</th>
            <th scope="col">第一拍</th>
            <th scope="col">第二拍</th>
            <th scope="col">同落方式</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">快步</th>
            <td>前左 + 后右</td>
            <td>前右 + 后左</td>
            <td>对角步：斜对角两蹄同时落地</td>
          </tr>
          <tr>
            <th scope="row">顺马</th>
            <td>前左 + 后左</td>
            <td>前右 + 后右</td>
            <td>同侧步：同一侧前后肢同时落地</td>
          </tr>
        </tbody>
      </table>
      <p className="breed-note gait-footnote">
        走马比赛要求全程保持走姿，一旦改为奔跑，裁判要按规则判定。因此记录时要同时写下
        拍数、同落方式和落蹄间隔，不能只写「跑得快」。
      </p>
    </section>

    <section className="breed-section" aria-labelledby="gait-record-title">
      <div className="breed-section__head">
        <h2 id="gait-record-title">记录跑姿要留下什么</h2>
      </div>
      <ul className="gait-checklist">
        <li><b>马匹个体</b><span>统一编号与本次测量的马对应，不用名字代替编号。</span></li>
        <li><b>传感器位置</b><span>蹄部或肢段的佩戴位置随片段保存，换位置后波形不再可比。</span></li>
        <li><b>步态与地面</b><span>记录当次跑姿与地面条件，硬地与草地读出的节律并不相同。</span></li>
        <li><b>时间基准</b><span>影像帧与传感器信号要能对齐到同一时刻，否则落蹄时刻无法核对。</span></li>
        <li><b>采样与缺失</b><span>写明采样率、各趟起止区间和缺失采样，便于复核。</span></li>
      </ul>
      <p className="breed-note gait-footnote">
        页面上的信号由前端生成，用于讲解节律与支撑期的关系，不代表任何一匹马的实测结果。
      </p>
    </section>
  </BreedingFrame>
}
