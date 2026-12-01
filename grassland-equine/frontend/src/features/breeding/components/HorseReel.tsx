import { Link } from 'react-router-dom'
import { sexLabel } from '../labels'
import type { Horse } from '../types'

export function HorseReel({ horses }: { horses: Horse[] }) {
  const mid = Math.ceil(horses.length / 2)
  const rows = [horses.slice(0, mid), horses.slice(mid)].filter(row => row.length > 0)

  return <div className="breed-reel">
    {rows.map((row, index) => <div key={row[0]?.horse_id} className={index === 0 ? 'breed-reel__row' : 'breed-reel__row breed-reel__row--back'}>
      <div className="breed-reel__track">
        <ReelSet horses={row} />
        <ReelSet horses={row} hidden />
      </div>
    </div>)}
  </div>
}

function ReelSet({ horses, hidden = false }: { horses: Horse[], hidden?: boolean }) {
  return <ul className="breed-reel__set" aria-hidden={hidden || undefined}>
    {horses.map(horse => <li key={horse.horse_id}>
      <Link to={`/breeding/horses/${horse.horse_id}`} tabIndex={hidden ? -1 : undefined}>
        <img src={horse.photo} alt="" width="480" height="640" />
        <span>
          <strong>{horse.name}</strong>
          <small>{sexLabel[horse.sex]} · {horse.horse_id} · 示意图</small>
        </span>
      </Link>
    </li>)}
  </ul>
}
