import { Suspense, useLayoutEffect, useState, useEffect, useMemo, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bounds } from '@react-three/drei'
import * as THREE from 'three'
import { motion } from 'framer-motion'
import type { DemandTwinScene } from '@/types/exhibition'
import { CourtyardWireframeScene } from './CourtyardWireframeScene'
import { ConferenceTwinScene } from './ConferenceTwinScene'
import { BrandShowroomScene } from './BrandShowroomScene'
import { PlazaWireframeScene } from './PlazaWireframeScene'
import { GltfTwinScene } from './GltfTwinScene'
import { PhotoTwinScene } from './PhotoTwinScene'
import { buildTwinCallouts } from '@/utils/twinCalloutLayouts'
import { TwinCalloutScreenOverlay } from './TwinCalloutScreenOverlay'
import { TwinSceneBadge, TwinSceneFooter } from './TwinSceneChrome'

interface DemandTwinViewProps {
  scene: DemandTwinScene
  orderTitle?: string
  /** 迷你预览模式：无爆炸标注、无大段文案 */
  compact?: boolean
  /** 侧栏内展开：保留标注与文案，尺寸适配窄面板 */
  inline?: boolean
}

function KickDemandFrame() {
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    invalidate()
  }, [invalidate])
  return null
}

function CompactPhotoPreview({ src }: { src?: string }) {
  if (!src) return <div className="h-full w-full bg-[#0a1220]" />
  return (
    <img
      src={src}
      alt=""
      decoding="async"
      loading="lazy"
      className="h-full w-full object-cover"
    />
  )
}

function CanvasTwinShell({
  scene,
  orderTitle,
  showExplosion,
  children,
  badge,
  hint,
  accent,
  compact = false,
  inline = false,
}: {
  scene: DemandTwinScene
  orderTitle?: string
  showExplosion: boolean
  children: ReactNode
  badge?: { title: string; sub: string }
  hint?: string
  accent: string
  compact?: boolean
  inline?: boolean
}) {
  const callouts = useMemo(
    () => buildTwinCallouts(scene.explosionLayers, scene.sceneType, scene.hotspot, accent),
    [scene.explosionLayers, scene.sceneType, scene.hotspot, accent],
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
      {!compact && scene.heroImageUrl && (
        <motion.div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${scene.heroImageUrl})` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.2 }}
        />
      )}
      <Canvas
        dpr={[1, 1]}
        frameloop={compact || inline ? 'demand' : 'always'}
        className="absolute inset-0"
        gl={{
          antialias: !(compact || inline),
          powerPreference: compact || inline ? 'low-power' : 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: compact || inline ? 1.05 : 1.35,
          failIfMajorPerformanceCaveat: false,
        }}
      >
        <Suspense fallback={null}>
          <Bounds fit clip observe={!compact && !inline} margin={compact || inline ? 1.1 : 1.35}>
            {children}
          </Bounds>
          {(compact || inline) && <KickDemandFrame />}
        </Suspense>
      </Canvas>
      {!compact && (
        <TwinCalloutScreenOverlay callouts={callouts} visible={showExplosion} narrow={inline} />
      )}
      {!compact && (
        <>
          <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_90%_80%_at_50%_50%,transparent_42%,rgba(0,0,0,0.55)_100%)]" />
          <div
            className="pointer-events-none absolute inset-0 z-[5] opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(212,167,77,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(212,167,77,0.5) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </>
      )}
      {!compact && badge && (
        <TwinSceneBadge title={badge.title} sub={badge.sub} accent={accent} compact={inline} />
      )}
      {!compact && (
        <TwinSceneFooter
          title={orderTitle ?? scene.title}
          narrative={scene.narrative}
          hint={hint}
          compact={inline}
        />
      )}
    </div>
  )
}

export function DemandTwinView({ scene, orderTitle, compact = false, inline = false }: DemandTwinViewProps) {
  const [showExplosion, setShowExplosion] = useState(false)

  useEffect(() => {
    if (compact) return
    const t = setTimeout(() => setShowExplosion(true), inline ? 400 : 800)
    return () => clearTimeout(t)
  }, [scene.sceneType, scene.title, compact, inline])

  const isPhoto =
    scene.sceneType === 'photo_space' ||
    scene.sceneType === 'generic_space' ||
    (!scene.modelUrl &&
      scene.sceneType !== 'courtyard_sculpture' &&
      scene.sceneType !== 'plaza_sculpture' &&
      scene.sceneType !== 'conference_backdrop' &&
      scene.sceneType !== 'brand_showroom' &&
      scene.sceneType !== 'gltf_model')

  const compact3d =
    compact &&
    (scene.sceneType === 'plaza_sculpture' ||
      scene.sceneType === 'courtyard_sculpture' ||
      scene.sceneType === 'conference_backdrop' ||
      scene.sceneType === 'brand_showroom' ||
      scene.sceneType === 'gltf_model')

  if (compact && !compact3d) {
    return <CompactPhotoPreview src={scene.heroImageUrl} />
  }

  if (inline && scene.heroImageUrl) {
    return (
      <PhotoTwinScene
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        compact={false}
        inline
      />
    )
  }

  if (isPhoto && scene.heroImageUrl) {
    return (
      <PhotoTwinScene
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        compact={compact}
        inline={inline}
      />
    )
  }

  if (scene.sceneType === 'plaza_sculpture') {
    const plazaLabel = /梨乡|魏县|魏城/.test(scene.title) ? '魏城镇广场' : '城市广场'
    const wireframe = <PlazaWireframeScene hotspot={scene.hotspot} plazaLabel={plazaLabel} />
    return (
      <CanvasTwinShell
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        accent="#d4a74d"
        compact={compact}
        inline={inline}
        badge={{ title: 'PLAZA WIREFRAME', sub: `${plazaLabel} · 雕塑方案孪生` }}
        hint="拖拽旋转 · 四角信息标注"
      >
        {scene.modelUrl ? (
          <GltfTwinScene modelUrl={scene.modelUrl} hotspot={scene.hotspot} fallback={wireframe} />
        ) : (
          wireframe
        )}
      </CanvasTwinShell>
    )
  }

  if (scene.sceneType === 'courtyard_sculpture') {
    const wireframe = <CourtyardWireframeScene hotspot={scene.hotspot} />
    return (
      <CanvasTwinShell
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        accent="#ff7a45"
        compact={compact}
        inline={inline}
        badge={{ title: 'SIHEYUAN WIREFRAME', sub: '古建院落 · 商业活化孪生' }}
        hint="拖拽旋转 · 四角信息标注"
      >
        {scene.modelUrl ? (
          <GltfTwinScene modelUrl={scene.modelUrl} hotspot={scene.hotspot} fallback={wireframe} />
        ) : (
          wireframe
        )}
      </CanvasTwinShell>
    )
  }

  if (scene.sceneType === 'conference_backdrop') {
    return (
      <CanvasTwinShell
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        accent="#fbbf24"
        compact={compact}
        inline={inline}
        badge={{ title: 'VENUE TWIN', sub: '会场背板 · 数字孪生' }}
        hint="拖拽旋转 · 四角信息标注"
      >
        {scene.modelUrl ? (
          <GltfTwinScene
            modelUrl={scene.modelUrl}
            hotspot={scene.hotspot}
            fallback={<ConferenceTwinScene hotspot={scene.hotspot} />}
          />
        ) : (
          <ConferenceTwinScene hotspot={scene.hotspot} />
        )}
      </CanvasTwinShell>
    )
  }

  if (scene.sceneType === 'brand_showroom') {
    return (
      <CanvasTwinShell
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        accent="#d4a74d"
        compact={compact}
        inline={inline}
        badge={{ title: 'BRAND SHOWROOM', sub: '品牌展厅 · VI 交付区' }}
        hint="拖拽旋转 · 四角信息标注"
      >
        <BrandShowroomScene hotspot={scene.hotspot} />
      </CanvasTwinShell>
    )
  }

  if (scene.sceneType === 'gltf_model' && scene.modelUrl) {
    return (
      <CanvasTwinShell
        scene={scene}
        orderTitle={orderTitle}
        showExplosion={showExplosion}
        accent="#ff7a45"
        compact={compact}
        inline={inline}
        hint="3D 模型预览 · 标注为核心区域"
      >
        <GltfTwinScene
          modelUrl={scene.modelUrl}
          hotspot={scene.hotspot}
          fallback={<CourtyardWireframeScene hotspot={scene.hotspot} />}
        />
      </CanvasTwinShell>
    )
  }

  return (
    <PhotoTwinScene
      scene={scene}
      orderTitle={orderTitle}
      showExplosion={showExplosion}
      compact={compact}
      inline={inline}
    />
  )
}
