import { MAP_VIEWBOX } from '@/utils/changchunGeoMap'
import { useChangchunGeoMap } from './useChangchunGeoMap'

interface CityWireframeMapProps {
  geo?: ReturnType<typeof useChangchunGeoMap>
  compact?: boolean
}

const DISTRICT_TINT: Record<string, string> = {
  世界工厂园区: '#0c1929',
  电商园区: '#0a1628',
  东部产业区: '#0d1a2e',
  梨乡文旅: '#0b1826',
}

/** 魏县产业片区 GeoJSON 底图 */
export function CityWireframeMap({ geo: geoProp, compact = false }: CityWireframeMapProps = {}) {
  const geoLocal = useChangchunGeoMap()
  const geo = geoProp ?? geoLocal

  return (
    <svg
      viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
      className="absolute inset-0 h-full w-full select-none"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="cc-map-bg" cx="50%" cy="50%" r="75%">
          <stop offset="0%" stopColor="#0f2744" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#020408" stopOpacity="1" />
        </radialGradient>
        <filter id="cc-outline-glow">
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="#030508" />
      <rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="url(#cc-map-bg)" />

      {!geo ? (
        <g opacity="0.5">
          <text
            x={MAP_VIEWBOX.width / 2}
            y={MAP_VIEWBOX.height / 2}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            加载魏县产业片区…
          </text>
        </g>
      ) : (
        <>
          {geo.districts.map((d) => (
            <path
              key={`fill-${d.adcode}`}
              d={d.path}
              fill={DISTRICT_TINT[d.name] ?? '#0a1220'}
              fillOpacity="0.9"
              stroke="transparent"
            />
          ))}

          {geo.districts.map((d) => (
            <g key={d.adcode}>
              <path
                d={d.path}
                fill="transparent"
                stroke="#38bdf8"
                strokeOpacity="0.5"
                strokeWidth="0.9"
                strokeLinejoin="round"
                filter="url(#cc-outline-glow)"
              />
              <text
                x={d.label.x}
                y={d.label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#e2e8f0"
                fillOpacity="0.6"
                fontSize={compact ? '8' : '9'}
                fontFamily="system-ui, 'Microsoft YaHei', sans-serif"
              >
                {d.name}
              </text>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
