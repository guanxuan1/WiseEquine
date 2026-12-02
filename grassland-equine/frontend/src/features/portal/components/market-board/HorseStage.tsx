export function HorseStage({
  photo,
  alt,
  playing = false,
  hero = false,
}: {
  photo: string
  alt: string
  playing?: boolean
  hero?: boolean
}) {
  return <div className={hero ? 'market-stage market-stage--hero' : 'market-stage'} data-playing={playing ? '' : undefined}>
    <img className="market-stage__photo" src={photo} alt={alt} width="640" height="400" />
    <svg className="market-gait" viewBox="0 0 180 100" aria-hidden="true">
      <path className="market-gait__ground" d="M6 94h168" />
      <g className="market-gait__horse">
        <path className="market-gait__tail" d="M36 50c-16 2-22 20-10 30" />
        <ellipse className="market-gait__body" cx="74" cy="60" rx="36" ry="15" />
        <path className="market-gait__neck" d="M102 54c8-8 18-16 28-20" />
        <ellipse className="market-gait__body" cx="138" cy="34" rx="16" ry="8" transform="rotate(-22 138 34)" />
        <path className="market-gait__ear" d="M128 24l-1-8 8 6z" />
        <g className="market-gait__leg market-gait__leg--near"><path d="M56 70l-10 22" /></g>
        <g className="market-gait__leg market-gait__leg--off"><path d="M72 72l8 20" /></g>
        <g className="market-gait__leg market-gait__leg--off"><path d="M98 70l-4 22" /></g>
        <g className="market-gait__leg market-gait__leg--near"><path d="M112 68l12 24" /></g>
      </g>
    </svg>
  </div>
}
