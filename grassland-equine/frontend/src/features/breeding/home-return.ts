const storageKey = 'breed-home-view'

export type HomeView = {
  top: number
  scene: string
  offset: number
}

let frozen = false
let memory: HomeView | null = null

function valid(view: HomeView | null): view is HomeView {
  return !!view && typeof view.top === 'number' && typeof view.scene === 'string' && typeof view.offset === 'number'
}

function read(): HomeView | null {
  if (valid(memory)) return memory
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (!raw) return null
    const view = JSON.parse(raw) as HomeView
    if (!valid(view)) return null
    memory = view
    return view
  } catch {
    return null
  }
}

function write(view: HomeView) {
  memory = view
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(view))
  } catch {
    /* 会话存储不可用时仍保留这次浏览的内存记录 */
  }
}

/** 滚动过程中记下当前画面。离开首页的那一下已经定格后，不再改写。 */
export function rememberHomeView(view: HomeView) {
  if (frozen || !valid(view)) return
  write(view)
}

/** 离开首页前定格当时的画面，避免随后的回顶把记录写成 0。 */
export function commitHomeView(view: HomeView) {
  if (!valid(view)) return
  frozen = true
  write(view)
}

export function releaseHomeView() {
  frozen = false
}

export function rememberedHomeView() {
  return read()
}

/** 取视口里正在看的那一屏：片头、马匹、后续事项或收束。 */
export function captureHomeView(): HomeView | null {
  const scroller = document.scrollingElement
  if (!scroller) return null
  const scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')]
  const mid = window.innerHeight / 2
  let best: HTMLElement | null = null
  let bestScore = Infinity
  for (const node of scenes) {
    const box = node.getBoundingClientRect()
    if (box.bottom <= 0 || box.top >= window.innerHeight) continue
    const contains = box.top <= mid && box.bottom >= mid
    const visibleBottom = Math.min(box.bottom, window.innerHeight)
    const dist = Math.abs((box.top + visibleBottom) / 2 - mid)
    const score = (contains ? 0 : 10000) + dist
    if (score < bestScore) {
      bestScore = score
      best = node
    }
  }
  const node = best ?? scenes[0]
  if (!node) return { top: scroller.scrollTop, scene: 'film', offset: 0 }
  return {
    top: scroller.scrollTop,
    scene: node.dataset.scene || 'film',
    offset: node.getBoundingClientRect().top,
  }
}

export function alignHomeView(view: HomeView) {
  const scroller = document.scrollingElement
  if (!scroller || !valid(view)) return
  const node = document.querySelector<HTMLElement>(`[data-scene="${view.scene}"]`)
  if (!node) {
    scroller.scrollTop = view.top
    return
  }
  const delta = node.getBoundingClientRect().top - view.offset
  if (Math.abs(delta) > 1) scroller.scrollTop += delta
}
