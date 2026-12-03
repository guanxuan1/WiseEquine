import type { GraphPoint } from '@/utils/bipartiteNeuralLayout'
import { lerpPoint } from '@/utils/bipartiteNeuralLayout'

export type FusionPhase = 'highlight' | 'converge' | 'merge' | 'fall' | 'settle' | 'done'

export interface FusionState {
  orderId: string
  entrepreneurId: string
  phase: FusionPhase
  startedAt: number
  progress: number
  landingX: number
  landingY: number
}

const PHASE_DURATIONS: Record<Exclude<FusionPhase, 'done'>, number> = {
  highlight: 400,
  converge: 1100,
  merge: 700,
  fall: 1400,
  settle: 900,
}

const PHASE_ORDER: FusionPhase[] = ['highlight', 'converge', 'merge', 'fall', 'settle', 'done']

export function createFusionState(
  orderId: string,
  entrepreneurId: string,
  landingX: number,
  landingY: number,
): FusionState {
  return {
    orderId,
    entrepreneurId,
    phase: 'highlight',
    startedAt: performance.now(),
    progress: 0,
    landingX,
    landingY,
  }
}

export function advanceFusion(state: FusionState, now: number): FusionState {
  const phaseIdx = PHASE_ORDER.indexOf(state.phase)
  if (state.phase === 'done') return state

  const phaseName = state.phase as Exclude<FusionPhase, 'done'>
  const duration = PHASE_DURATIONS[phaseName]
  const elapsed = now - state.startedAt
  const progress = Math.min(elapsed / duration, 1)

  if (progress >= 1) {
    const nextPhase = PHASE_ORDER[phaseIdx + 1] ?? 'done'
    return {
      ...state,
      phase: nextPhase,
      startedAt: now,
      progress: 0,
    }
  }

  return { ...state, progress }
}

export function isFusionComplete(state: FusionState | null): boolean {
  return state?.phase === 'done'
}

export interface FusionVisual {
  orderPos: GraphPoint
  entPos: GraphPoint
  centerPos: GraphPoint
  orbPos: GraphPoint
  fusionRadius: number
  fusionAlpha: number
  dimOthers: number
  showFusionOrb: boolean
  burstRadius: number
  burstAlpha: number
  showBurst: boolean
  fulfillmentBeam: number
  nebulaAlpha: number
  nebulaRadius: number
}

export function computeFusionVisual(
  state: FusionState,
  orderBase: GraphPoint,
  entBase: GraphPoint,
  center: GraphPoint,
  orderRadius: number,
  entRadius: number,
): FusionVisual {
  const { phase, progress, landingX, landingY } = state
  const landing: GraphPoint = { x: landingX, y: landingY }

  if (phase === 'highlight') {
    return {
      orderPos: orderBase,
      entPos: entBase,
      centerPos: center,
      orbPos: center,
      fusionRadius: 0,
      fusionAlpha: 0,
      dimOthers: 0.92 + (1 - progress) * 0.08,
      showFusionOrb: false,
      burstRadius: 0,
      burstAlpha: 0,
      showBurst: false,
      fulfillmentBeam: 0,
      nebulaAlpha: 0,
      nebulaRadius: 0,
    }
  }

  if (phase === 'converge') {
    const eased = easeInOutCubic(progress)
    return {
      orderPos: lerpPoint(orderBase, center, eased),
      entPos: lerpPoint(entBase, center, eased),
      centerPos: center,
      orbPos: center,
      fusionRadius: 0,
      fusionAlpha: 0,
      dimOthers: 0.88,
      showFusionOrb: false,
      burstRadius: 0,
      burstAlpha: 0,
      showBurst: false,
      fulfillmentBeam: eased * 0.25,
      nebulaAlpha: 0,
      nebulaRadius: 0,
    }
  }

  if (phase === 'merge') {
    const r = (orderRadius + entRadius) * 0.55 * easeOutBack(progress)
    return {
      orderPos: center,
      entPos: center,
      centerPos: center,
      orbPos: center,
      fusionRadius: r,
      fusionAlpha: progress,
      dimOthers: 0.85,
      showFusionOrb: true,
      burstRadius: r * (1.8 + progress * 2.5),
      burstAlpha: progress * 0.75,
      showBurst: progress > 0.25,
      fulfillmentBeam: 0.3 + progress * 0.35,
      nebulaAlpha: 0,
      nebulaRadius: 0,
    }
  }

  if (phase === 'fall') {
    const eased = easeInOutCubic(progress)
    const arcLift = Math.sin(progress * Math.PI) * 40
    const orbPos = {
      x: center.x + (landing.x - center.x) * eased,
      y: center.y + (landing.y - center.y) * eased - arcLift,
    }
    const r = (orderRadius + entRadius) * 0.5 * (1 - progress * 0.15)
    return {
      orderPos: center,
      entPos: center,
      centerPos: center,
      orbPos,
      fusionRadius: r,
      fusionAlpha: 1,
      dimOthers: 0.82,
      showFusionOrb: true,
      burstRadius: r * 2,
      burstAlpha: (1 - progress) * 0.45,
      showBurst: progress < 0.6,
      fulfillmentBeam: 0.65 + progress * 0.35,
      nebulaAlpha: Math.max(0, (progress - 0.55) / 0.45) * 0.5,
      nebulaRadius: 28 + progress * 36,
    }
  }

  if (phase === 'settle') {
    const r = 7 + (1 - progress) * 4
    return {
      orderPos: landing,
      entPos: landing,
      centerPos: landing,
      orbPos: landing,
      fusionRadius: r,
      fusionAlpha: 1 - progress * 0.35,
      dimOthers: 0.88 + progress * 0.12,
      showFusionOrb: true,
      burstRadius: 0,
      burstAlpha: 0,
      showBurst: false,
      fulfillmentBeam: 0,
      nebulaAlpha: 0.55 + progress * 0.45,
      nebulaRadius: 52 + progress * 18,
    }
  }

  return {
    orderPos: landing,
    entPos: landing,
    centerPos: landing,
    orbPos: landing,
    fusionRadius: 0,
    fusionAlpha: 0,
    dimOthers: 1,
    showFusionOrb: false,
    burstRadius: 0,
    burstAlpha: 0,
    showBurst: false,
    fulfillmentBeam: 0,
    nebulaAlpha: 0,
    nebulaRadius: 0,
  }
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutBack(t: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}
