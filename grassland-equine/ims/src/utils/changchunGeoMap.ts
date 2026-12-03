/** 魏县产业片区 GeoJSON 地图投影与落点坐标 */

export const MAP_VIEWBOX = { width: 880, height: 480 }
export const MAP_PADDING = 20

/** 服务地图展示片区（世界工厂 / 电商园 / 东部产业 / 梨乡文旅） */
export const CHANGCHUN_SERVICE_DISTRICTS = [
  '世界工厂园区',
  '电商园区',
  '东部产业区',
  '梨乡文旅',
] as const

/** 地图展示的产业片区 */
export const CHANGCHUN_DISPLAY_DISTRICTS = [...CHANGCHUN_SERVICE_DISTRICTS] as const

/** 服务地图固定投影视口 — 魏县白膜覆盖范围 */
export const CHANGCHUN_SERVICE_MAP_BOUNDS: MapBounds = {
  minLng: 114.9108,
  maxLng: 114.9532,
  minLat: 36.348,
  maxLat: 36.3691,
}

export type ChangchunDistrictName = (typeof CHANGCHUN_DISPLAY_DISTRICTS)[number]

/** @deprecated use CHANGCHUN_DISPLAY_DISTRICTS */
export const CHANGCHUN_URBAN_DISTRICTS = CHANGCHUN_DISPLAY_DISTRICTS

export interface MapBounds {
  minLng: number
  maxLng: number
  minLat: number
  maxLat: number
}

/** 由 GeoJSON 实际范围推算（与 computeMapBounds 结果一致，供首屏 fallback） */
export const CHANGCHUN_URBAN_BOUNDS: MapBounds = CHANGCHUN_SERVICE_MAP_BOUNDS

export interface GeoFeatureProperties {
  adcode: number
  name: string
  center?: [number, number]
  centroid?: [number, number]
}

export interface GeoFeature {
  type: 'Feature'
  properties: GeoFeatureProperties
  geometry: {
    type: 'MultiPolygon' | 'Polygon'
    coordinates: number[][][][] | number[][][]
  }
}

export interface GeoFeatureCollection {
  type: 'FeatureCollection'
  features: GeoFeature[]
}

export interface ProjectedPoint {
  x: number
  y: number
}

export interface ProjectedDistrict {
  name: string
  adcode: number
  path: string
  label: ProjectedPoint
}

/** 功能片区（园区内节点，用手动坐标标注） */
export const CHANGCHUN_FUNCTIONAL_ZONES: Record<
  string,
  { label: string; lng: number; lat: number }
> = {
  gaoxin: { label: '电商园区', lng: 114.9426, lat: 36.3532 },
  jingyue: { label: '梨乡文旅', lng: 114.9215, lat: 36.3638 },
}

/** OPC 常用落点 — 魏县园区 / 镇区 */
export const CHANGCHUN_POI: Record<
  string,
  { label: string; lng: number; lat: number }
> = {
  factory: { label: '世界工厂园区', lng: 114.9215, lat: 36.3532 },
  ecom: { label: '电商园区', lng: 114.9426, lat: 36.3532 },
  east: { label: '东部产业区', lng: 114.9426, lat: 36.3638 },
  tour: { label: '梨乡文旅', lng: 114.9215, lat: 36.3638 },
  weicheng: { label: '魏城镇', lng: 114.932, lat: 36.359 },
  dezheng: { label: '德政镇', lng: 114.918, lat: 36.351 },
  nanguan: { label: '世界工厂园区', lng: 114.9215, lat: 36.3532 },
  kuancheng: { label: '德政镇', lng: 114.918, lat: 36.351 },
  chaoyang: { label: '东部产业区', lng: 114.9426, lat: 36.3638 },
  erdao: { label: '魏城镇', lng: 114.932, lat: 36.359 },
  luyuan: { label: '魏城镇', lng: 114.932, lat: 36.359 },
  gaoxin: { label: '电商园区', lng: 114.9426, lat: 36.3532 },
  jingyue: { label: '梨乡文旅', lng: 114.9215, lat: 36.3638 },
  shizheng: { label: '县政务中心', lng: 114.934, lat: 36.36 },
  chuanmei: { label: '梨乡传媒中心', lng: 114.925, lat: 36.365 },
}

let activeMapBounds: MapBounds = CHANGCHUN_URBAN_BOUNDS

export function setActiveMapBounds(bounds: MapBounds): void {
  activeMapBounds = bounds
}

export function getActiveMapBounds(): MapBounds {
  return activeMapBounds
}

function walkCoordinates(coords: unknown, bounds: MapBounds): void {
  if (!Array.isArray(coords)) return
  if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
    bounds.minLng = Math.min(bounds.minLng, coords[0])
    bounds.maxLng = Math.max(bounds.maxLng, coords[0])
    bounds.minLat = Math.min(bounds.minLat, coords[1])
    bounds.maxLat = Math.max(bounds.maxLat, coords[1])
    return
  }
  for (const c of coords) walkCoordinates(c, bounds)
}

export function computeFeatureBounds(feature: GeoFeature): MapBounds {
  const bounds: MapBounds = {
    minLng: Infinity,
    maxLng: -Infinity,
    minLat: Infinity,
    maxLat: -Infinity,
  }
  walkCoordinates(feature.geometry.coordinates, bounds)
  return bounds
}

/** 服务地图投影视口 — 由 GeoJSON 实际范围推算 */
export function computeMapBounds(
  geo: GeoFeatureCollection,
  paddingRatio = 0.02,
): MapBounds {
  const bounds: MapBounds = {
    minLng: Infinity,
    maxLng: -Infinity,
    minLat: Infinity,
    maxLat: -Infinity,
  }

  for (const feature of geo.features) {
    const fb = computeFeatureBounds(feature)
    bounds.minLng = Math.min(bounds.minLng, fb.minLng)
    bounds.maxLng = Math.max(bounds.maxLng, fb.maxLng)
    bounds.minLat = Math.min(bounds.minLat, fb.minLat)
    bounds.maxLat = Math.max(bounds.maxLat, fb.maxLat)
  }

  if (!Number.isFinite(bounds.minLng)) return CHANGCHUN_SERVICE_MAP_BOUNDS

  const lngPad = (bounds.maxLng - bounds.minLng) * paddingRatio
  const latPad = (bounds.maxLat - bounds.minLat) * paddingRatio
  return {
    minLng: bounds.minLng - lngPad,
    maxLng: bounds.maxLng + lngPad,
    minLat: bounds.minLat - latPad,
    maxLat: bounds.maxLat + latPad,
  }
}

export function projectLngLat(
  lng: number,
  lat: number,
  bounds: MapBounds = getActiveMapBounds(),
  width = MAP_VIEWBOX.width,
  height = MAP_VIEWBOX.height,
  padding = MAP_PADDING,
): ProjectedPoint {
  const innerW = width - padding * 2
  const innerH = height - padding * 2
  const lngSpan = bounds.maxLng - bounds.minLng || 1
  const latSpan = bounds.maxLat - bounds.minLat || 1
  const x = padding + ((lng - bounds.minLng) / lngSpan) * innerW
  const y = padding + ((bounds.maxLat - lat) / latSpan) * innerH
  return { x, y }
}

export function projectToPercent(
  lng: number,
  lat: number,
  bounds: MapBounds = getActiveMapBounds(),
): { x: number; y: number } {
  const p = projectLngLat(lng, lat, bounds)
  return {
    x: Math.round((p.x / MAP_VIEWBOX.width) * 1000) / 10,
    y: Math.round((p.y / MAP_VIEWBOX.height) * 1000) / 10,
  }
}

function ringToPath(
  ring: number[][],
  project: (lng: number, lat: number) => ProjectedPoint,
): string {
  if (ring.length < 3) return ''
  return (
    ring
      .map((coord, i) => {
        const { x, y } = project(coord[0], coord[1])
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ') + ' Z'
  )
}

function geometryToPaths(
  geometry: GeoFeature['geometry'],
  project: (lng: number, lat: number) => ProjectedPoint,
): string[] {
  if (geometry.type === 'Polygon') {
    const rings = geometry.coordinates as number[][][]
    return rings.map((ring) => ringToPath(ring, project)).filter(Boolean)
  }
  const polys = geometry.coordinates as number[][][][]
  return polys.flatMap((poly) => poly.map((ring) => ringToPath(ring, project))).filter(Boolean)
}

/** 渲染 GeoJSON 中全部区县 */
export function buildDistrictLayers(
  geo: GeoFeatureCollection,
  bounds: MapBounds = getActiveMapBounds(),
): ProjectedDistrict[] {
  const project = (lng: number, lat: number) => projectLngLat(lng, lat, bounds)

  return geo.features.map((feature) => {
    const paths = geometryToPaths(feature.geometry, project)
    const center = feature.properties.center ?? feature.properties.centroid
    const label = center
      ? project(center[0], center[1])
      : project((bounds.minLng + bounds.maxLng) / 2, (bounds.minLat + bounds.maxLat) / 2)

    return {
      name: feature.properties.name,
      adcode: feature.properties.adcode,
      path: paths.join(' '),
      label,
    }
  })
}

/** @deprecated use buildDistrictLayers */
export function buildUrbanDistrictLayers(
  geo: GeoFeatureCollection,
  bounds: MapBounds = getActiveMapBounds(),
  districtNames: readonly string[] = CHANGCHUN_SERVICE_DISTRICTS,
): ProjectedDistrict[] {
  const all = buildDistrictLayers(geo, bounds)
  if (districtNames.length === 0) return all
  const names = new Set(districtNames)
  return all.filter((d) => names.has(d.name))
}

export function buildUrbanOutlinePath(layers: ProjectedDistrict[]): string {
  return layers.map((d) => d.path).join(' ')
}

export function buildDistrictMeshLines(
  layers: ProjectedDistrict[],
  bounds: MapBounds = getActiveMapBounds(),
): string[] {
  const byName = new Map(layers.map((d) => [d.name, d.label]))
  const edges: [string, string][] = [
    ['世界工厂园区', '电商园区'],
    ['电商园区', '东部产业区'],
    ['东部产业区', '梨乡文旅'],
    ['梨乡文旅', '世界工厂园区'],
  ]

  const lines: string[] = []
  for (const [a, b] of edges) {
    const p1 = byName.get(a)
    const p2 = byName.get(b)
    if (!p1 || !p2) continue
    const mx = (p1.x + p2.x) / 2
    const my = (p1.y + p2.y) / 2
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const cx = mx - dy * 0.1
    const cy = my + dx * 0.1
    lines.push(
      `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    )
  }

  for (const zone of Object.values(CHANGCHUN_FUNCTIONAL_ZONES)) {
    const zp = projectLngLat(zone.lng, zone.lat, bounds)
    const anchor = byName.get(zone.label)
    if (anchor) {
      lines.push(
        `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)} L ${zp.x.toFixed(1)} ${zp.y.toFixed(1)}`,
      )
    }
  }

  return lines
}

export function resolveServiceMapPosition(
  node: { x?: number; y?: number; lng?: number; lat?: number; poiKey?: string },
  bounds: MapBounds = getActiveMapBounds(),
): { x: number; y: number } {
  if (node.lng != null && node.lat != null) {
    return projectToPercent(node.lng, node.lat, bounds)
  }
  if (node.poiKey && CHANGCHUN_POI[node.poiKey]) {
    const poi = CHANGCHUN_POI[node.poiKey]
    return projectToPercent(poi.lng, poi.lat, bounds)
  }
  return { x: node.x ?? 50, y: node.y ?? 50 }
}

const PIN_OFFSETS = [
  { x: 0, y: 0 },
  { x: -6, y: -5 },
  { x: 6, y: -5 },
  { x: -6, y: 5 },
  { x: 6, y: 5 },
  { x: 0, y: -7 },
  { x: 0, y: 7 },
  { x: -8, y: 0 },
  { x: 8, y: 0 },
]

/** 落点过近时自动错开，避免针脚与区名叠在一起 */
export function spreadServiceMapPositions(
  nodes: { id: string; x: number; y: number }[],
  minGap = 6.5,
): Map<string, { x: number; y: number }> {
  const placed: { x: number; y: number }[] = []
  const result = new Map<string, { x: number; y: number }>()

  for (const node of nodes) {
    let chosen = { x: node.x, y: node.y }
    for (const off of PIN_OFFSETS) {
      const candidate = {
        x: Math.min(94, Math.max(6, node.x + off.x)),
        y: Math.min(92, Math.max(8, node.y + off.y)),
      }
      const crowded = placed.some(
        (p) => Math.hypot(p.x - candidate.x, p.y - candidate.y) < minGap,
      )
      if (!crowded) {
        chosen = candidate
        break
      }
    }
    placed.push(chosen)
    result.set(node.id, chosen)
  }

  return result
}
