import { OPC_SCENES, THEME_MEDIA, THEME_VIDEOS, getOpcCaseVideo, pickThemeVideo } from '@/utils/opcMediaAssets'
import { resolveOpcAvatar } from '@/utils/opcAvatarResolver'
import { hashSeed } from '@/utils/signedNebulaLayout'

const INDUSTRY_SCENES: Record<string, readonly string[]> = {
  短视频: THEME_MEDIA.eventPromo.images,
  设计: [...THEME_MEDIA.exhibition.images, ...THEME_MEDIA.sculpture.images],
  活动策划: THEME_MEDIA.eventPromo.images,
  文案服务: THEME_MEDIA.urbanDesign.images,
  技术开发: THEME_MEDIA.urbanDesign.images,
  政务类: THEME_MEDIA.eventPromo.images,
  企业商业: [...THEME_MEDIA.exhibition.images, ...THEME_MEDIA.urbanDesign.images],
  品牌: THEME_MEDIA.exhibition.images,
}

const DEFAULT_SCENES = THEME_MEDIA.urbanDesign.images

const TITLE_SCENE_HINTS: { pattern: RegExp; scenes: readonly string[] }[] = [
  { pattern: /雕塑|广场|公共艺术|梨乡/, scenes: THEME_MEDIA.sculpture.images },
  { pattern: /展厅|VI|视觉|导视|标识|品牌|设计/, scenes: [...THEME_MEDIA.exhibition.images, ...THEME_MEDIA.sculpture.images] },
  { pattern: /活动|会展|赛事|策划|亮化|宣传|短视频|拍摄/, scenes: THEME_MEDIA.eventPromo.images },
  { pattern: /城市|规划|园区|商业空间/, scenes: THEME_MEDIA.urbanDesign.images },
  { pattern: /政务|政策|政府|市政|工会/, scenes: INDUSTRY_SCENES.政务类! },
  { pattern: /技术|数字|孪生|系统|开发/, scenes: INDUSTRY_SCENES.技术开发! },
  { pattern: /文案|宣传册|新媒体|运营/, scenes: INDUSTRY_SCENES.文案服务! },
]

function pickDistinct(scenes: readonly string[], count: number, seed: string): string[] {
  const pool = [...new Set(scenes)]
  const out: string[] = []
  let h = hashSeed(seed)
  while (out.length < count && pool.length > 0) {
    const idx = Math.floor(h * pool.length) % pool.length
    out.push(pool.splice(idx, 1)[0]!)
    h = hashSeed(`${seed}-${out.length}-${h}`)
  }
  return out
}

function scenesForIndustry(industry: string, orderTitle: string): readonly string[] {
  for (const { pattern, scenes } of TITLE_SCENE_HINTS) {
    if (pattern.test(orderTitle)) return scenes
  }
  return INDUSTRY_SCENES[industry] ?? DEFAULT_SCENES
}

export function resolveHistoryOrderMedia(
  seed: string,
  orderTitle: string,
  demandIndustry: string,
  supplyIndustry: string,
  demandParty: string,
  supplyParty: string,
  _entAvatar?: string,
  entId?: string,
) {
  const h = hashSeed(seed)
  const demandScenes = scenesForIndustry(demandIndustry, orderTitle)
  const supplyScenes = scenesForIndustry(supplyIndustry, orderTitle)
  const merged = [...new Set([...demandScenes, ...supplyScenes, ...DEFAULT_SCENES])]

  const galleryUrls = pickDistinct(merged, 4, `${seed}-gallery`)
  const heroPosterUrl = galleryUrls[0] ?? demandScenes[0] ?? OPC_SCENES.civicPlaza
  const demandSceneUrl = demandScenes[Math.floor(h * demandScenes.length) % demandScenes.length] ?? heroPosterUrl
  const supplySceneUrl =
    supplyScenes[Math.floor(hashSeed(`${seed}-supply`) * supplyScenes.length) % supplyScenes.length] ??
    galleryUrls[1] ??
    heroPosterUrl

  const videoTheme =
    /雕塑|广场|古建|院落|梨乡/.test(orderTitle) ? 'heritagePromo' : 'cityPromo'

  const heroVideoUrl = entId
    ? getOpcCaseVideo(entId, Math.floor(h * 3), videoTheme)
    : pickThemeVideo(videoTheme, Math.floor(h * THEME_VIDEOS[videoTheme].videos.length))

  const merchantAvatarUrl = resolveOpcAvatar(entId ?? `merchant-${supplyParty}`, supplyParty)

  return {
    heroVideoUrl,
    heroPosterUrl,
    galleryUrls,
    merchantAvatarUrl,
    demandSceneUrl,
    supplySceneUrl,
    demandSceneLabel: `${demandParty.slice(0, 10)} · ${demandIndustry}`,
    supplySceneLabel: `${supplyParty} · ${supplyIndustry}`,
  }
}
