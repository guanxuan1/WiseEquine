import { useHelixCanvas } from './useHelixCanvas'

export function HelixStudy() {
  const ref = useHelixCanvas()
  return <canvas className="data-studio__helix" ref={ref} width="580" height="325" aria-hidden="true" />
}
