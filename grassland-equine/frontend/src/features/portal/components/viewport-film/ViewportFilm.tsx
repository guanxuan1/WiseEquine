import { useViewportFilm } from './useViewportFilm'
import './viewport-film.css'

interface ViewportFilmProps {
  src: string | null
  poster: string
  alt: string
  priority?: boolean
  onAir?: boolean
  title?: string
  captions?: string | null
}

function FilmSurface({ src, poster, alt, priority, onAir = true, title, captions }: ViewportFilmProps) {
  const { frame, player, status, attached } = useViewportFilm(src, onAir)

  return <div className={'viewport-film' + (onAir && status === 'playing' ? ' is-ready' : '')} ref={frame}>
    <img className="film-still" src={poster} alt={alt} loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'} />
    {src && status !== 'failed' && <video ref={player} className="film-footage" muted loop playsInline
      aria-hidden="true" tabIndex={-1} preload="none" disablePictureInPicture aria-label={title}>
      {attached && captions && <track kind="captions" src={captions} srcLang="zh" label="中文" default />}
    </video>}
  </div>
}

export function ViewportFilm(props: ViewportFilmProps) {
  return <FilmSurface key={props.src ?? ''} {...props} />
}
