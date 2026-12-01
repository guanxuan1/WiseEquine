import type { CSSProperties } from 'react'
import { useScrollSequence } from '../../hooks/useScrollSequence'

export function stridePosition(frame: number): CSSProperties {
  const column = frame % 5
  const row = Math.floor(frame / 5)
  return { '--plate-x': column * -20 + '%', '--plate-y': row * -25 + '%' } as CSSProperties
}

export function useGaitSequence() {
  const { trackRef, active } = useScrollSequence(60, { enterVh: 25, exitVh: 36 })
  const gaitFrame = Math.min(19, Math.max(0, active - 20))

  return { trackRef, gaitFrame }
}
