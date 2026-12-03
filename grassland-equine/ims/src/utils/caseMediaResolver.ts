import type { PortfolioCase, CaseMediaType, CaseGalleryItem } from '@/types/exhibition'

export interface ResolvedCaseMedia {
  type: CaseMediaType
  videoSrc?: string
  imageSrc?: string
  galleryItems?: CaseGalleryItem[]
  linkUrl?: string
  linkLabel?: string
  poster?: string
}

function normalizeGallery(c: PortfolioCase): CaseGalleryItem[] {
  if (c.galleryItems?.length) return c.galleryItems
  if (c.gallery?.length) return c.gallery.map((url) => ({ url }))
  if (c.longImage) return [{ url: c.longImage, caption: '案例详情' }, { url: c.cover, caption: '项目概览' }]
  return [{ url: c.cover, caption: '项目概览' }]
}

export function inferCaseMediaType(c: PortfolioCase): CaseMediaType {
  if (c.mediaType) return c.mediaType
  if (c.videoUrl) return 'video'
  if (c.galleryItems?.length || c.gallery?.length) return 'gallery'
  if (c.imageUrl || c.longImage) return 'image'
  if (c.linkUrl) return 'link'
  return 'image'
}

export function resolveCaseMedia(c: PortfolioCase): ResolvedCaseMedia {
  const type = inferCaseMediaType(c)
  const poster = c.posterUrl ?? c.cover

  switch (type) {
    case 'video':
      return { type, videoSrc: c.videoUrl, poster }
    case 'gallery':
      return { type, galleryItems: normalizeGallery(c), poster }
    case 'link':
      return {
        type,
        linkUrl: c.linkUrl,
        linkLabel: c.linkLabel ?? '查看项目详情',
        imageSrc: c.imageUrl ?? c.cover,
        poster,
      }
    case 'image':
    default:
      return { type: 'image', imageSrc: c.imageUrl ?? c.longImage ?? c.cover, poster }
  }
}

export const CASE_MEDIA_LABEL: Record<CaseMediaType, string> = {
  video: '视频',
  image: '图文',
  gallery: '图集',
  link: '外链',
}
