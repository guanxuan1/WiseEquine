import type { StoryId } from './stories'

export const informationPages = [
  { label: '系统公告', href: '/notices' },
  { label: '联系我们', href: '/contact' },
]

export interface PortalTopic {
  slug: StoryId
  title: string
}

export const publishedTopics: PortalTopic[] = [
  { slug: 'bloodlines', title: '种源与血统' },
  { slug: 'sunflower', title: '太阳花马档案' },
  { slug: 'pasture', title: '草原牧养与流通' },
  { slug: 'racing', title: '赛场与冠军马' },
]

function publicSiteUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url.href
  } catch {
    // An unconfigured or malformed destination stays visible as a reserved service.
  }
  return null
}

export const internalSites = [
  { label: '种源档案库', href: publicSiteUrl(import.meta.env.VITE_BREEDING_SITE_URL) },
  { label: '牧场管理', href: publicSiteUrl(import.meta.env.VITE_RANCH_SITE_URL) },
  { label: '产销服务', href: publicSiteUrl(import.meta.env.VITE_TRADE_SITE_URL) },
  { label: '赛事数据', href: publicSiteUrl(import.meta.env.VITE_RACING_SITE_URL) },
]
