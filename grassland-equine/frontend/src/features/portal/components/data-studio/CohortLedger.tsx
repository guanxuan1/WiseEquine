import { cohorts, stages } from './data-studio.data'

function LedgerPage({ cohort }: { cohort: (typeof cohorts)[number] }) {
  return <figure className="data-studio__ledger-page" aria-label={cohort.title}>
    <div className="data-studio__sheet">
      <h4>{cohort.title}<span>出生批次追踪</span></h4>
      <div className="data-studio__ledger-body"><table>
        <thead><tr><th scope="col">个体</th>{stages.map(stage => <th scope="col" key={stage}>{stage}</th>)}</tr></thead>
        <tbody>{cohort.horses.map(horse => <tr key={horse.name}><th scope="row">{horse.name}</th>
          {horse.records.map((known, i) => <td key={stages[i]}>
            {known ? <span className="data-studio__recorded" role="img" aria-label="有对应记录">●</span> : '未知'}
          </td>)}
        </tr>)}</tbody>
      </table></div>
      <p className="data-studio__key">样例档案 · 实心点表示有对应记录</p>
    </div>
    <figcaption className="data-studio__ledger-note">{cohort.note}</figcaption>
  </figure>
}

export function CohortLedger({ pinned, offeredOnly }: { pinned: boolean; offeredOnly: boolean }) {
  return <div className="data-studio__plate data-studio__cohort-art">
    {cohorts.map((cohort, index) => <div className="data-studio__ledger-layer" key={cohort.title}
      aria-hidden={pinned && (offeredOnly ? index === 0 : index === 1) ? true : undefined}>
      <LedgerPage cohort={cohort} />
    </div>)}
  </div>
}
