import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import type { DemandTwinScene } from '@/types/exhibition'
import {
  GlowHotspotRing,
  GlowPitchedRoof,
  GlowWireBlock,
  TWIN_GLOW_THEMES,
  TwinOrbitControls,
  TwinScanArcs,
  TwinSceneLighting,
  TwinTechFloor,
} from './twinGlowKit'

function CourtyardTree({ position }: { position: [number, number, number] }) {
  const theme = TWIN_GLOW_THEMES.amber
  const branches = useMemo(
    () =>
      [
        [0.42, 0, 0.05],
        [-0.38, 0.18, 0.12],
        [0.28, -0.22, 0.08],
        [0.05, 0.12, 0.38],
      ] as [number, number, number][],
    [],
  )

  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 1.0, 8]} />
        <meshStandardMaterial
          color="#050508"
          emissive={theme.secondary}
          emissiveIntensity={0.18}
          metalness={0.82}
          roughness={0.22}
        />
        <Edges color={theme.primary} threshold={8} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial
          color="#050508"
          transparent
          opacity={0.35}
          emissive={theme.secondary}
          emissiveIntensity={0.25}
          metalness={0.75}
          roughness={0.28}
        />
        <Edges color={theme.primary} threshold={6} />
      </mesh>
      {branches.map((b, i) => (
        <mesh
          key={i}
          position={[b[0] * 0.35, 0.95 + i * 0.04, b[2] * 0.35]}
          rotation={[b[0] * 0.5, b[2], b[1] * 0.5]}
        >
          <cylinderGeometry args={[0.018, 0.028, 0.48, 4]} />
          <Edges color={theme.primary} threshold={8} />
        </mesh>
      ))}
    </group>
  )
}

function LatticeWindows({
  width,
  height,
  count,
  position,
  rotation = [0, 0, 0] as [number, number, number],
}: {
  width: number
  height: number
  count: number
  position: [number, number, number]
  rotation?: [number, number, number]
}) {
  const theme = TWIN_GLOW_THEMES.amber
  const gap = width / (count + 1)
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} position={[(i + 1) * gap - width / 2, 0, 0]}>
          <planeGeometry args={[gap * 0.52, height * 0.52]} />
          <meshStandardMaterial
            color="#050508"
            transparent
            opacity={0.1}
            emissive={theme.secondary}
            emissiveIntensity={0.16}
          />
          <Edges color={theme.primary} threshold={5} />
        </mesh>
      ))}
    </group>
  )
}

function VerandaColumns({
  span,
  count,
  position,
  facingZ = true,
}: {
  span: number
  count: number
  position: [number, number, number]
  facingZ?: boolean
}) {
  const theme = TWIN_GLOW_THEMES.amber
  const step = span / (count - 1)
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => {
        const t = (i - (count - 1) / 2) * step
        const pos: [number, number, number] = facingZ ? [t, 0.42, 0] : [0, 0.42, t]
        return (
          <mesh key={i} position={pos}>
            <cylinderGeometry args={[0.045, 0.055, 0.84, 8]} />
            <meshStandardMaterial
              color="#06060a"
              emissive={theme.secondary}
              emissiveIntensity={0.2}
              metalness={0.88}
              roughness={0.18}
            />
            <Edges color={theme.primary} threshold={6} />
          </mesh>
        )
      })}
    </group>
  )
}

function MoonGate({
  position,
  width,
  height,
}: {
  position: [number, number, number]
  width: number
  height: number
}) {
  const theme = TWIN_GLOW_THEMES.amber
  const pillarW = 0.14
  return (
    <group position={position}>
      <GlowWireBlock
        args={[pillarW, height, pillarW]}
        position={[-width / 2 + pillarW / 2, height / 2, 0]}
        theme={theme}
        accent={theme.hotspot}
        highlight
      />
      <GlowWireBlock
        args={[pillarW, height, pillarW]}
        position={[width / 2 - pillarW / 2, height / 2, 0]}
        theme={theme}
        accent={theme.hotspot}
        highlight
      />
      <mesh position={[0, height - 0.06, 0]}>
        <boxGeometry args={[width, 0.1, pillarW * 1.2]} />
        <meshStandardMaterial
          color="#08080c"
          emissive={theme.hotspot}
          emissiveIntensity={0.55}
          metalness={0.9}
          roughness={0.15}
        />
        <Edges color={theme.primary} />
      </mesh>
      <mesh position={[0, height * 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[width * 0.22, 0.035, 8, 24, Math.PI]} />
        <meshStandardMaterial
          color="#06060a"
          emissive={theme.primary}
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.2}
        />
        <Edges color={theme.hotspot} threshold={4} />
      </mesh>
    </group>
  )
}

function CornerTower({ position }: { position: [number, number, number] }) {
  const theme = TWIN_GLOW_THEMES.amber
  return (
    <group position={position}>
      <GlowWireBlock args={[0.55, 1.35, 0.55]} position={[0, 0.675, 0]} theme={theme} fillOpacity={0.16} />
      <GlowPitchedRoof width={0.72} depth={0.72} rise={0.38} position={[0, 1.35, 0]} theme={theme} />
      <mesh position={[0, 1.72, 0]}>
        <boxGeometry args={[0.12, 0.18, 0.12]} />
        <meshStandardMaterial color="#08080c" emissive={theme.hotspot} emissiveIntensity={0.6} />
        <Edges color={theme.primary} />
      </mesh>
    </group>
  )
}

function CourtyardPaving({ size }: { size: number }) {
  const theme = TWIN_GLOW_THEMES.amber
  const tiles = useMemo(() => {
    const n = 5
    const step = size / n
    const out: [number, number, number][] = []
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((i + j) % 2 === 0) continue
        out.push([(i - n / 2 + 0.5) * step, 0.035, (j - n / 2 + 0.5) * step])
      }
    }
    return out
  }, [size])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <planeGeometry args={[size * 0.92, size * 0.92]} />
        <meshStandardMaterial
          color="#08060a"
          transparent
          opacity={0.35}
          emissive={theme.secondary}
          emissiveIntensity={0.08}
          metalness={0.9}
          roughness={0.2}
        />
        <Edges color={theme.primary} threshold={1} />
      </mesh>
      {tiles.map((pos, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={pos}>
          <planeGeometry args={[size / 6.2, size / 6.2]} />
          <meshBasicMaterial
            color={theme.primary}
            transparent
            opacity={0.06}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function EaveCanopy({
  width,
  depth,
  y,
  position,
}: {
  width: number
  depth: number
  y: number
  position: [number, number, number]
}) {
  const theme = TWIN_GLOW_THEMES.amber
  return (
    <group position={position}>
      <mesh position={[0, y, 0]}>
        <boxGeometry args={[width * 1.08, 0.05, depth * 1.06]} />
        <meshStandardMaterial
          color="#07070c"
          emissive={theme.primary}
          emissiveIntensity={0.28}
          metalness={0.88}
          roughness={0.16}
        />
        <Edges color={theme.primary} threshold={4} />
      </mesh>
    </group>
  )
}

interface CourtyardWireframeSceneProps {
  hotspot: DemandTwinScene['hotspot']
}

/** 四合院线稿数字孪生 —  refined siheyuan + callout labels */
export function CourtyardWireframeScene({ hotspot }: CourtyardWireframeSceneProps) {
  const theme = TWIN_GLOW_THEMES.amber
  const wallH = 1.22
  const outer = 10.2
  const half = outer / 2
  const inner = outer - 2.2

  const scanRef = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (scanRef.current) scanRef.current.rotation.y = clock.elapsedTime * 0.06
  })

  return (
    <>
      <TwinSceneLighting theme={theme} />
      <TwinTechFloor size={outer + 2.4} theme={theme} />
      <TwinScanArcs radius={half + 1} theme={theme} />

      <CourtyardPaving size={inner - 0.6} />

      {/* 围墙 */}
      <GlowWireBlock args={[outer, wallH, 0.2]} position={[0, wallH / 2, -half]} theme={theme} />
      <GlowWireBlock args={[outer, wallH, 0.2]} position={[0, wallH / 2, half]} theme={theme} />
      <GlowWireBlock args={[0.2, wallH, outer]} position={[-half, wallH / 2, 0]} theme={theme} />
      <GlowWireBlock args={[0.2, wallH, outer]} position={[half, wallH / 2, 0]} theme={theme} />

      {/* 四角角楼 */}
      <CornerTower position={[-half + 0.45, 0, -half + 0.45]} />
      <CornerTower position={[half - 0.45, 0, -half + 0.45]} />
      <CornerTower position={[-half + 0.45, 0, half - 0.45]} />
      <CornerTower position={[half - 0.45, 0, half - 0.45]} />

      {/* 北房 — 主殿 */}
      <GlowWireBlock args={[6.2, 1.95, 2.35]} position={[0, 0.975, -half + 1.45]} theme={theme} highlight />
      <GlowPitchedRoof width={6.5} depth={2.65} rise={1.05} position={[0, 1.95, -half + 1.45]} theme={theme} />
      <EaveCanopy width={6.5} depth={2.65} y={2.55} position={[0, 0, -half + 1.45]} />
      <LatticeWindows width={5.6} height={1.25} count={5} position={[0, 0.9, -half + 0.52]} />
      <VerandaColumns span={5.4} count={5} position={[0, 0, -half + 0.95]} />

      {/* 东厢 */}
      <GlowWireBlock args={[2.15, 1.62, 5.2]} position={[-half + 1.35, 0.81, 0]} theme={theme} />
      <GlowPitchedRoof width={5.4} depth={2.35} rise={0.72} position={[-half + 1.35, 1.62, 0]} theme={theme} />
      <group position={[-half + 1.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <EaveCanopy width={5.4} depth={2.35} y={2.05} position={[0, 0, 0]} />
      </group>
      <LatticeWindows
        width={4.8}
        height={1.05}
        count={4}
        position={[-half + 0.52, 0.78, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <VerandaColumns span={4.6} count={4} position={[-half + 0.95, 0, 0]} facingZ={false} />

      {/* 西厢 */}
      <GlowWireBlock args={[2.15, 1.62, 5.2]} position={[half - 1.35, 0.81, 0]} theme={theme} />
      <GlowPitchedRoof width={5.4} depth={2.35} rise={0.72} position={[half - 1.35, 1.62, 0]} theme={theme} />
      <LatticeWindows
        width={4.8}
        height={1.05}
        count={4}
        position={[half - 0.52, 0.78, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <VerandaColumns span={4.6} count={4} position={[half - 0.95, 0, 0]} facingZ={false} />

      {/* 南倒座 + 月亮门 */}
      <GlowWireBlock args={[3.6, 1.52, 1.75]} position={[0, 0.76, half - 1.15]} theme={theme} />
      <GlowPitchedRoof width={3.85} depth={1.95} rise={0.62} position={[0, 1.52, half - 1.15]} theme={theme} />
      <MoonGate position={[0, 0, half - 0.22]} width={1.65} height={1.15} />
      <GlowWireBlock
        args={[2.5, 0.1, 0.55]}
        position={[0, 0.05, half - 0.48]}
        theme={theme}
        fillOpacity={0.1}
      />

      <CourtyardTree position={[-0.8, 0, -0.6]} />

      <GlowHotspotRing x={hotspot.x} z={hotspot.z} size={hotspot.size} color={theme.hotspot} />

      <group ref={scanRef} position={[0, 0.04, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[inner * 0.38, inner * 0.4, 64]} />
          <meshBasicMaterial
            color={theme.hotspot}
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      <TwinOrbitControls target={[0, 0.9, 0]} autoRotateSpeed={0.28} />
    </>
  )
}
