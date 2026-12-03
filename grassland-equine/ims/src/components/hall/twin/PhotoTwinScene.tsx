import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { DemandTemplateKey, DemandTwinScene } from '@/types/exhibition'
import { buildTwinCallouts } from '@/utils/twinCalloutLayouts'
import { TwinCalloutScreenOverlay } from './TwinCalloutScreenOverlay'
import { TwinSceneBadge, TwinSceneFooter } from './TwinSceneChrome'

const PHOTO_BADGES: Partial<Record<DemandTemplateKey, { tag: string; sub: string; accent: string }>> = {
  gov_promo: {
    tag: 'GOV PROMO',
    sub: '政务宣传片 · 拍摄取景',
    accent: '#ff4757',
  },
  media_studio: {
    tag: 'MEDIA STUDIO',
    sub: '传媒制作 · 内容产出',
    accent: '#ff4757',
  },
  event_hall: {
    tag: 'EVENT VENUE',
    sub: '活动会场 · 执行区域',
    accent: '#ff4757',
  },
  brand_studio: {
    tag: 'BRAND STUDIO',
    sub: '品牌工作室 · 交付区域',
    accent: '#ff4757',
  },
}

interface PhotoTwinSceneProps {
  scene: DemandTwinScene
  orderTitle?: string
  showExplosion: boolean
  compact?: boolean
  inline?: boolean
}

export function PhotoTwinScene({ scene, orderTitle, showExplosion, compact = false, inline = false }: PhotoTwinSceneProps) {
  const badge = (scene.templateKey && PHOTO_BADGES[scene.templateKey]) ?? {
    tag: 'PHOTO TWIN',
    sub: '实景空间 · 标注预览',
    accent: '#ff4757',
  }

  const callouts = useMemo(
    () => buildTwinCallouts(scene.explosionLayers, scene.sceneType, scene.hotspot, badge.accent),
    [scene.explosionLayers, scene.sceneType, scene.hotspot, badge.accent],
  )

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-black ${
        compact
          ? 'rounded-none border-0'
          : inline
            ? 'rounded-xl border border-white/[0.06]'
            : 'rounded-2xl border border-white/[0.06]'
      }`}
    >
      <motion.div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${scene.heroImageUrl})` }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_45%,transparent_30%,rgba(0,0,0,0.55)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

      {!compact && <TwinCalloutScreenOverlay callouts={callouts} visible={showExplosion} narrow={inline} />}

      {!compact && (
        <TwinSceneBadge title={badge.tag} sub={badge.sub} accent={badge.accent} compact={inline} />
      )}

      {!compact && (
        <TwinSceneFooter
          title={orderTitle ?? scene.title}
          narrative={scene.narrative}
          hint="四角信息标注 · 不遮挡画面主体"
          compact={inline}
        />
      )}
    </div>
  )
}
