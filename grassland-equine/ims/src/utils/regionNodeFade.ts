import { hashSeed } from '@/utils/signedNebulaLayout'

export const REGION_NODE_FADE_MS = 1100
const MAX_STAGGER = 0.42

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`
}

/** 节点颜色向黑色过渡 */
export function mixColorToBlack(color: string, t: number): string {
  const amount = Math.max(0, Math.min(1, t))
  if (amount <= 0) return color
  if (amount >= 1) return '#050505'
  const [r, g, b] = parseHex(color.startsWith('#') ? color : '#55efc4')
  return toHex(r * (1 - amount), g * (1 - amount), b * (1 - amount))
}

/** 非魏县 OPC 节点在区域切换时的渐隐进度 0=全显 1=全隐 */
export function computeSupplyRegionFade(
  nodeId: string,
  regionMode: 'local' | 'national',
  time: number,
  fadeStart: number,
): number {
  const elapsed = Math.max(0, time - fadeStart)
  const raw = Math.min(1, elapsed / REGION_NODE_FADE_MS)
  const globalFade = regionMode === 'local' ? raw : 1 - raw
  const stagger = hashSeed(`${nodeId}-region-fade`) * MAX_STAGGER
  const span = Math.max(0.12, 1 - stagger)
  const nodeRaw = Math.min(1, Math.max(0, (globalFade - stagger) / span))
  return easeOutCubic(nodeRaw)
}
