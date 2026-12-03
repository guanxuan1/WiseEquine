import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import type { DemandTwinScene } from '@/types/exhibition'
import {
  GlowHotspotRing,
  GlowWireBlock,
  TWIN_GLOW_THEMES,
  TwinOrbitControls,
  TwinScanArcs,
  TwinSceneLighting,
  TwinTechFloor,
  type TwinGlowTheme,
} from './twinGlowKit'

function GlowRingPath({
  radius,
  y = 0.03,
  theme = TWIN_GLOW_THEMES.gold,
  segments = 96,
  opacity = 0.45,
}: {
  radius: number
  y?: number
  theme?: TwinGlowTheme
  segments?: number
  opacity?: number
}) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <ringGeometry args={[radius - 0.05, radius + 0.05, segments]} />
      <meshBasicMaterial
        color={theme.primary}
        transparent
        opacity={opacity}
        wireframe
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  )
}

function RadialAxis({
  count,
  outerR,
  theme,
}: {
  count: number
  outerR: number
  theme: TwinGlowTheme
}) {
  const lines = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      pts.push(new THREE.Vector3(0, 0.06, 0))
      pts.push(new THREE.Vector3(Math.sin(a) * outerR * 0.92, 0.06, Math.cos(a) * outerR * 0.92))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [count, outerR])

  return (
    <lineSegments geometry={lines} raycast={() => null}>
      <lineBasicMaterial
        color={theme.primary}
        transparent
        opacity={0.22}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  )
}

function CurvedWallSegment({
  radius,
  angle,
  span = 0.55,
  blockCount = 8,
}: {
  radius: number
  angle: number
  span?: number
  blockCount?: number
}) {
  const theme = TWIN_GLOW_THEMES.gold
  const blocks = useMemo(() => {
    const out: { pos: [number, number, number]; rot: [number, number, number] }[] = []
    for (let i = 0; i < blockCount; i++) {
      const t = (i / (blockCount - 1) - 0.5) * span
      const a = angle + t
      out.push({
        pos: [Math.sin(a) * radius, 0.38, Math.cos(a) * radius],
        rot: [0, a, 0],
      })
    }
    return out
  }, [radius, angle, span, blockCount])

  return (
    <group>
      {blocks.map((b, i) => (
        <GlowWireBlock
          key={i}
          args={[1.6, 0.75, 0.12]}
          position={b.pos}
          rotation={b.rot}
          theme={theme}
          fillOpacity={0.12}
        />
      ))}
    </group>
  )
}

function PerimeterMarkers({ radius, count, theme }: { radius: number; count: number; theme: TwinGlowTheme }) {
  const markers = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2
      return {
        pos: [Math.sin(a) * radius, 0.22, Math.cos(a) * radius] as [number, number, number],
      }
    })
  }, [radius, count])

  return (
    <group>
      {markers.map((m, i) => (
        <GlowWireBlock key={i} args={[0.18, 0.44, 0.18]} position={m.pos} theme={theme} fillOpacity={0.08} />
      ))}
    </group>
  )
}

/** 中央施工区 — 脉冲高亮台基 */
function ConstructionZone({ radius }: { radius: number }) {
  const padRef = useRef<THREE.Mesh>(null)
  const scanRef = useRef<THREE.Mesh>(null)
  const beaconRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pulse = 0.5 + Math.sin(t * 2.1) * 0.22

    if (padRef.current) {
      const mat = padRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.65 + pulse * 0.35
      mat.opacity = 0.52 + pulse * 0.18
    }
    if (scanRef.current) {
      scanRef.current.rotation.z = t * 0.35
      const mat = scanRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.55 + Math.sin(t * 3) * 0.25
    }
    if (beaconRef.current) {
      beaconRef.current.intensity = 1.1 + pulse * 0.6
    }
  })

  return (
    <group>
      <pointLight ref={beaconRef} position={[0, 1.2, 0]} color="#ffaa44" intensity={1.2} distance={8} decay={2} />

      <mesh ref={padRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <circleGeometry args={[radius, 72]} />
        <meshStandardMaterial
          color="#2a1808"
          emissive="#ff9922"
          emissiveIntensity={0.7}
          transparent
          opacity={0.58}
          metalness={0.85}
          roughness={0.18}
        />
        <Edges color="#ffcc66" threshold={8} />
      </mesh>

      <mesh ref={scanRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <ringGeometry args={[radius * 0.88, radius * 1.02, 64, 1, 0, Math.PI * 1.35]} />
        <meshBasicMaterial
          color="#ffcc55"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <ringGeometry args={[radius * 0.96, radius * 1.08, 72]} />
        <meshBasicMaterial
          color="#ffaa33"
          transparent
          opacity={0.75}
          wireframe
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        const x = Math.sin(a) * radius * 0.82
        const z = Math.cos(a) * radius * 0.82
        return (
          <mesh key={i} position={[x, 0.28, z]}>
            <boxGeometry args={[0.08, 0.56, 0.08]} />
            <meshStandardMaterial
              color="#1a1008"
              emissive="#ffaa44"
              emissiveIntensity={0.9}
              metalness={0.9}
              roughness={0.15}
            />
            <Edges color="#ffe08a" threshold={1} />
          </mesh>
        )
      })}

    </group>
  )
}

interface PlazaWireframeSceneProps {
  hotspot: DemandTwinScene['hotspot']
  plazaLabel?: string
}

/** 城市广场线稿孪生 — 发光科技风 */
export function PlazaWireframeScene({ hotspot }: PlazaWireframeSceneProps) {
  const theme = TWIN_GLOW_THEMES.gold
  const outerR = 6.2
  const constructionR = 2.55
  const arcAngles = useMemo(() => [0.28, 0.95, 1.62, 2.38, 3.12, 3.88, 4.62, 5.38], [])

  return (
    <>
      <TwinSceneLighting theme={theme} />
      <TwinTechFloor size={outerR * 2.2} theme={theme} />
      <TwinScanArcs radius={outerR} theme={theme} />

      <RadialAxis count={12} outerR={outerR} theme={theme} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[outerR, 96]} />
        <meshStandardMaterial
          color="#06080c"
          transparent
          opacity={0.4}
          emissive={theme.secondary}
          emissiveIntensity={0.18}
          metalness={0.92}
          roughness={0.12}
        />
        <Edges color={theme.primary} threshold={1} />
      </mesh>

      <GlowRingPath radius={outerR - 0.28} theme={theme} opacity={0.5} />
      <GlowRingPath radius={outerR * 0.84} y={0.035} theme={theme} opacity={0.38} />
      <GlowRingPath radius={outerR * 0.68} y={0.04} theme={theme} opacity={0.32} />
      <GlowRingPath radius={outerR * 0.52} y={0.045} theme={theme} opacity={0.28} />
      <GlowRingPath radius={outerR * 0.36} y={0.05} theme={theme} opacity={0.22} />

      <PerimeterMarkers radius={outerR * 0.94} count={24} theme={theme} />

      {arcAngles.map((a, i) => (
        <CurvedWallSegment key={i} radius={outerR * 0.64} angle={a} span={0.38} blockCount={7} />
      ))}

      <ConstructionZone radius={constructionR} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.18, 0]}>
        <ringGeometry args={[constructionR * 0.55, constructionR * 0.62, 64]} />
        <meshStandardMaterial
          color="#0c0e14"
          emissive={theme.secondary}
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.15}
        />
        <Edges color={theme.primary} threshold={1} />
      </mesh>

      <GlowWireBlock args={[4.8, 0.18, 4.8]} position={[0, 0.28, 0]} theme={theme} fillOpacity={0.14} accent="#ffcc88" />
      <GlowWireBlock args={[3.2, 0.14, 3.2]} position={[0, 0.38, 0]} theme={theme} fillOpacity={0.12} />

      <GlowWireBlock args={[0.62, 0.38, 0.62]} position={[0, 0.62, 0]} theme={theme} highlight accent="#ffcc55" />
      <GlowWireBlock args={[0.48, 2.55, 0.48]} position={[0, 1.95, 0]} theme={theme} highlight />
      <GlowWireBlock args={[0.38, 0.85, 0.38]} position={[0, 3.35, 0]} theme={theme} accent={theme.primary} highlight />
      <GlowWireBlock args={[0.55, 0.1, 0.55]} position={[0, 3.82, 0]} theme={theme} accent="#ffe8a8" highlight />

      <GlowHotspotRing x={hotspot.x} z={hotspot.z} size={hotspot.size} color={theme.hotspot} />

      <TwinOrbitControls target={[0, 1, 0]} autoRotateSpeed={0.24} />
    </>
  )
}
