import { useEffect, useRef } from 'react'
import { flipLimb, groundedLimbs, isSuspension, limbLabel, limbOrder } from './gait.data'
import type { Gait } from './gait.data'
import './gait-timeline.css'

/**
 * 蹄印时间轴：四行，每行一只蹄。
 *
 * 横条是它撑在地上的时间，斜纹带是四蹄全离的腾空期，竖线是播放头。
 * 点轨道可以跳到那个相位。
 *
 * 播放头与着地读数每帧都在变，但它们只影响播放头位置与一段文字。
 * 播放头直接写样式属性；读数用 rAF 节流后写进一个 span，
 * 不让整棵组件树每帧重渲染。
 */

/** 每只蹄在轨道上的颜色，沿用骨架叠加的区分。 */
const LIMB_COLOR: Record<string, string> = {
  LH: '#9fc26b',
  LF: '#d8a15e',
  RH: '#6f8f4e',
  RF: '#c86a4a',
}

export interface GaitTimelineProps {
  gait: Gait
  /** 点击轨道时的回调，参数是目标相位 */
  onSeek?: (phase: number) => void
  /** 影片元素，用来取播放进度。给了就跟随影片同步。 */
  video?: HTMLVideoElement | null
  /**
   * 领先腿。
   *
   * 影片左右翻转时，着地的物理蹄子也换边，所以时间轴的横条与读数
   * 要按同一个规则交换左右蹄，否则时间轴与上方画面会对不上。
   */
  lead?: 'left' | 'right'
}

export function GaitTimeline({ gait, onSeek, video, lead = 'right' }: GaitTimelineProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const playheadRef = useRef<HTMLSpanElement>(null)
  const phaseRef = useRef<HTMLSpanElement>(null)
  const stateRef = useRef({ position: 0, grounded: null as string | null })

  // 换边之后的各蹄着地区间。领先腿换边时，左右蹄的区间互换。
  const swap = gait.leadFlip && lead === 'left'
  const effectiveSupports = swap
    ? gait.supports.map(support => ({ limb: flipLimb(support.limb), spans: support.spans }))
    : gait.supports

  // 播放头与读数：跟着影片进度更新。
  useEffect(() => {
    const playhead = playheadRef.current
    const readout = phaseRef.current
    if (!playhead || !readout) return

    const apply = (position: number) => {
      playhead.style.left = `${position * 100}%`
      // 着地的蹄按固定的图例次序排列，读数才不会因为集合顺序而跳动。
      const grounded = limbOrder.filter(limb => groundedLimbs(gait, position, lead).includes(limb))
      const key = grounded.join(',')
      if (key !== stateRef.current.grounded) {
        stateRef.current.grounded = key
        const air = isSuspension(gait, position, lead)
        readout.textContent = air
          ? '腾空期 · 四蹄离地'
          : `着地：${grounded.map(limb => limbLabel[limb]).join(' + ') || '—'}`
        readout.classList.toggle('is-air', air)
      }
      stateRef.current.position = position
    }

    apply(0)

    let frame = 0
    const tick = () => {
      const element = video
      const duration = element?.duration
      if (element && duration && Number.isFinite(duration)) {
        apply((element.currentTime % duration) / duration)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [gait, video, lead])

  function handleTrack(event: React.MouseEvent<HTMLDivElement>) {
    if (!onSeek) return
    const box = event.currentTarget.getBoundingClientRect()
    onSeek(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!onSeek) return
    const position = stateRef.current.position
    const step = event.shiftKey ? 0.1 : 0.02
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      onSeek((position + step) % 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      onSeek((position - step + 1) % 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      onSeek(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      onSeek(0.999)
    }
  }

  return <div className="gait-timeline" ref={rootRef}>
    <div
      className="gait-timeline__tracks"
      role="slider"
      tabIndex={0}
      aria-label="步周期相位"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`着地：${groundedLimbs(gait, 0, lead).map(limb => limbLabel[limb]).join('、') || '腾空期'}`}
      onClick={handleTrack}
      onKeyDown={handleKey}
    >
      {gait.suspension.map(([start, end]) => <span
        key={`${start}-${end}`}
        className="gait-timeline__suspend"
        style={{ left: `${start * 100}%`, width: `${(end - start) * 100}%` }}
        aria-hidden="true"
      />)}

      {limbOrder.map(limb => {
        // 领先腿换边时，影片与骨架一起镜像，着地的物理蹄子随之换边。
        // 所以这一行画的是「换边之后」属于这匹蹄的着地区间。
        const support = effectiveSupports.find(item => item.limb === limb)
        if (!support) return null
        return <div key={limb} className="gait-timeline__row">
          <span className="gait-timeline__name">{limbLabel[limb]}</span>
          <div className="gait-timeline__track">
            {support.spans.map(([start, end]) => {
              const crosses = end < start
              const width = crosses ? end + 1 - start : end - start
              return <span
                key={`${start}-${end}`}
                className="gait-timeline__bar"
                style={{
                  left: `${start * 100}%`,
                  width: `${width * 100}%`,
                  background: LIMB_COLOR[limb],
                }}
              />
            })}
          </div>
        </div>
      })}

      <span className="gait-timeline__playhead" ref={playheadRef} aria-hidden="true" />
    </div>

    <p className="gait-timeline__readout">
      <span className="gait-timeline__phase" ref={phaseRef}>着地：—</span>
    </p>
  </div>
}
