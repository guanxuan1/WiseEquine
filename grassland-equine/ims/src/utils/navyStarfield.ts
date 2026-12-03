function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

type Dust = { x: number; y: number; a: number }
type GlowStar = {
  x: number
  y: number
  r: number
  phase: number
  speed: number
  rgb: [number, number, number]
  base: number
}

function makeDust(count: number, salt: number): Dust[] {
  const out: Dust[] = []
  for (let i = 0; i < count; i++) {
    out.push({
      x: hash(i * 5 + 1 + salt),
      y: hash(i * 5 + 2 + salt),
      a: 0.12 + hash(i * 5 + 3 + salt) * 0.28,
    })
  }
  return out
}

function starRgb(i: number, salt: number): [number, number, number] {
  const k = hash(i * 9 + salt)
  if (k < 0.12) return [255, 228, 196]
  if (k < 0.45) return [186, 214, 255]
  if (k < 0.78) return [226, 238, 255]
  return [255, 255, 255]
}

function makeGlows(count: number, salt: number): GlowStar[] {
  const out: GlowStar[] = []
  for (let i = 0; i < count; i++) {
    const roll = hash(i * 11 + salt)
    out.push({
      x: hash(i * 11 + 1 + salt),
      y: hash(i * 11 + 2 + salt) ** 1.15,
      r: 0.35 + roll ** 2.4 * 1.8,
      phase: hash(i * 11 + 4 + salt) * Math.PI * 2,
      speed: 0.18 + hash(i * 11 + 5 + salt) * 0.55,
      rgb: starRgb(i, salt),
      base: 0.35 + hash(i * 11 + 7 + salt) * 0.4,
    })
  }
  return out
}

const DUST = makeDust(320, 3)
const GLOWS = makeGlows(56, 21)
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
  x: hash(i * 13 + 2),
  y: 0.18 + hash(i * 13 + 3) * 0.55,
  rx: 0.22 + hash(i * 13 + 4) * 0.38,
  ry: 0.12 + hash(i * 13 + 5) * 0.22,
  a: 0.045 + hash(i * 13 + 6) * 0.05,
  hue: hash(i * 13 + 7) < 0.4 ? '28, 72, 128' : hash(i * 13 + 7) < 0.75 ? '18, 48, 92' : '42, 38, 88',
}))

function dither(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const step = Math.max(2, Math.floor(Math.min(w, h) / 180))
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const p = (y * w + x) * 4
      const n = (hash(p * 0.13) - 0.5) * 10
      d[p] = Math.max(0, Math.min(255, d[p] + n))
      d[p + 1] = Math.max(0, Math.min(255, d[p + 1] + n))
      d[p + 2] = Math.max(0, Math.min(255, d[p + 2] + n * 0.85))
    }
  }
  ctx.putImageData(img, 0, 0)
}

function paintAtmosphere(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#070d18')
  sky.addColorStop(0.28, '#0a1426')
  sky.addColorStop(0.58, '#0c1a32')
  sky.addColorStop(0.82, '#101e38')
  sky.addColorStop(1, '#0a1528')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.translate(w * 0.42, h * 0.38)
  ctx.rotate(-0.42)
  const band = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * 0.62)
  band.addColorStop(0, 'rgba(120, 150, 190, 0.07)')
  band.addColorStop(0.35, 'rgba(70, 100, 150, 0.045)')
  band.addColorStop(1, 'transparent')
  ctx.fillStyle = band
  ctx.beginPath()
  ctx.ellipse(0, 0, w * 0.72, h * 0.16, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  for (const c of CLOUDS) {
    const g = ctx.createRadialGradient(c.x * w, c.y * h, 0, c.x * w, c.y * h, Math.max(w, h) * c.rx)
    g.addColorStop(0, `rgba(${c.hue}, ${c.a})`)
    g.addColorStop(0.55, `rgba(${c.hue}, ${c.a * 0.4})`)
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(c.x * w, c.y * h, w * c.rx, h * c.ry, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  const lift = ctx.createRadialGradient(w * 0.5, h * 1.05, 0, w * 0.5, h * 1.05, h * 0.7)
  lift.addColorStop(0, 'rgba(36, 78, 118, 0.16)')
  lift.addColorStop(1, 'transparent')
  ctx.fillStyle = lift
  ctx.fillRect(0, 0, w, h)
}

function twinkle(t: number, s: GlowStar, staticMode: boolean) {
  if (staticMode) return s.base + 0.2
  return s.base + 0.22 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase))
}

function paintGlowStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number,
  rgb: [number, number, number],
) {
  const bloom = r * (3.6 + r)
  const g = ctx.createRadialGradient(x, y, 0, x, y, bloom)
  g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(1, a * 0.95)})`)
  g.addColorStop(0.16, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * 0.28})`)
  g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, bloom, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = `rgba(255,255,255,${Math.min(1, a * 0.9)})`
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0.35, r * 0.45), 0, Math.PI * 2)
  ctx.fill()
}

const atmoCache = { w: 0, h: 0, canvas: null as HTMLCanvasElement | null }

function getAtmosphere(w: number, h: number) {
  if (atmoCache.canvas && atmoCache.w === w && atmoCache.h === h) return atmoCache.canvas
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(w))
  canvas.height = Math.max(1, Math.floor(h))
  const c = canvas.getContext('2d')
  if (c) paintAtmosphere(c, canvas.width, canvas.height)
  atmoCache.w = w
  atmoCache.h = h
  atmoCache.canvas = canvas
  return canvas
}

/** 暗蓝夜空：雾气 + 银河 + 细星，避免硬色块 */
export function drawNavyStarfield(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeMs: number,
  staticMode = false,
) {
  ctx.drawImage(getAtmosphere(w, h), 0, 0, w, h)

  const t = timeMs * 0.001
  ctx.fillStyle = '#d7e7ff'
  for (const d of DUST) {
    ctx.globalAlpha = d.a * (staticMode ? 0.7 : 0.55 + 0.25 * Math.sin(t * 0.35 + d.x * 12))
    ctx.fillRect(d.x * w, d.y * h, 1, 1)
  }
  ctx.globalAlpha = 1

  for (const s of GLOWS) {
    paintGlowStar(ctx, s.x * w, s.y * h, s.r, twinkle(t, s, staticMode), s.rgb)
  }
}

/** 三维天穹贴图：深空渐变 + 雾带 + 抖动去色带 */
export function paintNightSkyTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#070c16')
  g.addColorStop(0.32, '#0a1324')
  g.addColorStop(0.48, '#101c34')
  g.addColorStop(0.52, '#15253f')
  g.addColorStop(0.58, '#101c32')
  g.addColorStop(1, '#070b14')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.translate(w * 0.5, h * 0.5)
  ctx.rotate(0.18)
  const band = ctx.createLinearGradient(0, -h * 0.08, 0, h * 0.08)
  band.addColorStop(0, 'transparent')
  band.addColorStop(0.5, 'rgba(96, 128, 168, 0.09)')
  band.addColorStop(1, 'transparent')
  ctx.fillStyle = band
  ctx.fillRect(-w, -h * 0.12, w * 2, h * 0.24)
  ctx.restore()

  for (let i = 0; i < 8; i++) {
    const cx = hash(i * 17 + 2) * w
    const cy = (0.22 + hash(i * 17 + 4) * 0.56) * h
    const r = (0.12 + hash(i * 17 + 6) * 0.2) * Math.max(w, h)
    const c = hash(i) < 0.5 ? '32, 64, 112' : '48, 42, 96'
    const ng = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    ng.addColorStop(0, `rgba(${c}, 0.07)`)
    ng.addColorStop(1, 'transparent')
    ctx.fillStyle = ng
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  dither(ctx, w, h)
}
