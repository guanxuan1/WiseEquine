import {
  getNodeBreathScale,
  getNodeGlowAlpha,
  type BipartiteNode,
} from '@/utils/bipartiteNeuralLayout'
import { NODE_RADIUS_MIN, NODE_RADIUS_MAX } from '@/utils/graphRelations'
import { mixColorToBlack } from '@/utils/regionNodeFade'

/** 与首页 OPC 供给侧节点相同的绘制逻辑 */
export function drawNeuronParticle(
  ctx: CanvasRenderingContext2D,
  node: BipartiteNode,
  time: number,
  alphaScale: number,
  active: boolean,
  lite = false,
  linkedHighlight = false,
  fadeToBlack = 0,
  selectedHighlight = false,
  matchGlow = false,
) {
  const breath = getNodeBreathScale(node, time)
  const glowPulse = getNodeGlowAlpha(node, time)
  const sizeT = Math.min(1, (node.radius - NODE_RADIUS_MIN) / (NODE_RADIUS_MAX - NODE_RADIUS_MIN))
  const sizeCurve = Math.pow(sizeT, 0.62)
  const visualR = node.radius * breath

  const coreR = Math.max(
    1.4,
    visualR *
      (selectedHighlight
        ? 0.52
        : linkedHighlight
          ? 0.28
          : matchGlow
            ? 0.22 + sizeCurve * 0.42
            : 0.18 + sizeCurve * 0.38),
  )
  const haloR = visualR * (1.15 + sizeCurve * 1.7)
  let urgentFlash = 1
  if (node.urgent && active) {
    urgentFlash = 0.88 + Math.abs(Math.sin(time * 0.008 + node.pulse)) * 0.12
  }

  const fadeAlpha = fadeToBlack > 0 ? Math.max(0, 1 - fadeToBlack * 0.98) : 1
  const drawColor = fadeToBlack > 0 ? mixColorToBlack(node.color, fadeToBlack) : node.color
  const effectiveAlpha = alphaScale * fadeAlpha
  const dimmed = !active && !selectedHighlight && !linkedHighlight && !matchGlow
  const microGlow = lite && !dimmed && !selectedHighlight && !linkedHighlight && !matchGlow

  const nebulaLayers = selectedHighlight
    ? ([
        [5.4, 0.22],
        [3.8, 0.38],
        [2.6, 0.54],
        [1.5, 0.72],
      ] as const)
    : linkedHighlight
      ? ([
          [4.8, 0.18],
          [3.4, 0.3],
          [2.3, 0.46],
          [1.35, 0.64],
        ] as const)
      : matchGlow
        ? ([
            [4.0, 0.2],
            [2.8, 0.32],
            [1.8, 0.44],
          ] as const)
      : dimmed
        ? ([
            [2.6, 0.08],
            [1.6, 0.14],
            [1.0, 0.22],
          ] as const)
        : microGlow
          ? ([
              [3.6, 0.13],
              [2.5, 0.21],
              [1.6, 0.3],
            ] as const)
          : ([
              [2.4, 0.11],
              [1.45, 0.22],
            ] as const)

  const spreadMul = selectedHighlight
    ? 0.4
    : linkedHighlight
      ? 0.36
      : matchGlow
        ? 0.34
        : dimmed
          ? 0.2
          : microGlow
            ? 0.3
            : 0.32

  for (const [scale, alpha] of nebulaLayers) {
    const spread = haloR * scale * spreadMul
    const g = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, spread)
    g.addColorStop(0, drawColor)
    g.addColorStop(
      0.35,
      drawColor +
        (selectedHighlight ? 'aa' : matchGlow ? '62' : microGlow ? '50' : linkedHighlight ? '66' : '66'),
    )
    g.addColorStop(
      0.7,
      drawColor +
        (selectedHighlight ? '33' : matchGlow ? '1c' : microGlow ? '14' : linkedHighlight ? '18' : '18'),
    )
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.globalAlpha = effectiveAlpha * alpha * glowPulse * urgentFlash
    ctx.beginPath()
    ctx.arc(node.x, node.y, spread, 0, Math.PI * 2)
    ctx.fill()
  }

  const coreAlpha =
    effectiveAlpha *
    (active || selectedHighlight || matchGlow ? 1 : dimmed ? 0.28 : 0.4) *
    glowPulse *
    urgentFlash
  ctx.globalAlpha = coreAlpha
  ctx.beginPath()
  ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2)
  ctx.fillStyle = drawColor
  const shadowStrength = selectedHighlight
    ? 10
    : linkedHighlight
      ? 6
      : matchGlow
        ? 4
        : 0
  ctx.shadowBlur = shadowStrength
  ctx.shadowColor = drawColor
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
}
