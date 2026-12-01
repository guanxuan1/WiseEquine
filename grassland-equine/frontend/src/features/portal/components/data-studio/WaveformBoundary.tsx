import { Component, type ReactNode } from 'react'
import { contact, gaitSamples, liftOff } from './data-studio.data'

const trace = gaitSamples.map(({ position, signal }) => position + ',' + (74 - signal)).join(' ')

// Keep the recorded phases readable if the optional chart chunk or renderer fails.
export class WaveformBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }

  render() {
    if (!this.state.failed) return this.props.children
    return <svg width="100%" height="100%" viewBox="0 0 480 110" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 74h480 M${contact} 0v110 M${liftOff} 0v110`} fill="none" stroke="var(--studio-grid)"
        strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
      <polyline points={trace} fill="none" stroke="var(--studio-accent)" strokeWidth="2.5"
        strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  }
}
