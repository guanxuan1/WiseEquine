import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** 参考站用的平滑阶跃：首尾缓入缓出，中段推进最快。 */
const smooth = (n: number) => {
  const v = clamp(n)
  return v * v * (3 - 2 * v)
}

/** 两行大字各自漂移的速度（像素/毫秒），第一行向左、第二行向右。 */
const ROW_SPEEDS = [-.018, .014]
/** 每一行重复的次数。取八次，行宽才够长，滚动才看不出接缝。 */
const ROW_REPEATS = 8
/** 停手后多久开始空转漂移。 */
const ROW_IDLE_DELAY = 230
/** 停手后多久开始自动扫笔。 */
const SWEEP_DELAY = 3260
/** 自动扫笔一轮的时长。 */
const SWEEP_PERIOD = 1130
/** 笔迹在画布上的存活时长。 */
const TRAIL_LIFE = 1160
/** 三支笔的偏移与粗细，与参考站一致。 */
const PENS = [{ y: 0, w: 1 }, { y: .014, w: .35 }, { y: -.017, w: .24 }]
/** 素材原图的比例，取景框里的裁切与笔迹画布共用。 */
const RATIO = 1942 / 809
/**
 * 滚动停手后画面不立刻定住：进度每帧朝目标靠拢一小步，
 * 剩下的那一小段按时间常数走完。常数越大，收敛越慢。
 */
const SMOOTH_TAU = .22
/** 与目标的差小于这个值就认为已经到位，不再继续推进。 */
const SETTLED = .0004

export interface SunflowerStageRefs {
  /** 滚动行程的外层容器。 */
  track: React.RefObject<HTMLDivElement | null>
  /** 贴顶舞台。 */
  stage: React.RefObject<HTMLDivElement | null>
  /** 滚动的等高线画布。 */
  topography: React.RefObject<HTMLCanvasElement | null>
  /** 大字所在的整层容器。 */
  copy: React.RefObject<HTMLDivElement | null>
  /** 第一行大字。 */
  rowHan: React.RefObject<HTMLDivElement | null>
  /** 第二行大字。 */
  rowLatin: React.RefObject<HTMLDivElement | null>
  /** 灰度底片。 */
  face: React.RefObject<HTMLImageElement | null>
  /** 彩色底片。 */
  colour: React.RefObject<HTMLImageElement | null>
  /** 笔迹蒙版画布。 */
  paint: React.RefObject<HTMLCanvasElement | null>
  /** 取景框。 */
  frame: React.RefObject<HTMLDivElement | null>
  /** 取景里的照片。 */
  subject: React.RefObject<HTMLDivElement | null>
  /** 压暗层。 */
  screen: React.RefObject<HTMLDivElement | null>
  /** 居中一行字。 */
  message: React.RefObject<HTMLParagraphElement | null>
  /** 底部图注。 */
  caption: React.RefObject<HTMLElement | null>
  /** 主标题块，随进度淡出。 */
  hud: React.RefObject<HTMLDivElement | null>
  /** 影片入口与触摸开关一组，随进度淡出。 */
  tools: React.RefObject<HTMLDivElement | null>
  /** 触摸显影开关。 */
  touch: React.RefObject<HTMLButtonElement | null>
}

/**
 * 太阳花马专题的开场舞台，逐项照参考站首页的同一处实现：
 * 贴顶舞台由原生滚动进度驱动，两行大字横向漂移，取景框收拢，
 * 指针划过画面时笔迹把彩色底片带出来，触屏可由按钮锁定显影。
 */
export function useSunflowerStage(reduced: boolean) {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const topography = useRef<HTMLCanvasElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const rowHan = useRef<HTMLDivElement>(null)
  const rowLatin = useRef<HTMLDivElement>(null)
  const face = useRef<HTMLImageElement>(null)
  const colour = useRef<HTMLImageElement>(null)
  const paint = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const subject = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const message = useRef<HTMLParagraphElement>(null)
  const caption = useRef<HTMLElement>(null)
  const hudNode = useRef<HTMLDivElement>(null)
  const toolsNode = useRef<HTMLDivElement>(null)
  const touchNode = useRef<HTMLButtonElement>(null)

  const progress = useRef(0)
  const previousProgress = useRef(-1)
  /** 滚动给出的目标进度；画面朝它靠拢，而不是一步跳到。 */
  const targetProgress = useRef(0)
  /** 上一帧的时刻，用来按真实时间算收敛速度。 */
  const lastFrame = useRef(0)
  const width = useRef(1)
  const height = useRef(1)
  const rootTop = useRef(0)
  const stageLeft = useRef(0)
  const scrollRange = useRef(1)
  const stageTop = useRef(0)
  const subjectLeft = useRef(0)
  const subjectTop = useRef(0)
  const photoWidth = useRef(1)
  const photoHeight = useRef(1)
  const rowPeriods = useRef([1, 1])
  const rowDrifts = useRef([0, 0])
  const rowAnimations = useRef<(Animation | null)[]>([null, null])
  const rowIdleTimer = useRef<number | undefined>(undefined)
  const lastScrollPosition = useRef<number | null>(null)
  const canvasWidth = useRef(0)
  const canvasHeight = useRef(0)
  const oldPaintRect = useRef<{ x: number; y: number; w: number; h: number } | null>(null)
  const trails = useRef<{ x: number; y: number; ox: number; oy: number; time: number; strength: number; bend: number }[]>([])
  const previousPoint = useRef<{ x: number; y: number } | null>(null)
  const lastInput = useRef(performance.now())
  const lastAuto = useRef(-1)
  const locked = useRef(false)
  const idleTimer = useRef<number | undefined>(undefined)
  const raf = useRef(0)
  const oldHud = useRef<boolean | null>(null)

  /** 两行大字。取的时候读 ref，不在渲染期缓存：那时尚未挂上。 */
  const rowNodes = useCallback(
    () => [rowHan.current, rowLatin.current].filter(Boolean) as HTMLElement[],
    [],
  )

  /** 让屏幕阅读器只在元素真正可见时读到它。 */
  const accessibility = useCallback((element: HTMLElement | null, enabled: boolean) => {
    if (!element) return
    element.inert = !enabled
    if (enabled) element.removeAttribute('aria-hidden')
    else element.setAttribute('aria-hidden', 'true')
  }, [])

  // 大字的横向位置：滚动把第一行推向左边、第二行推向右边。
  const rowPosition = useCallback((index: number) => {
    const distance = progress.current * width.current * (index ? .39 : .52) + rowDrifts.current[index]
    const offset = distance % rowPeriods.current[index]
    return index ? offset - rowPeriods.current[index] : -offset
  }, [])

  const positionRows = useCallback(() => {
    rowNodes().forEach((row, index) => {
      row.style.transform = `translateX(${rowPosition(index).toFixed(2)}px)`
    })
  }, [rowNodes, rowPosition])

  // 停手后两行大字自己漂移；滚动事件会先取消这段漂移，并把已走的距离接上。
  const stopRowDrift = useCallback(() => {
    if (rowIdleTimer.current !== undefined) {
      window.clearTimeout(rowIdleTimer.current)
      rowIdleTimer.current = undefined
    }
    if (!rowAnimations.current.some(Boolean)) return
    rowAnimations.current.forEach((animation, index) => {
      if (!animation) return
      rowDrifts.current[index] = (rowDrifts.current[index]
        + Number(animation.currentTime || 0) * Math.abs(ROW_SPEEDS[index])) % rowPeriods.current[index]
      animation.cancel()
      rowAnimations.current[index] = null
    })
    positionRows()
  }, [positionRows])

  const queueRowDrift = useCallback(() => {
    if (rowIdleTimer.current !== undefined || rowAnimations.current.some(Boolean)) return
    if (reduced || progress.current <= .34) return
    rowIdleTimer.current = window.setTimeout(() => {
      rowIdleTimer.current = undefined
      if (reduced || progress.current <= .34) return
      rowAnimations.current = rowNodes().map((row, index) => {
        const start = rowPosition(index)
        const period = rowPeriods.current[index]
        const end = start + Math.sign(ROW_SPEEDS[index]) * period
        return row.animate(
          [{ transform: `translateX(${start}px)` }, { transform: `translateX(${end}px)` }],
          { duration: period / Math.abs(ROW_SPEEDS[index]), iterations: Infinity, easing: 'linear' },
        )
      })
    }, ROW_IDLE_DELAY)
  }, [reduced, rowNodes, rowPosition])

  // 把进度换算成每一层的可见度与取景框尺寸。
  const compose = useCallback(() => {
    const stageWidth = width.current
    const stageHeight = height.current
    const value = progress.current
    const closing = smooth((value - .015) / .77)
    const mobile = stageWidth < 650 && stageHeight > stageWidth
    const cw = Math.min(stageWidth * (mobile ? .84 : .45), stageHeight * 1.14)
    const ch = cw / (mobile ? 1.35 : 1.95)
    const fw = mix(stageWidth, cw, closing)
    const fh = mix(stageHeight, ch, closing)
    const left = (stageWidth - fw) * .5
    const top = (stageHeight - fh) * .5
    // 先把素材裁一次，照片与彩色笔迹共用同一组边界，
    // 这样显影时马身在画面里的位置不会跳动。
    const zoneHeight = fh * (mobile ? mix(.75, 1, closing) : 1)
    const pw = Math.max(fw, zoneHeight * RATIO)
    const ph = pw / RATIO
    const cropX = (fw - pw) * mix(mobile ? .74 : .53, .56, closing)
    const cropY = (zoneHeight - ph) * .42
    subjectLeft.current = left + cropX
    subjectTop.current = top + cropY
    photoWidth.current = pw
    photoHeight.current = ph
    if (frame.current) {
      frame.current.style.width = `${fw.toFixed(1)}px`
      frame.current.style.height = `${fh.toFixed(1)}px`
      frame.current.style.left = `${left.toFixed(1)}px`
      frame.current.style.top = `${top.toFixed(1)}px`
    }
    if (subject.current) {
      subject.current.style.width = `${pw.toFixed(1)}px`
      subject.current.style.height = `${ph.toFixed(1)}px`
      subject.current.style.left = `${cropX.toFixed(1)}px`
      subject.current.style.top = `${cropY.toFixed(1)}px`
    }
    if (colour.current) colour.current.style.opacity = reduced ? '1' : String(closing)
    if (paint.current) paint.current.style.opacity = (1 - smooth((value - .11) / .17)).toFixed(3)
    if (screen.current) screen.current.style.opacity = (1 - closing * .68).toFixed(3)
    const textOpacity = smooth((value - .34) / .4)
    if (message.current) message.current.style.opacity = String(textOpacity)
    if (copy.current) copy.current.style.opacity = String(textOpacity)
    if (caption.current) caption.current.style.opacity = String(smooth((value - .63) / .24))
    if (value > .34) positionRows()
    // 主标题、影片入口与指引在前段淡出，画面收拢后交给照片。
    const hud = 1 - smooth(value / .19)
    if (hudNode.current) {
      hudNode.current.style.opacity = String(hud)
      hudNode.current.style.transform = `translateY(${(-22 * (1 - hud)).toFixed(1)}px)`
    }
    if (toolsNode.current) toolsNode.current.style.opacity = String(hud)
    if (oldHud.current !== (hud > .06)) {
      oldHud.current = hud > .06
      accessibility(hudNode.current, oldHud.current)
      accessibility(toolsNode.current, oldHud.current)
    }
    previousProgress.current = value
  }, [accessibility, positionRows, reduced])

  // 笔迹：指针划过画面时沿蒙版把彩色底片带出来。
  const point = useCallback((x: number, y: number, time: number, join: boolean) => {
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      previousPoint.current = null
      return
    }
    const joinPoint = join && previousPoint.current ? previousPoint.current : { x: x - .001, y }
    const distance = Math.hypot(x - joinPoint.x, y - joinPoint.y)
    if (join && distance < .0006) return
    trails.current.push({
      x, y, ox: joinPoint.x, oy: joinPoint.y, time,
      strength: clamp(.8 + distance * 6, .8, 1.65),
      bend: Math.sin(x * 11 + y * 6),
    })
    previousPoint.current = { x, y }
    if (trails.current.length > 120) trails.current.shift()
  }, [])

  /** 笔迹按存活时间渐隐，每一笔用三支不同粗细的笔叠出粗细变化。 */
  const drawTrails = useCallback((now: number) => {
    const canvas = paint.current
    const context = canvas?.getContext('2d')
    const photo = face.current
    if (!canvas || !context || !photo) return
    if (oldPaintRect.current) {
      const rect = oldPaintRect.current
      context.clearRect(rect.x, rect.y, rect.w, rect.h)
      oldPaintRect.current = null
    }
    while (trails.current.length && now - trails.current[0].time > TRAIL_LIFE) trails.current.shift()
    if (!trails.current.length || progress.current > .28 || reduced || !photo.complete || !photo.naturalWidth) return
    context.globalCompositeOperation = 'source-over'
    context.strokeStyle = '#fff'
    context.lineCap = 'round'
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0
    for (const stroke of trails.current) {
      const life = 1 - clamp((now - stroke.time) / TRAIL_LIFE)
      if (life < .025) continue
      const weight = .132 * Math.pow(life, .54) * stroke.strength
      const curl = (1 - life) * stroke.bend * .019
      const py = weight * .5 + .026
      const px = py * canvasHeight.current / canvasWidth.current
      x0 = Math.min(x0, stroke.ox - px, stroke.x - px)
      x1 = Math.max(x1, stroke.ox + px, stroke.x + px)
      y0 = Math.min(y0, stroke.oy + curl - py, stroke.y + curl - py)
      y1 = Math.max(y1, stroke.oy + curl + py, stroke.y + curl + py)
      for (const pen of PENS) {
        const dy = pen.y + curl
        context.lineWidth = Math.max(.01, weight * canvasHeight.current * pen.w)
        context.beginPath()
        context.moveTo(stroke.ox * canvasWidth.current, (stroke.oy + dy) * canvasHeight.current)
        context.lineTo(stroke.x * canvasWidth.current + .4, (stroke.y + dy) * canvasHeight.current)
        context.stroke()
      }
    }
    if (x1 <= x0 || y1 <= y0) return
    const box = {
      x: clamp(Math.floor(x0 * canvasWidth.current - 2), 0, canvasWidth.current),
      y: clamp(Math.floor(y0 * canvasHeight.current - 2), 0, canvasHeight.current),
      w: 0,
      h: 0,
    }
    box.w = clamp(Math.ceil(x1 * canvasWidth.current + 2), box.x, canvasWidth.current) - box.x
    box.h = clamp(Math.ceil(y1 * canvasHeight.current + 2), box.y, canvasHeight.current) - box.y
    if (!box.w || !box.h) return
    const scaleX = photo.naturalWidth / canvasWidth.current
    const scaleY = photo.naturalHeight / canvasHeight.current
    context.save()
    context.beginPath()
    context.rect(box.x, box.y, box.w, box.h)
    context.clip()
    context.globalCompositeOperation = 'source-in'
    context.drawImage(photo,
      box.x * scaleX, box.y * scaleY, box.w * scaleX, box.h * scaleY,
      box.x, box.y, box.w, box.h)
    context.restore()
    oldPaintRect.current = box
  }, [reduced])

  // 等高线：在一片平滑扭曲的噪声场上走等值线，格子边上的交点两两相连，
  // 这样在任何画幅下等值线都是连续的。
  const contours = useCallback((time: number) => {
    const canvas = topography.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const stageWidth = width.current
    const stageHeight = height.current
    const step = stageWidth < 650 ? 15 : 21
    const cols = Math.ceil(stageWidth / step) + 1
    const rs = Math.ceil(stageHeight / step) + 1
    const values = new Float32Array(cols * rs)
    const scale = Math.max(stageWidth * .40, stageHeight * .51)
    const t = reduced ? 0 : time
    for (let k = 0; k < cols * rs; k += 1) {
      const x = (k % cols) * step / scale
      const y = Math.floor(k / cols) * step / scale
      const ax = x + .34 * Math.sin(y * 2.5 + t * .10) + .25 * Math.cos(x * 1.5 - y * 1.1)
      const ay = y + .36 * Math.cos(x * 2.6 + t * .13)
      values[k] = Math.sin(ax * 3.1 + ay * 1.8 + t * .07)
        + .76 * Math.cos(ay * 4.1 - ax * 1.6)
        + .34 * Math.sin(ax * 5.9 + ay * 2.9 - t * .11)
    }
    context.clearRect(0, 0, stageWidth, stageHeight)
    context.strokeStyle = '#586e5e'
    context.globalAlpha = .46
    context.lineWidth = .65
    context.beginPath()
    for (const level of [-1.17, -.19, .82, 1.58]) {
      for (let j = 0; j < rs - 1; j += 1) {
        for (let i = 0; i < cols - 1; i += 1) {
          const n = j * cols + i
          const a = values[n]
          const b = values[n + 1]
          const c = values[n + cols + 1]
          const d = values[n + cols]
          if (Math.min(a, b, c, d) >= level || Math.max(a, b, c, d) < level) continue
          const points: [number, number][] = []
          const x = i * step
          const y = j * step
          if ((a < level) !== (b < level)) points.push([x + step * (level - a) / (b - a), y])
          if ((b < level) !== (c < level)) points.push([x + step, y + step * (level - b) / (c - b)])
          if ((c < level) !== (d < level)) points.push([x + step * (level - d) / (c - d), y + step])
          if ((d < level) !== (a < level)) points.push([x, y + step * (level - a) / (d - a)])
          for (let h = 0; h + 1 < points.length; h += 2) {
            context.moveTo(points[h][0], points[h][1])
            context.lineTo(points[h + 1][0], points[h + 1][1])
          }
        }
      }
    }
    context.stroke()
    context.globalAlpha = 1
  }, [reduced])

  /** 每一帧：把进度朝目标靠拢，画笔迹，必要时安排下一帧。 */
  const tick = useCallback((now: number) => {
    raf.current = 0
    // 画面不跟着滚动立刻到位，而是每帧朝目标进度靠拢一小步，
    // 停手后余下的那一小段由阻尼慢慢走完，画面才会继续动一会儿。
    const gap = targetProgress.current - progress.current
    if (Math.abs(gap) > SETTLED) {
      // 按真实时间衰减，不受帧率影响：每秒收敛到目标的 (1 - e^(-1/TAU))。
      const elapsed = lastFrame.current ? Math.min(.1, (now - lastFrame.current) / 1000) : 1 / 60
      lastFrame.current = now
      progress.current += gap * (1 - Math.exp(-elapsed / SMOOTH_TAU))
    } else {
      progress.current = targetProgress.current
      lastFrame.current = now
    }
    if (previousProgress.current !== progress.current) compose()
    const idleAllowed = !reduced && progress.current < .14 && !locked.current
    const elapsed = now - lastInput.current - SWEEP_DELAY
    const phase = elapsed < 0 ? -1 : elapsed % 6400
    const sweeping = idleAllowed && phase >= 0 && phase < SWEEP_PERIOD
    if (sweeping) {
      const t = phase / SWEEP_PERIOD
      const x = (width.current * (.38 + t * .51) - subjectLeft.current) / photoWidth.current
      const y = (height.current * (.35 + Math.sin(t * 4.7 + now * .00019) * .08) - subjectTop.current) / photoHeight.current
      point(x, y, now, lastAuto.current > 0 && now - lastAuto.current < 95)
      lastAuto.current = now
    }
    if (trails.current.length || oldPaintRect.current) drawTrails(now)
    const settling = Math.abs(targetProgress.current - progress.current) > SETTLED
    if (!reduced && (settling || sweeping || (trails.current.length && progress.current <= .28))) {
      raf.current = requestAnimationFrame(tick)
    } else if (idleAllowed) {
      idleTimer.current = window.setTimeout(() => {
        idleTimer.current = undefined
        raf.current = requestAnimationFrame(tick)
      }, Math.max(24, elapsed < 0 ? -elapsed : 6400 - phase))
    }
  }, [compose, drawTrails, point, reduced])

  const wake = useCallback(() => {
    if (idleTimer.current !== undefined) {
      window.clearTimeout(idleTimer.current)
      idleTimer.current = undefined
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick)
  }, [tick])

  // 触屏显影：锁定页面滚动，让指针轨迹不被页面滚动打断。
  const setLock = useCallback((value: boolean) => {
    locked.current = value
    stage.current?.classList.toggle('is-locked', value)
    const button = touchNode.current
    if (button) {
      button.setAttribute('aria-pressed', String(value))
      button.textContent = value ? '恢复页面滚动' : '开启触摸显影'
    }
    previousPoint.current = null
    lastInput.current = performance.now()
    wake()
  }, [wake])

  const onScroll = useCallback(() => {
    const node = track.current
    if (!node) return
    const scroll = window.scrollY - rootTop.current
    // 贴顶之后舞台停在顶部，向上滚时行程倒着走。
    stageTop.current = reduced ? -scroll : Math.max(-scroll, 0) + Math.min(scrollRange.current - scroll, 0)
    const nextProgress = reduced ? 0 : clamp(scroll / scrollRange.current)
    if (scroll !== lastScrollPosition.current || nextProgress !== targetProgress.current) stopRowDrift()
    lastScrollPosition.current = scroll
    // 这里只记下目标，真正的画面推进交给每帧的阻尼：
    // 滚动停手后画面还会继续朝目标走一小段，不会立刻定住。
    targetProgress.current = nextProgress
    if (reduced) progress.current = nextProgress
    if (progress.current > .12 && locked.current) setLock(false)
    queueRowDrift()
    wake()
  }, [queueRowDrift, reduced, setLock, stopRowDrift, wake])

  /** 量一次：记下行程、画布尺寸与大字行宽。 */
  const measure = useCallback(() => {
    const node = track.current
    const stageNode = stage.current
    if (!node || !stageNode) return
    stopRowDrift()
    const box = node.getBoundingClientRect()
    rootTop.current = window.scrollY + box.top
    stageLeft.current = box.left
    width.current = stageNode.clientWidth
    height.current = stageNode.clientHeight
    scrollRange.current = Math.max(1, node.offsetHeight - height.current)
    rowPeriods.current = rowNodes().map(row => Math.max(1, row.offsetWidth / ROW_REPEATS))
    const density = Math.min(window.devicePixelRatio || 1, 1.25)
    const field = topography.current
    const context = field?.getContext('2d')
    const fw = Math.ceil(width.current * density)
    const fh = Math.ceil(height.current * density)
    if (field && context && (field.width !== fw || field.height !== fh)) {
      field.width = fw
      field.height = fh
      context.setTransform(density, 0, 0, density, 0, 0)
      contours(0)
    }
    // 笔迹画布固定按素材的横向比例铺，取景时按同一组边界裁。
    const imageWidth = Math.min(1152, Math.max(720, Math.round(width.current * density)))
    if (imageWidth !== canvasWidth.current) {
      canvasWidth.current = imageWidth
      const canvas = paint.current
      if (canvas) {
        canvas.width = imageWidth
        canvas.height = Math.round(imageWidth * 809 / 1942)
        canvasHeight.current = canvas.height
      }
      oldPaintRect.current = null
    }
    previousProgress.current = -1
    onScroll()
    wake()
  }, [contours, onScroll, rowNodes, stopRowDrift, wake])

  // 指针：划过画面时留下笔迹。触屏要开了触摸显影才生效。
  useEffect(() => {
    const node = stage.current
    if (!node) return
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && !locked.current) return
      if (reduced || progress.current > .2) return
      if ((event.target as HTMLElement | null)?.closest('a,button')) return
      const x = (event.clientX - stageLeft.current - subjectLeft.current) / photoWidth.current
      const y = (event.clientY - stageTop.current - subjectTop.current) / photoHeight.current
      const now = performance.now()
      point(x, y, now, now - lastInput.current < 140)
      lastInput.current = now
      wake()
    }
    const leave = () => {
      previousPoint.current = null
    }
    node.addEventListener('pointermove', move, { passive: true })
    node.addEventListener('pointerdown', move, { passive: true })
    node.addEventListener('pointerleave', leave)
    return () => {
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerdown', move)
      node.removeEventListener('pointerleave', leave)
    }
  }, [point, reduced, wake])

  // 触摸显影开关。
  useEffect(() => {
    const button = touchNode.current
    if (!button) return
    const onClick = () => setLock(!locked.current)
    button.addEventListener('click', onClick)
    return () => button.removeEventListener('click', onClick)
  }, [setLock])

  // 贴顶舞台：滚动、尺寸变化与字体就绪后都重新量一次。
  useLayoutEffect(() => {
    const node = track.current
    if (!node) return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure, { passive: true })
    document.fonts?.ready.then(measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [measure, onScroll])

  // 等高线持续缓慢移动，与参考站一致。
  useEffect(() => {
    if (reduced) {
      contours(0)
      return
    }
    let frameId = 0
    const draw = (time: number) => {
      frameId = requestAnimationFrame(draw)
      contours(time)
    }
    frameId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frameId)
  }, [contours, reduced])

  return {
    refs: {
      track, stage, topography, copy, rowHan, rowLatin, face, colour, paint,
      frame, subject, screen, message, caption, hud: hudNode, tools: toolsNode, touch: touchNode,
    },
    setLock,
  }
}
