import type { OpcPortfolio, PortfolioCase, ServiceMapNode } from '@/types/exhibition'
import { CHANGCHUN_POI } from '@/utils/changchunGeoMap'
import {
  THEME_MEDIA,
  parseEntrepreneurIndex,
  pickThemeVideo,
  type CaseVideoTheme,
} from '@/utils/opcMediaAssets'

const PLACES = [
  '魏县',
  '梨乡',
  '世界工厂',
  '电商园',
  '东部产业区',
  '魏城镇',
  '德政镇',
  '胡庄镇',
  '牙里镇',
  '回隆镇',
  '北皋镇',
  '院堡镇',
  '张二庄',
  '大马村',
  '车往镇',
  '边马镇',
  '沙口集',
  '东代固',
  '仕望集',
  '棘针寨',
  '南双庙',
  '县政务中心',
  '梨园',
  '标准件市场',
] as const

const FORMS = ['一期', '专项', '升级', '试点', '交付', '年度', '落地', '方案'] as const

const POI_CYCLE = ['factory', 'ecom', 'east', 'tour', 'weicheng', 'dezheng', 'shizheng', 'chuanmei'] as const

const SKILL_WORK: Record<string, readonly string[]> = {
  短视频: ['短视频矩阵', '产销切片', '直播成片', '竖屏投放', '纪录短片', 'MG动画'],
  剪辑: ['精剪成片', '多机位剪辑', '花絮快剪', '混剪包装', '片头片尾', '字幕包装'],
  设计: ['视觉系统', '导视设计', '包装设计', '海报系统', '空间美陈', '物料延展'],
  品牌: ['VI手册', '品牌升级', 'IP形象', '识别规范', '品牌故事', '应用系统'],
  活动策划: ['活动执行', '发布会', '职工嘉年华', '节庆策划', '开园仪式', '路演'],
  文案服务: ['文案撰写', '政策解读', '详情页', '讲解词', '脚本', '软文'],
  技术开发: ['小程序', '数据看板', '官网改版', '预约系统', '数字展厅', '信息采集端'],
}

type ThemeKey = keyof typeof THEME_MEDIA

const SKILL_THEME: Record<string, { images: ThemeKey; video: CaseVideoTheme }> = {
  短视频: { images: 'eventPromo', video: 'cityPromo' },
  剪辑: { images: 'eventPromo', video: 'cityPromo' },
  设计: { images: 'exhibition', video: 'heritagePromo' },
  品牌: { images: 'exhibition', video: 'heritagePromo' },
  活动策划: { images: 'eventPromo', video: 'cityPromo' },
  文案服务: { images: 'urbanDesign', video: 'cityPromo' },
  技术开发: { images: 'urbanDesign', video: 'cityPromo' },
}

function worksFor(skill: string): readonly string[] {
  return SKILL_WORK[skill] ?? SKILL_WORK['设计']!
}

function themeFor(skill: string) {
  return SKILL_THEME[skill] ?? SKILL_THEME['设计']!
}

/** 稳定下标：ent-001 → 0，ent-gen-12 → 312，其它哈希 */
export function opcProjectIndex(entrepreneurId: string): number {
  const m = entrepreneurId.match(/(\d+)/g)
  if (m) {
    const n = parseInt(m[m.length - 1] ?? '1', 10)
    if (/gen/i.test(entrepreneurId)) return 300 + n
    if (/trainee/i.test(entrepreneurId)) return 600 + n
    return Math.max(0, n - 1)
  }
  return parseEntrepreneurIndex(entrepreneurId)
}

/** 每人每条案例标题互不重复（组合空间 > 248×3） */
export function uniqueProjectTitle(index: number, skill: string): string {
  const works = worksFor(skill)
  const p = PLACES.length
  const w = works.length
  const f = FORMS.length
  const space = p * w * f
  const mixed = ((index * 17 + 5) % space + space) % space
  const place = PLACES[mixed % p]!
  const work = works[Math.floor(mixed / p) % w]!
  const form = FORMS[Math.floor(mixed / (p * w)) % f]!
  return `${place}${work}${form}`
}

function rotate<T>(arr: readonly T[], offset: number): T[] {
  if (arr.length === 0) return []
  return arr.map((_, i) => arr[(i + offset) % arr.length]!)
}

function buildCase(
  entrepreneurId: string,
  slot: number,
  skill: string,
  index: number,
): PortfolioCase {
  const theme = themeFor(skill)
  const images = rotate(THEME_MEDIA[theme.images].images, index + slot)
  const title = uniqueProjectTitle(index * 3 + slot, skill)
  const id = `case-${entrepreneurId}-${slot + 1}`
  const videoFirst = /短视频|剪辑|活动策划/.test(skill) || slot === 1
  if (videoFirst) {
    return {
      id,
      title,
      subtitle: `${THEME_MEDIA[theme.images].label} · ${skill}`,
      cover: images[0]!,
      mediaType: 'video',
      videoUrl: pickThemeVideo(theme.video, index + slot),
      posterUrl: images[1] ?? images[0],
    }
  }
  return {
    id,
    title,
    subtitle: `${THEME_MEDIA[theme.images].label} · ${skill}`,
    cover: images[0]!,
    mediaType: 'gallery',
    galleryItems: images.map((url, i) => ({
      url,
      caption: `0${i + 1} · ${title}`,
    })),
    posterUrl: images[0],
  }
}

export function buildUniqueOpcPortfolio(
  entrepreneurId: string,
  name?: string,
  skills: string[] = [],
): OpcPortfolio {
  const index = opcProjectIndex(entrepreneurId)
  const skillA = skills[0] ?? '设计'
  const skillB = skills[1] ?? (skillA === '短视频' ? '剪辑' : '短视频')
  const skillC = skills[2] ?? (skillA === '技术开发' ? '品牌' : '技术开发')
  const cases = [skillA, skillB, skillC].map((skill, slot) =>
    buildCase(entrepreneurId, slot, skill, index),
  )

  const serviceMap: ServiceMapNode[] = [0, 1, 2, 3].map((i) => {
    const poiKey = POI_CYCLE[(index + i) % POI_CYCLE.length]!
    const c = cases[i % cases.length]!
    return {
      id: `n${i + 1}`,
      poiKey,
      label: CHANGCHUN_POI[poiKey]?.label ?? '魏县',
      caseId: c.id,
      projectTitle: c.title,
    }
  })

  const studio = name && name.length > 0 ? `${name.slice(0, 1)}氏工作室` : '独立承接'
  return {
    tagline: `${skillA} · ${cases[0]?.title ?? '专项交付'} · ${studio}`,
    mapUrl: '/data/geo/weixian-districts.json',
    mapRegion: `魏县 · ${PLACES[index % PLACES.length]}服务落点`,
    serviceMap,
    cases,
  }
}
