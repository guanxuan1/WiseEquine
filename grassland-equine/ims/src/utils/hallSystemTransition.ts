import type { HallSystemColors, HallSystemId } from '@/config/hallSystems'

export interface SystemMorphState {
  progress: number
  fromId: HallSystemId
  toId: HallSystemId
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h.padEnd(6, '0').slice(0, 6)
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${[clamp(r), clamp(g), clamp(b)].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

/** 线性插值两个 hex 颜色 */
export function lerpHex(a: string, b: string, t: number): string {
  const u = Math.max(0, Math.min(1, t))
  const [ar, ag, ab] = parseHex(a)
  const [br, bg, bb] = parseHex(b)
  return toHex(ar + (br - ar) * u, ag + (bg - ag) * u, ab + (bb - ab) * u)
}

function lerpPalette(from: string[], to: string[], t: number): string[] {
  const len = Math.max(from.length, to.length)
  const out: string[] = []
  for (let i = 0; i < len; i++) {
    const a = from[i % from.length]!
    const b = to[i % to.length]!
    out.push(lerpHex(a, b, t))
  }
  return out
}

/** 插值两套大厅配色 */
export function mixHallColors(
  from: HallSystemColors,
  to: HallSystemColors,
  t: number,
): HallSystemColors {
  const u = Math.max(0, Math.min(1, t))
  return {
    demandNode: lerpPalette(from.demandNode, to.demandNode, u),
    supplyNode: lerpPalette(from.supplyNode, to.supplyNode, u),
    demandAmbient: lerpPalette(from.demandAmbient, to.demandAmbient, u),
    supplyAmbient: lerpPalette(from.supplyAmbient, to.supplyAmbient, u),
    demandGlow: lerpHex(from.demandGlow, to.demandGlow, u),
    supplyGlow: lerpHex(from.supplyGlow, to.supplyGlow, u),
  }
}

/** 节点侧别错峰：demand 稍早，supply 稍晚 */
export function staggerMorphT(
  progress: number,
  side: 'demand' | 'supply',
  index: number,
): number {
  const sideBias = side === 'demand' ? 0 : 0.12
  const indexBias = (index % 12) * 0.012
  const local = (progress - sideBias - indexBias) / Math.max(0.001, 1 - sideBias - indexBias)
  return Math.max(0, Math.min(1, local))
}

/**
 * 星云整簇汇聚/展开：
 * offsetFactor 0→1→0（两端在位，中间最大向中心汇聚）
 */
export function clusterTravelT(progress: number): {
  converge: number
  expand: number
  offsetFactor: number
} {
  const p = Math.max(0, Math.min(1, progress))
  const offsetFactor = Math.sin(p * Math.PI)
  return {
    converge: p < 0.5 ? p * 2 : 1,
    expand: p < 0.5 ? 0 : (p - 0.5) * 2,
    offsetFactor,
  }
}

/** morph 进度 0→1（smootherstep） */
export function animateMorphProgress(
  durationMs: number,
  onUpdate: (progress: number) => void,
): Promise<void> {
  return new Promise((resolve) => {
    onUpdate(0)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = t * t * t * (t * (t * 6 - 15) + 10)
      onUpdate(eased)
      if (t < 1) requestAnimationFrame(step)
      else {
        onUpdate(1)
        resolve()
      }
    }
    requestAnimationFrame(step)
  })
}

/** @deprecated 保留兼容；切换动画已改为 morph */
export function animateGraphOpacity(
  from: number,
  to: number,
  durationMs: number,
  onUpdate: (value: number) => void,
): Promise<void> {
  return new Promise((resolve) => {
    onUpdate(from)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = t * t * t * (t * (t * 6 - 15) + 10)
      onUpdate(from + (to - from) * eased)
      if (t < 1) requestAnimationFrame(step)
      else {
        onUpdate(to)
        resolve()
      }
    }
    requestAnimationFrame(step)
  })
}
