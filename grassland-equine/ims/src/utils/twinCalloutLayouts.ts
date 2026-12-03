import type { DemandSceneType, ExplosionLayer, TwinHotspot } from '@/types/exhibition'

export type TwinCalloutCorner = 'tl' | 'tr' | 'bl' | 'br'

export interface TwinCalloutDef {
  id: string
  corner: TwinCalloutCorner
  title: string
  subtitle?: string
  color: string
  delay?: number
}

const MAX_CALLOUTS = 4

const CORNER_ORDER: TwinCalloutCorner[] = ['tl', 'tr', 'bl', 'br']

export function getTwinCalloutLayout(
  _sceneType: DemandSceneType,
  _hotspot: TwinHotspot,
  count: number,
): TwinCalloutCorner[] {
  return CORNER_ORDER.slice(0, Math.min(count, MAX_CALLOUTS))
}

export function buildTwinCallouts(
  layers: ExplosionLayer[],
  sceneType: DemandSceneType,
  hotspot: TwinHotspot,
  color: string,
): TwinCalloutDef[] {
  const trimmed = layers.slice(0, MAX_CALLOUTS)
  const corners = getTwinCalloutLayout(sceneType, hotspot, trimmed.length)

  return trimmed.map((layer, i) => ({
    id: layer.id,
    corner: corners[i]!,
    title: layer.title,
    subtitle: layer.body,
    color,
    delay: 0.2 + i * 0.14,
  }))
}
