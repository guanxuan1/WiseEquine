/** 首页两侧预览弹窗宽度（与 HallSideRail docked 一致） */
export const HALL_DOCKED_PANEL_MAX_PX = 360
export const HALL_DOCKED_PANEL_VW = 0.22
export const HALL_DOCKED_PANEL_WIDTH_CSS = 'min(360px, 22vw)'

/** 图谱留白比弹窗多出的像素，避免弹窗遮挡星云 */
export const HALL_GRAPH_MARGIN_EXTRA_PX = 64

/** 标题栏与左右星云共用的屏幕比例锚点（相对画布宽度） */
export const HALL_DEMAND_ANCHOR_X = 0.18
export const HALL_SUPPLY_ANCHOR_X = 0.82
export const HALL_TITLE_BAR_PX = 148
/** 中间只留连线的廊道，防止左右点挤到一起 */
export const HALL_MIDLINE_CORRIDOR_RATIO = 0.16
export const HALL_MIDLINE_CORRIDOR_MIN_PX = 120
/** 正中浮出的档案卡宽度，左右星团按一张卡让开；两张卡并排时可以盖住内侧圆点 */
export const HALL_FLOATING_CARD_PX = 380
export const HALL_FLOATING_CARD_GAP_PX = 56

export function getHallDockedPanelWidthPx(viewportWidth: number): number {
  return Math.min(HALL_DOCKED_PANEL_MAX_PX, viewportWidth * HALL_DOCKED_PANEL_VW)
}

export function getHallGraphSideMarginPx(viewportWidth: number): number {
  return getHallDockedPanelWidthPx(viewportWidth) + HALL_GRAPH_MARGIN_EXTRA_PX
}

export function getHallGraphSideMarginRatio(viewportWidth: number): number {
  if (viewportWidth <= 0) return 0.26
  return Math.min(0.34, getHallGraphSideMarginPx(viewportWidth) / viewportWidth)
}

export function getStageSideMarginRatio(
  viewportWidth: number,
  stage: 'demand' | 'supply' | 'case',
): number {
  const panelPx = {
    demand: Math.min(480, Math.max(340, viewportWidth * 0.22)),
    supply: Math.min(520, Math.max(360, viewportWidth * 0.24)),
    case: Math.min(560, Math.max(380, viewportWidth * 0.26)),
  }[stage]
  return Math.min(0.38, (panelPx + HALL_GRAPH_MARGIN_EXTRA_PX) / viewportWidth)
}
