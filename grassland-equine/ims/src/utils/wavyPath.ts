export interface PathPoint {
  x: number
  y: number
}

/** 生成参考图风格的 S 形波浪路径点 */
export function buildWavyPath(
  width: number,
  height: number,
  waves = 2.2,
  amplitude = 0.22,
  yCenter = 0.5,
): PathPoint[] {
  const points: PathPoint[] = []
  const steps = Math.max(80, Math.floor(width / 6))
  const padX = width * 0.06
  const usable = width - padX * 2

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = padX + t * usable
    const wave = Math.sin(t * Math.PI * waves) * amplitude * height
    const y = height * yCenter + wave
    points.push({ x, y })
  }
  return points
}

export function pointOnWavyPath(points: PathPoint[], t: number): PathPoint {
  if (points.length === 0) return { x: 0, y: 0 }
  if (points.length === 1) return points[0]
  const idx = Math.min(points.length - 1, Math.max(0, t * (points.length - 1)))
  const i = Math.floor(idx)
  const local = idx - i
  if (i >= points.length - 1) return points[points.length - 1]
  const a = points[i]
  const b = points[i + 1]
  return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local }
}

export function computeNebulaSlot(_existingCount: number): number {
  return 0.5
}
