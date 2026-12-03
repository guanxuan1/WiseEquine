import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges, Grid, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

export interface TwinGlowTheme {
  primary: string
  secondary: string
  hotspot: string
  grid: string
}

export const TWIN_GLOW_THEMES = {
  gold: {
    primary: '#f0d08a',
    secondary: '#d4a74d',
    hotspot: '#ffcc55',
    grid: '#c9a227',
  },
  amber: {
    primary: '#ffe8a8',
    secondary: '#e8c468',
    hotspot: '#ff6688',
    grid: '#b8942e',
  },
} satisfies Record<string, TwinGlowTheme>

/** 全息网格地面 + 径向光晕 */
export function TwinTechFloor({
  size = 14,
  theme = TWIN_GLOW_THEMES.gold,
}: {
  size?: number
  theme?: TwinGlowTheme
}) {
  return (
    <group>
      <Grid
        position={[0, 0.008, 0]}
        args={[size, size]}
        cellSize={0.45}
        cellThickness={0.5}
        cellColor={theme.grid}
        sectionSize={1.8}
        sectionThickness={1}
        sectionColor={theme.primary}
        fadeDistance={size * 0.85}
        fadeStrength={1.15}
        infiniteGrid={false}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[size * 0.52, 72]} />
        <meshBasicMaterial
          color={theme.secondary}
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[size * 0.48, size * 0.52, 96]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export function TwinSceneLighting({ theme = TWIN_GLOW_THEMES.gold }: { theme?: TwinGlowTheme }) {
  return (
    <>
      <color attach="background" args={['#020204']} />
      <fog attach="fog" args={['#020204', 22, 52]} />
      <ambientLight intensity={0.35} color="#8899bb" />
      <hemisphereLight intensity={0.55} color="#fff8e8" groundColor="#080810" />
      <directionalLight position={[8, 14, 6]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-6, 8, -4]} intensity={0.55} color={theme.secondary} />
      <pointLight position={[0, 4, 2]} intensity={0.85} color={theme.primary} distance={18} decay={2} />
      <pointLight position={[-4, 2, -3]} intensity={0.35} color={theme.hotspot} distance={12} decay={2} />
    </>
  )
}

/** 发光线框体 — 半透明填充 + 双层描边 */
export function GlowWireBlock({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  theme = TWIN_GLOW_THEMES.gold,
  accent,
  fillOpacity = 0.14,
  highlight = false,
}: {
  args: [number, number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
  theme?: TwinGlowTheme
  accent?: string
  fillOpacity?: number
  highlight?: boolean
}) {
  const edgeColor = accent ?? (highlight ? theme.hotspot : theme.primary)
  const fillColor = accent ?? theme.secondary
  const haloRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (!haloRef.current) return
    const mat = haloRef.current.material as THREE.MeshBasicMaterial
    mat.opacity = 0.035 + Math.sin(clock.elapsedTime * 1.6 + position[0]) * 0.015
  })

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={args} />
        <meshStandardMaterial
          color="#05070d"
          transparent
          opacity={fillOpacity}
          emissive={fillColor}
          emissiveIntensity={highlight ? 0.45 : 0.22}
          metalness={0.92}
          roughness={0.12}
        />
      </mesh>
      <mesh ref={haloRef} scale={1.02}>
        <boxGeometry args={args} />
        <meshBasicMaterial
          color={edgeColor}
          transparent
          opacity={0.04}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <Edges color={edgeColor} threshold={10} />
      <lineSegments raycast={() => null}>
        <boxGeometry args={args} />
        <edgesGeometry />
        <lineBasicMaterial
          color="#ffffff"
          transparent
          opacity={highlight ? 0.55 : 0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  )
}

export function GlowPitchedRoof({
  width,
  depth,
  rise,
  position,
  theme = TWIN_GLOW_THEMES.gold,
}: {
  width: number
  depth: number
  rise: number
  position: [number, number, number]
  theme?: TwinGlowTheme
}) {
  const slopeLen = Math.hypot(depth / 2, rise)
  const angle = Math.atan2(rise, depth / 2)
  const edge = theme.primary

  const Slope = ({ rot, pos }: { rot: number; pos: [number, number, number] }) => (
    <mesh rotation={[rot, 0, 0]} position={pos}>
      <boxGeometry args={[width, 0.06, slopeLen]} />
      <meshStandardMaterial
        color="#06080e"
        transparent
        opacity={0.12}
        emissive={theme.secondary}
        emissiveIntensity={0.18}
        metalness={0.9}
        roughness={0.15}
      />
      <Edges color={edge} threshold={8} />
    </mesh>
  )

  return (
    <group position={position}>
      <Slope rot={angle} pos={[0, rise / 2, -depth / 4]} />
      <Slope rot={-angle} pos={[0, rise / 2, depth / 4]} />
      <mesh position={[0, rise, 0]}>
        <boxGeometry args={[width, 0.08, 0.12]} />
        <meshStandardMaterial
          color="#08080c"
          emissive={theme.primary}
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.2}
        />
        <Edges color={theme.primary} />
      </mesh>
    </group>
  )
}

export function GlowHotspotRing({
  x,
  z,
  size,
  color,
}: {
  x: number
  z: number
  size: number
  color: string
}) {
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (!ringRef.current) return
    const s = 1 + Math.sin(clock.elapsedTime * 2.2) * 0.06
    ringRef.current.scale.set(s, s, s)
  })

  return (
    <group position={[x, 0.05, z]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 0.42, size * 0.72, 48]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.55}
          wireframe
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 0.72, size * 0.78, 48]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export function TwinOrbitControls({
  target = [0, 0.8, 0] as [number, number, number],
  autoRotateSpeed = 0.32,
}: {
  target?: [number, number, number]
  autoRotateSpeed?: number
}) {
  return (
    <OrbitControls
      enableZoom={false}
      enablePan={false}
      autoRotate
      autoRotateSpeed={autoRotateSpeed}
      maxPolarAngle={Math.PI / 2.05}
      minPolarAngle={Math.PI / 6}
      minDistance={6}
      maxDistance={22}
      target={target}
    />
  )
}

/** 角标扫描弧 — 增强科技感 */
export function TwinScanArcs({ radius = 5, theme = TWIN_GLOW_THEMES.gold }: { radius?: number; theme?: TwinGlowTheme }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = clock.elapsedTime * 0.08
  })

  return (
    <group ref={groupRef} position={[0, 0.02, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[-Math.PI / 2, (i * Math.PI * 2) / 3, 0]}>
          <ringGeometry args={[radius * 0.92, radius * 0.96, 32, 1, 0, Math.PI * 0.45]} />
          <meshBasicMaterial
            color={theme.primary}
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

export function TwinSceneRoot({ children }: { children: ReactNode }) {
  return <group>{children}</group>
}
