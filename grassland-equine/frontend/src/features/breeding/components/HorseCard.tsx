import { Link } from 'react-router-dom'
import { sceneBeside } from '../catalog'
import { ageLabel, dossierLabel, dossierOf, sexLabel } from '../labels'
import type { Horse } from '../types'

const frame = 'M16 2H384a14 14 0 0 1 14 14v318a14 14 0 0 1-14 14H268a20 20 0 0 0-15.4 7.2l-16.2 19.2A18 18 0 0 1 222.2 382H16a14 14 0 0 1-14-14V16A14 14 0 0 1 16 2Z'

export function HorseCard({ horse, baseName, listSearch }: { horse: Horse, baseName: string, listSearch: string }) {
  const dossier = dossierOf(horse)
  return <article className="hall-card">
    <Link to={`/breeding/horses/${horse.horse_id}`} state={{ list: listSearch }}>
      <span className="hall-card__media">
        <img className="hall-card__base" src={horse.photo} alt="" width="800" height="800" />
        <img className="hall-card__reveal" src={sceneBeside(horse.photo)} alt="" width="800" height="800" />
      </span>
      <svg className="hall-card__frame" viewBox="0 0 400 384" preserveAspectRatio="none" aria-hidden="true">
        <path className="hall-card__stroke" d={frame} />
        <path className="hall-card__stroke hall-card__stroke--hot" d={frame} />
      </svg>
      <span className="hall-card__meta">
        <strong>{horse.name}</strong>
        <span>{horse.horse_id}</span>
        <small>{sexLabel[horse.sex]} · {ageLabel(horse.birth_date)} · {baseName}</small>
        <small>{dossierLabel[dossier]} · 示意图片，不是该编号的实拍</small>
      </span>
    </Link>
  </article>
}
