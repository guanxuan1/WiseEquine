import { memo, useLayoutEffect, useMemo, useRef, type MutableRefObject, type Ref, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { OrbitControls as ThreeOrbitControls } from 'three/addons/controls/OrbitControls.js'
import * as THREE from 'three'
import type { CommandLayer, CommandNode, CommandOrder, CommandPart, TwinBuilding } from '@/types/command'
import { paintNightSkyTexture } from '@/utils/navyStarfield'

export type { CommandLayer }

const INDUSTRY_COLOR: Record<string, string> = {
  装备制造: '#38bdf8',
  金属加工: '#818cf8',
  电气设备: '#22d3ee',
  直播电商: '#e879f9',
  仓储物流: '#fbbf24',
  包装印刷: '#fb7185',
  跨境: '#34d399',
  标准件: '#60a5fa',
  数控加工: '#a78bfa',
  质检服务: '#2dd4bf',
  农产品加工: '#86efac',
  文旅服务: '#f0abfc',
  短视频带货: '#f472b6',
  其他: '#94a3b8',
}

const INDUSTRY_FALLBACK = ['#38bdf8', '#a78bfa', '#fbbf24', '#fb7185']

const WALL_BASE = ['#0c3858', '#0e4064', '#0a304c', '#12486c', '#0d3858', '#104060', '#0b2c48']
const CYAN_ROOF = ['#1a5470', '#226486', '#164860', '#287498', '#1a506c', '#1e6080']

type SceneNode = Pick<
  CommandNode,
  'id' | 'name' | 'flow' | 'companies' | 'output_yi' | 'orderCount' | 'peopleCount' | 'trainingCount' | 'industries'
>
type SceneOrder = Pick<CommandOrder, 'id' | 'title' | 'nodeId' | 'status'>
type ScenePart = Pick<CommandPart, 'id' | 'kind' | 'node_id' | 'status'>

const texCache = new Map<string, THREE.CanvasTexture>()
const noRaycast = () => {}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function setHover(on: boolean) {
  document.body.style.cursor = on ? 'pointer' : 'auto'
}

const TAP_MS = 320
const TAP_PX = 8
const press = { key: '', x: 0, y: 0, t: 0 }

type PressEv = {
  button: number
  clientX: number
  clientY: number
  stopPropagation: () => void
}

function beginPress(e: PressEv, key: string) {
  if (e.button !== 0) return
  e.stopPropagation()
  press.key = key
  press.x = e.clientX
  press.y = e.clientY
  press.t = performance.now()
}

function endPress(e: PressEv, key: string, act: () => void) {
  if (e.button !== 0) return
  e.stopPropagation()
  const same = press.key === key
  const dt = performance.now() - press.t
  const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y)
  press.key = ''
  if (!same || dt > TAP_MS || moved > TAP_PX) return
  act()
}

function canvasTex(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const hit = texCache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('canvas')
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  texCache.set(key, tex)
  return tex
}

function nightSkyTex() {
  return canvasTex('cmd-navy-sky-v3', 512, 512, (ctx, w, h) => {
    paintNightSkyTexture(ctx, w, h)
  })
}

const STAR_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    float tw = 0.62 + 0.38 * sin(uTime * aSpeed + aPhase);
    vAlpha = clamp(tw, 0.28, 1.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / max(1.0, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`

const STAR_FRAG = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    float core = smoothstep(0.12, 0.0, d);
    float halo = smoothstep(0.5, 0.08, d);
    float a = (core * 0.95 + halo * 0.18) * vAlpha;
    if (a < 0.018) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

function NightSky() {
  const tex = useMemo(() => nightSkyTex(), [])
  return (
    <mesh raycast={noRaycast} scale={[-1, 1, 1]} renderOrder={-4}>
      <sphereGeometry args={[420, 24, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  )
}

function CameraNightBackdrop() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position)
  })
  return (
    <group ref={ref}>
      <NightSky />
      <TwinkleStars count={180} radius={170} spread={120} sizeMin={0.4} sizeMax={1.2} />
    </group>
  )
}

function TwinkleStars({ count, radius, spread, sizeMin, sizeMax }: { count: number; radius: number; spread: number; sizeMin: number; sizeMax: number }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const phase = new Float32Array(count)
    const speed = new Float32Array(count)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = radius + hash(i + 1) * spread
      const theta = hash(i + 3) * Math.PI * 2
      const phi = Math.acos(2 * hash(i + 7) - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const tint = hash(i + 11)
      if (tint < 0.1) {
        col[i * 3] = 1
        col[i * 3 + 1] = 0.9
        col[i * 3 + 2] = 0.78
      } else if (tint < 0.55) {
        col[i * 3] = 0.72
        col[i * 3 + 1] = 0.84
        col[i * 3 + 2] = 1
      } else {
        col[i * 3] = 0.92
        col[i * 3 + 1] = 0.95
        col[i * 3 + 2] = 1
      }
      phase[i] = hash(i + 13) * Math.PI * 2
      speed[i] = 0.15 + hash(i + 17) * 0.45
      size[i] = sizeMin + hash(i + 19) ** 2.2 * (sizeMax - sizeMin)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [count, radius, spread, sizeMax, sizeMin])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <points geometry={geo} frustumCulled={false} raycast={noRaycast} renderOrder={-3}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={STAR_VERT}
        fragmentShader={STAR_FRAG}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
        toneMapped={false}
      />
    </points>
  )
}

function nodeBounds(buildings: TwinBuilding[]) {
  const acc: Record<string, { minx: number; maxx: number; minz: number; maxz: number; maxH: number }> = {}
  for (const b of buildings) {
    const hw = Math.max(0.04, b.w) * 0.55
    const hd = Math.max(0.04, b.d) * 0.55
    const cur = acc[b.nodeId] ?? { minx: Infinity, maxx: -Infinity, minz: Infinity, maxz: -Infinity, maxH: 0 }
    cur.minx = Math.min(cur.minx, b.x - hw)
    cur.maxx = Math.max(cur.maxx, b.x + hw)
    cur.minz = Math.min(cur.minz, b.z - hd)
    cur.maxz = Math.max(cur.maxz, b.z + hd)
    cur.maxH = Math.max(cur.maxH, b.h)
    acc[b.nodeId] = cur
  }
  return acc
}

function pickSpread(list: TwinBuilding[], c: { x: number; z: number }, n: number) {
  if (list.length <= n) return list
  const bins = Array.from({ length: n }, () => [] as TwinBuilding[])
  for (const b of list) {
    const a = Math.atan2(b.z - c.z, b.x - c.x)
    const i = Math.min(n - 1, Math.floor(((a + Math.PI) / (Math.PI * 2)) * n))
    bins[i]!.push(b)
  }
  return bins.map((bin, i) => {
    if (!bin.length) return list[Math.floor((i * list.length) / n)]!
    bin.sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))
    return bin[Math.min(bin.length - 1, Math.floor(bin.length * 0.58))]!
  })
}

function NodeHitVolumes({
  buildings,
  onSelectNode,
}: {
  buildings: TwinBuilding[]
  onSelectNode: (id: string) => void
}) {
  const bounds = useMemo(() => nodeBounds(buildings), [buildings])
  return (
    <group>
      {Object.entries(bounds).map(([id, b]) => {
        const w = Math.max(8, b.maxx - b.minx + 2.4)
        const d = Math.max(8, b.maxz - b.minz + 2.4)
        return (
          <mesh
            key={id}
            position={[(b.minx + b.maxx) / 2, 0.05, (b.minz + b.maxz) / 2]}
            onPointerDown={(e) => beginPress(e, id)}
            onPointerUp={(e) => endPress(e, id, () => onSelectNode(id))}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
          >
            <boxGeometry args={[w, 0.1, d]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )
      })}
    </group>
  )
}

function nightGroundTex() {
  return canvasTex('night-ground-v1', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#050d16'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(32, 130, 180, 0.18)'
    ctx.lineWidth = 1
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(70, 190, 230, 0.28)'
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  })
}

function pick<T>(arr: T[], n: number) {
  return arr[Math.floor(hash(n) * arr.length)]!
}

function roofRise(h: number) {
  return Math.max(0.004, Math.min(h * 0.14, 0.018))
}

function pickRoofColor(i: number) {
  return pick(CYAN_ROOF, i)
}

function centroidsOf(buildings: TwinBuilding[]) {
  const acc = new Map<string, { x: number; z: number; n: number; maxH: number }>()
  for (const b of buildings) {
    const cur = acc.get(b.nodeId) ?? { x: 0, z: 0, n: 0, maxH: 0 }
    cur.x += b.x
    cur.z += b.z
    cur.n += 1
    cur.maxH = Math.max(cur.maxH, b.h)
    acc.set(b.nodeId, cur)
  }
  const out: Record<string, { x: number; z: number; maxH: number }> = {}
  for (const [id, v] of acc) out[id] = { x: v.x / v.n, z: v.z / v.n, maxH: v.maxH }
  return out
}

function MapPin({ color }: { color: string }) {
  const ref = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (ref.current) ref.current.position.y = 0.08 + Math.sin(t * 1.8) * 0.1
    if (ring.current) ring.current.scale.setScalar(1 + 0.18 * Math.sin(t * 2.2))
  })
  return (
    <group ref={ref}>
      <mesh position={[0, 1.28, 0]} frustumCulled={false}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[0, 0.62, 0]} frustumCulled={false} raycast={noRaycast}>
        <cylinderGeometry args={[0.055, 0.14, 1.2, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.88} fog={false} toneMapped={false} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} raycast={noRaycast}>
        <ringGeometry args={[0.42, 0.82, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.72} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

function PartMark({ color, hot }: { color: string; hot: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current && hot) ref.current.position.y = Math.sin(clock.elapsedTime * 2.4) * 0.05
  })
  return (
    <group ref={ref}>
      <mesh position={[0, 0.42, 0]} frustumCulled={false}>
        <octahedronGeometry args={[0.48, 0]} />
        <meshBasicMaterial color={color} toneMapped={false} fog={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} raycast={noRaycast}>
        <ringGeometry args={[0.18, 0.38, 22]} />
        <meshBasicMaterial color={color} transparent opacity={hot ? 0.85 : 0.55} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

function BuildingCity({
  buildings,
  selectedId,
}: {
  buildings: TwinBuilding[]
  selectedId: string | null
}) {
  const wallRef = useRef<THREE.InstancedMesh>(null)
  const wireRef = useRef<THREE.InstancedMesh>(null)
  const roofRef = useRef<THREE.InstancedMesh>(null)
  const glowRef = useRef<THREE.InstancedMesh>(null)
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])
  const baseColors = useMemo(() => buildings.map((_, i) => pick(WALL_BASE, i * 9 + 3)), [buildings])
  const roofColors = useMemo(() => buildings.map((_, i) => pickRoofColor(i)), [buildings])

  useLayoutEffect(() => {
    const wall = wallRef.current
    const wire = wireRef.current
    const roof = roofRef.current
    const glow = glowRef.current
    if (!wall) return
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i]!
      const rise = roofRise(b.h)
      const wallH = Math.max(0.012, b.h - rise)
      dummy.position.set(b.x, wallH / 2, b.z)
      dummy.rotation.set(0, b.rot, 0)
      dummy.scale.set(Math.max(0.04, b.w), wallH, Math.max(0.04, b.d))
      dummy.updateMatrix()
      wall.setMatrixAt(i, dummy.matrix)

      dummy.position.set(b.x, 0.03 + (wallH * 1.04) / 2, b.z)
      dummy.scale.set(Math.max(0.042, b.w * 1.02), wallH * 1.04, Math.max(0.042, b.d * 1.02))
      dummy.updateMatrix()
      wire?.setMatrixAt(i, dummy.matrix)

      dummy.position.set(b.x, b.h - rise / 2 + 0.002, b.z)
      dummy.scale.set(Math.max(0.04, b.w * 1.02), rise, Math.max(0.04, b.d * 1.02))
      dummy.updateMatrix()
      roof?.setMatrixAt(i, dummy.matrix)

      dummy.position.set(b.x, 0.06, b.z)
      dummy.scale.set(Math.max(0.1, b.w * 1.45), 0.1, Math.max(0.1, b.d * 1.45))
      dummy.updateMatrix()
      glow?.setMatrixAt(i, dummy.matrix)
    }
    wall.instanceMatrix.needsUpdate = true
    wall.computeBoundingSphere()
    for (const extra of [wire, roof, glow]) {
      if (!extra) continue
      extra.instanceMatrix.needsUpdate = true
      extra.computeBoundingSphere()
    }
  }, [buildings, dummy])

  useLayoutEffect(() => {
    const wall = wallRef.current
    const wire = wireRef.current
    const roof = roofRef.current
    const glow = glowRef.current
    if (!wall) return
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i]!
      const selected = selectedId === b.nodeId
      if (selected) color.set('#4aa8c4')
      else if (selectedId) color.set(baseColors[i]!).multiplyScalar(0.88)
      else color.set(baseColors[i]!)
      wall.setColorAt(i, color)

      if (wire) {
        color.set(selected ? '#6ec8dc' : '#3a88a8')
        wire.setColorAt(i, color)
      }
      if (roof) {
        color.set(selected ? '#58b0c8' : roofColors[i]!)
        roof.setColorAt(i, color)
      }
      if (glow) {
        color.set(selected ? '#2a88a0' : '#12485c')
        glow.setColorAt(i, color)
      }
    }
    if (wall.instanceColor) wall.instanceColor.needsUpdate = true
    for (const extra of [wire, roof, glow]) {
      if (extra?.instanceColor) extra.instanceColor.needsUpdate = true
    }
  }, [buildings, selectedId, color, baseColors, roofColors])

  useFrame(({ clock }) => {
    const mat = wallMatRef.current
    if (mat) mat.emissiveIntensity = 0.72 + 0.14 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.1))
  })

  return (
    <group>
      <instancedMesh ref={wallRef} args={[undefined, undefined, buildings.length]} raycast={noRaycast}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={wallMatRef}
          color="#ffffff"
          emissive="#123a58"
          emissiveIntensity={0.78}
          roughness={0.78}
          metalness={0.18}
          fog={false}
        />
      </instancedMesh>
      <instancedMesh ref={wireRef} args={[undefined, undefined, buildings.length]} raycast={noRaycast}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#6ae8ff" wireframe transparent opacity={0.58} depthWrite={false} fog={false} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, buildings.length]} raycast={noRaycast}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" fog={false} />
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[undefined, undefined, buildings.length]} raycast={noRaycast}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          transparent
          opacity={0.58}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped
          fog={false}
        />
      </instancedMesh>
    </group>
  )
}

const glowMat = {
  transparent: true,
  depthWrite: false,
  depthTest: false,
  blending: THREE.AdditiveBlending,
  toneMapped: true,
  fog: false,
} as const

function FaultLocator({ radius, active }: { radius: number; active?: boolean }) {
  const ring = useRef<THREE.Mesh>(null)
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const core = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 2.8) / 2.8
    const k = t * t
    const s = 1 - k * 0.9
    if (ring.current) ring.current.scale.setScalar(Math.max(0.1, s))
    if (mat.current) mat.current.opacity = 0.2 + k * 0.65
    if (core.current) core.current.scale.setScalar(0.75 + 0.35 * Math.sin(clock.elapsedTime * 5.2))
  })
  const R = Math.max(3.4, Math.min(8.2, radius)) * (active ? 1.18 : 1)
  return (
    <group position={[0, 0.06, 0]} renderOrder={24}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} raycast={noRaycast} renderOrder={24}>
        <ringGeometry args={[R * 0.78, R, 72]} />
        <meshBasicMaterial ref={mat} color="#ff4d1a" opacity={0.5} {...glowMat} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={noRaycast} renderOrder={23}>
        <circleGeometry args={[active ? 1.05 : 0.7, 28]} />
        <meshBasicMaterial color="#ff4d1a" opacity={0.32} {...glowMat} />
      </mesh>
      <mesh ref={core} position={[0, 0.38, 0]} renderOrder={25}>
        <sphereGeometry args={[active ? 0.32 : 0.2, 12, 12]} />
        <meshBasicMaterial color="#ffb020" toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

function PulseGlow({
  cx,
  cz,
  radius = 10,
  active = false,
  color = '#5eb8cc',
}: {
  cx: number
  cz: number
  radius?: number
  active?: boolean
  color?: string
}) {
  const pulseA = useRef<THREE.Mesh>(null)
  const pulseB = useRef<THREE.Mesh>(null)
  const matA = useRef<THREE.MeshBasicMaterial>(null)
  const matB = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const speed = active ? 0.7 : 0.38
    const t1 = (clock.elapsedTime * speed) % 1
    const t2 = (clock.elapsedTime * speed + 0.5) % 1
    if (pulseA.current) pulseA.current.scale.setScalar(0.45 + t1 * 0.85)
    if (pulseB.current) pulseB.current.scale.setScalar(0.45 + t2 * 0.85)
    const peak = active ? 0.32 : 0.2
    if (matA.current) matA.current.opacity = (1 - t1) * peak
    if (matB.current) matB.current.opacity = (1 - t2) * (active ? 0.24 : 0.14)
  })
  return (
    <group position={[cx, 0.12, cz]} renderOrder={20}>
      <mesh ref={pulseA} rotation={[-Math.PI / 2, 0, 0]} raycast={noRaycast} renderOrder={21}>
        <ringGeometry args={[radius * 0.72, radius * 0.98, 72]} />
        <meshBasicMaterial ref={matA} color={color} opacity={active ? 0.32 : 0.2} {...glowMat} />
      </mesh>
      <mesh ref={pulseB} rotation={[-Math.PI / 2, 0, 0]} raycast={noRaycast} renderOrder={21}>
        <ringGeometry args={[radius * 0.72, radius * 0.98, 72]} />
        <meshBasicMaterial ref={matB} color={color} opacity={active ? 0.24 : 0.16} {...glowMat} />
      </mesh>
    </group>
  )
}

export function industryColor(name: string, i: number) {
  return INDUSTRY_COLOR[name] ?? INDUSTRY_FALLBACK[i % INDUSTRY_FALLBACK.length]!
}

export function industryPieBackground(mix: { name: string; share: number }[]) {
  let acc = 0
  const stops = mix.map((m, i) => {
    const from = acc
    acc += m.share
    return `${industryColor(m.name, i)} ${from}% ${acc}%`
  })
  return `conic-gradient(${stops.join(', ')})`
}

function IndustryWedgeRing({
  mix,
  inner,
  outer,
  opacity,
  y = 0.14,
  groupRef,
  matBag,
}: {
  mix: { name: string; share: number }[]
  inner: number
  outer: number
  opacity: number
  y?: number
  groupRef?: Ref<THREE.Group>
  matBag?: MutableRefObject<THREE.MeshBasicMaterial[]>
}) {
  const total = mix.reduce((s, m) => s + m.share, 0) || 1
  let start = -Math.PI / 2
  return (
    <group ref={groupRef}>
      {mix.map((m, i) => {
        const angle = (m.share / total) * Math.PI * 2
        const thetaStart = start
        start += angle
        return (
          <mesh key={m.name} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} raycast={noRaycast}>
            <ringGeometry args={[inner, outer, 48, 1, thetaStart, Math.max(0.04, angle)]} />
            <meshBasicMaterial
              ref={(el) => {
                if (!matBag) return
                if (el) matBag.current[i] = el
              }}
              color={industryColor(m.name, i)}
              opacity={opacity}
              {...glowMat}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function IndustryWedges({
  mix,
  radius,
  active = false,
}: {
  mix: { name: string; share: number }[]
  radius: number
  active?: boolean
}) {
  const pulseA = useRef<THREE.Group>(null)
  const pulseB = useRef<THREE.Group>(null)
  const matsA = useRef<THREE.MeshBasicMaterial[]>([])
  const matsB = useRef<THREE.MeshBasicMaterial[]>([])
  const inner = radius * 0.64
  const outer = radius * 0.86

  useFrame(({ clock }) => {
    const speed = active ? 0.7 : 0.38
    const t1 = (clock.elapsedTime * speed) % 1
    const t2 = (clock.elapsedTime * speed + 0.5) % 1
    if (pulseA.current) pulseA.current.scale.setScalar(0.52 + t1 * 0.78)
    if (pulseB.current) pulseB.current.scale.setScalar(0.52 + t2 * 0.78)
    const o1 = (1 - t1) * (active ? 0.26 : 0.16)
    const o2 = (1 - t2) * (active ? 0.18 : 0.11)
    for (const m of matsA.current) if (m) m.opacity = o1
    for (const m of matsB.current) if (m) m.opacity = o2
  })

  return (
    <group>
      <IndustryWedgeRing mix={mix} inner={inner} outer={outer} opacity={0.16} groupRef={pulseA} matBag={matsA} y={0.16} />
      <IndustryWedgeRing mix={mix} inner={inner} outer={outer} opacity={0.11} groupRef={pulseB} matBag={matsB} y={0.18} />
    </group>
  )
}

function OverlayMarks({
  nodes,
  orders,
  parts,
  layers,
  selectedId,
  focusPartId,
  centroids,
  sampleBuildings,
  spreadBuildings,
  bounds,
  htmlPortal,
  onSelectNode,
  onOpenIndustry,
  onOrder,
  onPart,
  onAlert,
}: {
  nodes: SceneNode[]
  orders: SceneOrder[]
  parts: ScenePart[]
  layers: Record<CommandLayer, boolean>
  selectedId: string | null
  focusPartId?: string | null
  centroids: Record<string, { x: number; z: number; maxH: number }>
  sampleBuildings: Record<string, TwinBuilding[]>
  spreadBuildings: Record<string, TwinBuilding[]>
  bounds: Record<string, { minx: number; maxx: number; minz: number; maxz: number; maxH: number }>
  htmlPortal?: RefObject<HTMLElement | null>
  onSelectNode: (id: string) => void
  onOpenIndustry?: (id: string) => void
  onOrder: (id: string) => void
  onPart: (id: string) => void
  onAlert: (id: string) => void
}) {
  return (
    <group>
      {nodes.map((node) => {
        const c = centroids[node.id]
        if (!c) return null
        const selected = selectedId === node.id
        const layerOn = !selectedId || selected
        const blds = sampleBuildings[node.id] ?? []
        const nodeOrders = orders.filter((o) => o.nodeId === node.id)
        const nodeParts = parts.filter((p) => p.node_id === node.id)
        const nb = bounds[node.id]
        const glowR = nb
          ? Math.max(9, Math.hypot(nb.maxx - nb.minx, nb.maxz - nb.minz) * 0.28)
          : 10
        return (
          <group key={node.id}>
            <PulseGlow cx={c.x} cz={c.z} radius={glowR} active={selected} />
            {layers.industry && layerOn && (node.industries || []).length > 0 && (
              <group position={[c.x, 0, c.z]}>
                <IndustryWedges mix={node.industries || []} radius={Math.max(3.2, glowR * 0.38)} active={selected} />
              </group>
            )}
            {layers.training && layerOn && (
              <PulseGlow cx={c.x} cz={c.z} radius={glowR * 0.92} active={selected} color="#fbbf24" />
            )}
            {layers.orders && layerOn &&
              nodeOrders.slice(0, 8).map((o, i) => {
                const spots = spreadBuildings[node.id] ?? blds
                const b = spots[i % Math.max(1, spots.length)]
                if (!b) return null
                const hue = o.status === 'fulfilling' ? '#fbbf24' : '#ff7a45'
                return (
                  <group
                    key={o.id}
                    position={[b.x, b.h + 0.28, b.z]}
                    onPointerDown={(e) => beginPress(e, o.id)}
                    onPointerUp={(e) => endPress(e, o.id, () => onOrder(o.id))}
                    onPointerOver={() => setHover(true)}
                    onPointerOut={() => setHover(false)}
                  >
                    <mesh position={[0, 0.7, 0]}>
                      <sphereGeometry args={[0.9, 10, 10]} />
                      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                    </mesh>
                    <MapPin color={hue} />
                  </group>
                )
              })}
            {(layers.parts || layers.alerts) && layerOn &&
              nodeParts.map((p, i) => {
                const spots = spreadBuildings[node.id] ?? blds
                const b = spots[i % Math.max(1, spots.length)]
                const hot = p.status !== '正常' && p.status !== '已转单'
                if (!layers.parts && !hot) return null
                const focused = focusPartId === p.id
                return (
                  <group
                    key={p.id}
                    position={[b ? b.x : c.x + (i - 1.5) * 1.4, b ? b.h + 0.22 : 0.4, b ? b.z : c.z]}
                    onPointerDown={(e) => beginPress(e, p.id)}
                    onPointerUp={(e) => endPress(e, p.id, () => (hot ? onAlert(p.id) : onPart(p.id)))}
                    onPointerOver={() => setHover(true)}
                    onPointerOut={() => setHover(false)}
                  >
                    <mesh position={[0, 0.28, 0]}>
                      <sphereGeometry args={[hot ? 1.15 : 0.55, 10, 10]} />
                      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                    </mesh>
                    {layers.parts && <PartMark color={hot ? '#ffb020' : '#22c55e'} hot={hot} />}
                    {layers.alerts && hot && <FaultLocator radius={Math.max(3.6, glowR * 0.4)} active={focused} />}
                  </group>
                )
              })}
            {selected && (
              <Html
                position={[c.x, Math.max(2.8, c.maxH + 1.6), c.z]}
                center
                zIndexRange={[60, 40]}
                pointerEvents="none"
                portal={htmlPortal}
                style={{ pointerEvents: 'none' }}
              >
                <button
                  type="button"
                  onPointerDown={(e) => beginPress(e, node.id)}
                  onPointerUp={(e) =>
                    endPress(e, node.id, () => {
                      if ((node.industries || []).length && onOpenIndustry) onOpenIndustry(node.id)
                      else onSelectNode(node.id)
                    })
                  }
                  style={{ pointerEvents: 'auto' }}
                  className="hud-callout is-on"
                >
                  <p className="text-[9px] tracking-[0.28em] text-cyan-300/70">流量节点</p>
                  <p className="mt-0.5 text-[12px] tracking-widest text-white">{node.name}</p>
                  <p className="hud-num mt-0.5 text-[10px] text-cyan-100/90">
                    流量 {node.flow.toLocaleString()} · {node.companies}家 · {node.output_yi}亿
                  </p>
                  {layers.orders && layerOn && (
                    <p className="mt-0.5 text-[10px] text-sky-200/90">在场订单 {node.orderCount}单</p>
                  )}
                  {layers.people && layerOn && (
                    <p className="mt-0.5 text-[10px] text-fuchsia-200/90">可调度 OPC {node.peopleCount}人</p>
                  )}
                  {layers.industry && layerOn && (node.industries || []).length > 0 && (
                    <div className="mt-2 flex items-center gap-2.5">
                      <div
                        className="size-[68px] shrink-0 rounded-full"
                        style={{
                          background: industryPieBackground(node.industries || []),
                          boxShadow: '0 0 12px rgba(62,203,255,0.28)',
                        }}
                      >
                        <div className="m-[10px] flex size-[48px] items-center justify-center rounded-full bg-[#051018] text-center text-[8px] leading-tight tracking-widest text-cyan-100/70">
                          产业
                        </div>
                      </div>
                      <div className="min-w-[108px] space-y-0.5">
                        {(node.industries || []).slice(0, 4).map((ind, i) => (
                          <p key={ind.name} className="flex items-center gap-1 text-[10px] text-white/80">
                            <span
                              className="inline-block size-1.5 shrink-0 rounded-full"
                              style={{
                                background: industryColor(ind.name, i),
                                boxShadow: `0 0 6px ${industryColor(ind.name, i)}`,
                              }}
                            />
                            {ind.name} {ind.share}%
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                  {layers.training && layerOn && (
                    <p className="mt-0.5 text-[10px] text-amber-200/90">该园 OPC 累计培训 {node.trainingCount ?? 0}门</p>
                  )}
                </button>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}

function LockedOrbit({
  focus,
  panRadius,
}: {
  focus: { x: number; y: number; z: number } | null
  panRadius: number
}) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const controlsRef = useRef<ThreeOrbitControls | null>(null)
  const anim = useRef(0)
  const returning = useRef(false)
  const hadFocus = useRef(false)
  const sph = useMemo(() => new THREE.Spherical(), [])
  const offset = useMemo(() => new THREE.Vector3(), [])
  const wantTarget = useMemo(() => new THREE.Vector3(), [])
  const homePos = useMemo(() => new THREE.Vector3(0, 45, 37), [])
  const homeTarget = useMemo(() => new THREE.Vector3(0, 0.05, 0), [])
  const fx = focus?.x ?? null
  const fy = focus?.y ?? null
  const fz = focus?.z ?? null
  const fxRef = useRef(fx)
  fxRef.current = fx

  useLayoutEffect(() => {
    const c = new ThreeOrbitControls(camera, gl.domElement)
    c.enableDamping = true
    c.dampingFactor = 0.12
    c.rotateSpeed = 0.55
    c.panSpeed = 1.05
    c.enablePan = true
    c.screenSpacePanning = true
    c.mouseButtons.LEFT = THREE.MOUSE.ROTATE
    c.mouseButtons.MIDDLE = THREE.MOUSE.PAN
    c.mouseButtons.RIGHT = THREE.MOUSE.PAN
    c.minPolarAngle = 0.28
    c.maxPolarAngle = 0.95
    c.minDistance = 12
    c.maxDistance = 58
    c.target.set(0, 0.05, 0)
    c.cursor.set(0, 0.05, 0)
    c.maxTargetRadius = panRadius
    controlsRef.current = c
    const stopReturn = () => {
      returning.current = false
      if (fxRef.current == null) anim.current = 0
    }
    gl.domElement.addEventListener('pointerdown', stopReturn)
    return () => {
      gl.domElement.removeEventListener('pointerdown', stopReturn)
      c.dispose()
      controlsRef.current = null
    }
  }, [camera, gl])

  useLayoutEffect(() => {
    const c = controlsRef.current
    if (!c) return
    c.maxTargetRadius = panRadius
    c.maxDistance = 58
    if (fx != null && fz != null) {
      hadFocus.current = true
      returning.current = false
      anim.current = 1
      c.minDistance = 7
    } else if (hadFocus.current) {
      hadFocus.current = false
      returning.current = true
      anim.current = 1
      c.minDistance = 12
    }
  }, [fx, fy, fz, panRadius])

  useFrame((_, dt) => {
    const c = controlsRef.current
    if (!c) return
    c.maxTargetRadius = panRadius
    c.maxDistance = 58
    const k = 1 - Math.exp(-dt * 5.2)
    if (anim.current > 0 && fx != null && fy != null && fz != null) {
      anim.current = Math.max(0, anim.current - dt * 0.95)
      wantTarget.set(fx, 0.55, fz)
      c.target.lerp(wantTarget, k)
      c.cursor.copy(homeTarget)
      offset.copy(camera.position).sub(c.target)
      sph.setFromVector3(offset)
      sph.radius = THREE.MathUtils.lerp(sph.radius, 15.2, k)
      sph.phi = THREE.MathUtils.lerp(sph.phi, 0.76, k)
      sph.makeSafe()
      offset.setFromSpherical(sph)
      camera.position.copy(c.target).add(offset)
    } else if (anim.current > 0 && returning.current) {
      anim.current = Math.max(0, anim.current - dt * 0.95)
      c.target.lerp(homeTarget, k)
      camera.position.lerp(homePos, k)
      if (c.target.distanceTo(homeTarget) < 0.28 && camera.position.distanceTo(homePos) < 1.6) {
        returning.current = false
        anim.current = 0
        c.target.copy(homeTarget)
        camera.position.copy(homePos)
      }
    }
    c.cursor.copy(homeTarget)
    c.update()
  }, -1)

  return null
}

export const CommandParkScene = memo(function CommandParkScene({
  buildings,
  nodes,
  orders,
  parts,
  layers,
  selectedId,
  focusPartId = null,
  htmlPortal,
  onSelectNode,
  onOpenIndustry,
  onSelectOrder,
  onSelectPart,
  onSelectAlert,
}: {
  buildings: TwinBuilding[]
  nodes: SceneNode[]
  orders: SceneOrder[]
  parts: ScenePart[]
  layers: Record<CommandLayer, boolean>
  selectedId: string | null
  focusPartId?: string | null
  htmlPortal?: RefObject<HTMLElement | null>
  onSelectNode: (id: string) => void
  onOpenIndustry?: (id: string) => void
  onSelectOrder: (id: string) => void
  onSelectPart: (id: string) => void
  onSelectAlert?: (id: string) => void
}) {
  const alertIds = useMemo(
    () => new Set(layers.alerts ? parts.filter((p) => p.status !== '正常' && p.status !== '已转单').map((p) => p.node_id) : []),
    [parts, layers.alerts],
  )
  const centroids = useMemo(() => centroidsOf(buildings), [buildings])
  const bounds = useMemo(() => nodeBounds(buildings), [buildings])
  const { sampleBuildings, spreadBuildings } = useMemo(() => {
    const byNode: Record<string, TwinBuilding[]> = {}
    for (const b of buildings) {
      const list = byNode[b.nodeId] ?? []
      list.push(b)
      byNode[b.nodeId] = list
    }
    const sample: Record<string, TwinBuilding[]> = {}
    const spread: Record<string, TwinBuilding[]> = {}
    for (const [id, list] of Object.entries(byNode)) {
      const c = centroids[id]
      if (!c) {
        sample[id] = list.slice(0, 8)
        spread[id] = list.slice(0, 12)
        continue
      }
      sample[id] = [...list]
        .sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))
        .slice(0, 8)
      spread[id] = pickSpread(list, c, 12)
    }
    return { sampleBuildings: sample, spreadBuildings: spread }
  }, [buildings, centroids])
  const partAnchors = useMemo(() => {
    const out: Record<string, { x: number; y: number; z: number }> = {}
    const byNode: Record<string, ScenePart[]> = {}
    for (const p of parts) {
      const list = byNode[p.node_id] ?? []
      list.push(p)
      byNode[p.node_id] = list
    }
    for (const [nid, list] of Object.entries(byNode)) {
      const c = centroids[nid]
      const spots = spreadBuildings[nid] ?? sampleBuildings[nid] ?? []
      list.forEach((p, i) => {
        const b = spots[i % Math.max(1, spots.length)]
        out[p.id] = b
          ? { x: b.x, y: b.h + 0.22, z: b.z }
          : c
            ? { x: c.x, y: 0.45, z: c.z }
            : { x: 0, y: 0.45, z: 0 }
      })
    }
    return out
  }, [parts, centroids, spreadBuildings, sampleBuildings])
  const camFocus = focusPartId ? partAnchors[focusPartId] ?? null : null
  const radius = useMemo(() => {
    let m = 42
    for (const b of buildings) m = Math.max(m, Math.hypot(b.x, b.z) + 2)
    return m
  }, [buildings])
  const ground = useMemo(() => {
    const t = nightGroundTex().clone()
    t.repeat.set(24, 24)
    t.needsUpdate = true
    return t
  }, [])

  return (
    <Canvas
      camera={{ position: [0, 45, 37], fov: 38, near: 0.2, far: 1600 }}
      dpr={[1, 1.25]}
      gl={{
        antialias: true,
        stencil: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.9,
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        const el = gl.domElement
        const onLost = (e: Event) => e.preventDefault()
        el.addEventListener('webglcontextlost', onLost, false)
      }}
    >
      <color attach="background" args={['#070e1a']} />
      <CameraNightBackdrop />
      <ambientLight intensity={0.28} color="#1a4a66" />
      <hemisphereLight intensity={0.46} color="#4ec8ff" groundColor="#031018" />
      <directionalLight position={[30, 48, 12]} intensity={0.7} color="#7ee4ff" />
      <pointLight position={[0, 18, 0]} intensity={1.2} color="#2ec7ff" distance={220} decay={1.05} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} raycast={noRaycast}>
        <circleGeometry args={[radius + 0.6, 48]} />
        <meshBasicMaterial map={ground} color="#7ecfff" transparent opacity={0.52} fog={false} />
      </mesh>
      <BuildingCity buildings={buildings} selectedId={selectedId} />
      <NodeHitVolumes buildings={buildings} onSelectNode={onSelectNode} />
      <OverlayMarks
        nodes={nodes}
        orders={orders}
        parts={parts}
        layers={layers}
        selectedId={selectedId}
        focusPartId={focusPartId}
        centroids={centroids}
        sampleBuildings={sampleBuildings}
        spreadBuildings={spreadBuildings}
        bounds={bounds}
        htmlPortal={htmlPortal}
        onSelectNode={onSelectNode}
        onOpenIndustry={onOpenIndustry}
        onOrder={onSelectOrder}
        onPart={onSelectPart}
        onAlert={onSelectAlert ?? onSelectPart}
      />
      <LockedOrbit focus={camFocus} panRadius={Math.max(42, radius * 0.95)} />
    </Canvas>
  )
})
