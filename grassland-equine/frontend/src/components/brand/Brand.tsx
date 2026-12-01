import { Link } from 'react-router-dom'
import './brand.css'

export function Brand() {
  return <Link className="brand" to="/" aria-label="内蒙古马业，门户首页">
    <img src="/horse-mark.svg" alt="" width="48" height="40" />
    <span><strong>内蒙古马业</strong><small lang="en">INNER MONGOLIA EQUINE</small></span>
  </Link>
}
