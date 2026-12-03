import { glideScroll as glideScrollCore, nestedCanTake, type GlideHold, type GlideOptions } from '../../components/scroll/glide-scroll'

export { glideTo } from '../../components/scroll/glide-scroll'

/** 指针在已展开的历史记录上时，只滚动这段记录。 */
function historyPane(target: EventTarget | null) {
  const node = target instanceof Element ? target : null
  const history = node?.closest<HTMLElement>('.hm-history')
  if (!history) return null
  if (history.scrollHeight > history.clientHeight + 1) return history
  return history.closest<HTMLElement>('.hm-block') ?? history
}

function pedigreeAnchor() {
  const node = document.querySelector<HTMLElement>('#horse-card-2 .radial-pedigree')
  if (!node || node.dataset.expanded !== 'false') return null
  const anchor = Number(node.closest<HTMLElement>('.breed-deck__card')?.dataset.anchor)
  return Number.isFinite(anchor) ? anchor : null
}

/** 图谱还在展开时，未到这张牌可以退回；到了或越过就停在牌上。 */
function pedigreeHold(deltaY: number, pos: number): GlideHold | null {
  if (deltaY === 0) return null
  const anchor = pedigreeAnchor()
  if (anchor == null) return null
  if (pos < anchor - 24 && deltaY < 0) return null
  // 谱系这张牌自己管翻页，不发翻页事件。
  return { at: anchor }
}

function measureHold(deltaY: number): GlideHold | null {
  const node = document.querySelector<HTMLElement>('#horse-card-1 .hm')
  if (!node || deltaY === 0) return null
  const edge = node.dataset.edge
  if (edge !== 'start' && edge !== 'mid' && edge !== 'end') return null
  if (deltaY > 0 && edge === 'end') return null
  if (deltaY < 0 && edge === 'start') return null
  const anchor = Number(node.closest<HTMLElement>('.breed-deck__card')?.dataset.anchor)
  if (!Number.isFinite(anchor)) return null
  // 体尺这张牌翻页要发事件，让体尺的读数跟着翻。
  return { at: anchor, step: true }
}

/**
 * 数字育种的翻页滚动。
 *
 * 这一页的规则都留在本功能里：停靠点由体尺与血统两张牌给出，
 * 谱系球体展开时未到那张牌可以退回，展开的历史记录自己滚动。
 * 页面级平滑滚动本身由共用层提供，太阳花马专题用的是同一套。
 */
export function glideScroll() {
  const options: GlideOptions = {
    // 谱系球体自己接管滚轮，不参与页面滚动。
    ignore: target => target instanceof Element && !!target.closest('.kinship'),
    // 展开的历史记录自己滚动，不带动页面。
    consume: event => {
      const history = historyPane(event.target)
      if (!history) return false
      event.preventDefault()
      let delta = event.deltaY
      if (event.deltaMode === 1) delta *= 16
      if (event.deltaMode === 2) delta *= history.clientHeight
      history.scrollTop += delta
      return true
    },
    hold: (deltaY, position) => pedigreeHold(deltaY, position) ?? measureHold(deltaY),
    onHold: deltaY => window.dispatchEvent(new CustomEvent('hm-step', { detail: deltaY > 0 ? 1 : -1 })),
    nested: nestedCanTake,
  }
  return glideScrollCore(options)
}
