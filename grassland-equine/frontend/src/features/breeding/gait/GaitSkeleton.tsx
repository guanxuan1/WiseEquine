import { useEffect, useRef } from 'react'
import { groundedLimbs } from './gait.data'
import type { Gait } from './gait.data'
import { TRACK, TRACK_LABELS, TRACK_LINKS, TRACK_VIEWBOX, trackPoint } from './gait-track'
import type { TrackNode } from './gait-track'
import './gait-skeleton.css'

/**
 * 跑姿影片上的关键点骨架叠加。
 *
 * 影片的每一帧对应一组关键点坐标，所以骨架能严丝合缝地贴在画面上。
 * 相位取自影片的播放进度，因此画面、播放头和落蹄读数天然同步。
 *
 * **每帧的更新走 requestAnimationFrame + 直接写 SVG 属性，不进 React 状态。**
 * 逐帧 setState 会让 React 每帧重渲染整个组件，骨架就会掉帧。
 */

/** 骨架上标出的节点，按前后肢分组，便于分别高亮。 */
const LIMB_NODES: Record<string, TrackNode[]> = {
  LF: ['LF0', 'LF1', 'LF2'],
  RF: ['RF0', 'RF1', 'RF2'],
  LH: ['LH0', 'LH1', 'LH2'],
  RH: ['RH0', 'RH1', 'RH2'],
}

/** 躯干与头颈的节点。 */
const BODY_NODES: TrackNode[] = ['tail', 'hip', 'back', 'shoulder', 'neck', 'head']

export interface GaitSkeletonProps {
  /** 影片地址 */
  src: string
  /** 封面图 */
  poster?: string
  /** 影片说明，作为无障碍标签 */
  alt: string
  /** 步态，用来判断当前相位哪几只蹄着地 */
  gait: Gait
  /** 领先腿。左侧领先时整条骨架与影片一起镜像。 */
  lead?: 'left' | 'right'
  /** 视频元素的 ref，交由调用方控制播放 */
  videoRef?: React.RefObject<HTMLVideoElement | null>
  /** 是否显示标注文字与节点 */
  annotated?: boolean
}

export function GaitSkeleton({
  src,
  poster,
  alt,
  gait,
  lead = 'right',
  videoRef,
  annotated = true,
}: GaitSkeletonProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const video = videoRef ?? localVideoRef

  // 每一帧把关键点写到 SVG 上。
  useEffect(() => {
    const svg = svgRef.current
    const element = video.current
    if (!svg || !element) return

    const dots = new Map<TrackNode, SVGCircleElement>()
    const rings = new Map<TrackNode, SVGCircleElement>()
    const labels = new Map<TrackNode, SVGTextElement>()
    const lines: { a: TrackNode, b: TrackNode, el: SVGLineElement }[] = []

    svg.querySelectorAll<SVGCircleElement>('[data-node]').forEach(node => {
      const name = node.dataset.node as TrackNode
      if (node.classList.contains('gait-skeleton__ring')) rings.set(name, node)
      else dots.set(name, node)
    })
    svg.querySelectorAll<SVGTextElement>('[data-label]').forEach(node => {
      labels.set(node.dataset.label as TrackNode, node)
    })
    svg.querySelectorAll<SVGLineElement>('[data-link]').forEach(node => {
      const [a, b] = node.dataset.link!.split(':') as [TrackNode, TrackNode]
      lines.push({ a, b, el: node })
    })

    // 每只蹄的分组，用于着地高亮
    const limbGroups = new Map<TrackNode, SVGGElement>()
    svg.querySelectorAll<SVGGElement>('[data-limb]').forEach(group => {
      limbGroups.set(group.dataset.node as TrackNode, group)
    })

    const mirrored = lead === 'left'
    const width = TRACK_VIEWBOX.width
    let lastGrounded = ''

    const apply = (value: number) => {
      const points = new Map<TrackNode, { x: number, y: number }>()
      for (const name of Object.keys(TRACK) as TrackNode[]) {
        const point = trackPoint(name, value)
        points.set(name, mirrored ? { x: width - point.x, y: point.y } : point)
      }

      dots.forEach((el, name) => {
        const point = points.get(name)!
        el.setAttribute('cx', point.x.toFixed(1))
        el.setAttribute('cy', point.y.toFixed(1))
      })
      rings.forEach((el, name) => {
        const point = points.get(name)!
        el.setAttribute('cx', point.x.toFixed(1))
        el.setAttribute('cy', point.y.toFixed(1))
      })
      labels.forEach((el, name) => {
        const point = points.get(name)!
        const meta = TRACK_LABELS[name]
        if (!meta) return
        const dx = mirrored ? -meta.dx : meta.dx
        el.setAttribute('x', (point.x + dx).toFixed(1))
        el.setAttribute('y', (point.y + meta.dy).toFixed(1))
      })
      lines.forEach(({ a, b, el }) => {
        const from = points.get(a)!
        const to = points.get(b)!
        el.setAttribute('x1', from.x.toFixed(1))
        el.setAttribute('y1', from.y.toFixed(1))
        el.setAttribute('x2', to.x.toFixed(1))
        el.setAttribute('y2', to.y.toFixed(1))
      })

      // 着地的蹄高亮。只在着地组合变化时改 class，避免每帧写 DOM。
      // 领先腿换边时着地的物理蹄子也换边，所以要带上 lead。
      const grounded = groundedLimbs(gait, value, lead)
      const key = grounded.join(',')
      if (key !== lastGrounded) {
        lastGrounded = key
        limbGroups.forEach((group, name) => {
          const limb = name.slice(0, 2)
          group.classList.toggle('is-grounded', grounded.includes(limb as never))
        })
      }
    }

    // 相位由影片的播放进度驱动，画面与骨架同步。
    let frame = 0
    const tick = () => {
      const duration = element.duration
      if (duration && Number.isFinite(duration)) {
        apply((element.currentTime % duration) / duration)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [gait, lead, video])

  return <div className={`gait-skeleton${annotated ? '' : ' is-plain'}`}>
    {/* 封面图垫在影片下面。减动效时影片停用，改由这张图交代画面，
        骨架仍然叠在上面，位置不变。 */}
    {poster ? <img
      className={lead === 'left' ? 'gait-skeleton__still is-mirrored' : 'gait-skeleton__still'}
      src={poster}
      alt=""
      aria-hidden="true"
    /> : null}
    <video
      ref={video}
      className={lead === 'left' ? 'gait-skeleton__film is-mirrored' : 'gait-skeleton__film'}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={alt}
    />
    <svg
      ref={svgRef}
      className="gait-skeleton__overlay"
      viewBox={`0 0 ${TRACK_VIEWBOX.width} ${TRACK_VIEWBOX.height}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={alt}
    >
      <g className="gait-skeleton__links">
        {TRACK_LINKS.map(([a, b]) => <line key={`${a}-${b}`} data-link={`${a}:${b}`} />)}
      </g>
      <g className="gait-skeleton__points">
        {BODY_NODES.map(node => <g key={node} data-node={node}>
          <circle className="gait-skeleton__dot" data-node={node} r="7" />
          {node === 'hip' || node === 'shoulder' || node === 'head'
            ? <circle className="gait-skeleton__ring" data-node={node} r="14" />
            : null}
        </g>)}
        {Object.entries(LIMB_NODES).map(([limb, nodes]) => nodes.map(node => <g key={node} data-node={node} data-limb={limb}>
          <circle className="gait-skeleton__dot" data-node={node} r="7" />
          {node.endsWith('2') ? <circle className="gait-skeleton__ring" data-node={node} r="14" /> : null}
        </g>))}
      </g>
      <g className="gait-skeleton__labels">
        {(Object.keys(TRACK_LABELS) as TrackNode[]).map(node => <text key={node} data-label={node}>
          {TRACK_LABELS[node]!.text}
        </text>)}
      </g>
    </svg>
  </div>
}
