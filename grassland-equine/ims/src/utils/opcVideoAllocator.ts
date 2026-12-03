import type { OpcPortfolio, PortfolioCase } from '@/types/exhibition'
import type { CaseVideoTheme } from './opcMediaAssets'
import { getOpcCaseVideo } from './opcMediaAssets'
import { inferCaseMediaType } from './caseMediaResolver'

/** 根据案例封面/文案推断视频主题 */
export function inferCaseVideoTheme(c: PortfolioCase): CaseVideoTheme {
  const hint = `${c.cover} ${c.posterUrl ?? ''} ${c.subtitle ?? ''} ${c.title}`
  if (/sculpture|雕塑|古建|院落|heritage-promo/.test(hint)) return 'heritagePromo'
  return 'cityPromo'
}

/** 将视频池按 OPC 编号 + 案例主题轮询分配到各视频案例 */
export function assignPortfolioVideos(
  portfolio: OpcPortfolio,
  entrepreneurId: string,
): OpcPortfolio {
  let videoSlot = 0
  return {
    ...portfolio,
    cases: portfolio.cases.map((c) => {
      const type = inferCaseMediaType(c)
      if (type !== 'video') return c
      const theme = inferCaseVideoTheme(c)
      return {
        ...c,
        mediaType: 'video' as const,
        videoUrl: getOpcCaseVideo(entrepreneurId, videoSlot++, theme),
      }
    }),
  }
}
