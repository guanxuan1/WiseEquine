import { Edges, OrbitControls } from '@react-three/drei'
import type { DemandTwinScene } from '@/types/exhibition'

function WireBlock({
  args,
  position = [0, 0, 0] as [number, number, number],
  color = '#d8d8d8',
}: {
  args: [number, number, number]
  position?: [number, number, number]
  color?: string
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.06} />
      <Edges color={color} threshold={12} />
    </mesh>
  )
}

interface ConferenceTwinSceneProps {
  hotspot: DemandTwinScene['hotspot']
}

export function ConferenceTwinScene({ hotspot }: ConferenceTwinSceneProps) {
  return (
    <>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 12, 24]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 8, 3]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-3, 4, -2]} intensity={0.35} color="#fbbf24" />

      {/* 地面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshBasicMaterial color="#0a0e14" />
        <Edges color="#334455" threshold={1} />
      </mesh>

      {/* 观众席轮廓 */}
      <WireBlock args={[12, 0.8, 4]} position={[0, 0.4, 3.5]} color="#445566" />
      <WireBlock args={[10, 0.6, 0.3]} position={[0, 0.3, 1.8]} color="#445566" />

      {/* 舞台 */}
      <WireBlock args={[8, 0.15, 3]} position={[0, 0.08, -0.5]} color="#556677" />

      {/* 背板 LED 墙 */}
      <WireBlock args={[6, 2.4, 0.12]} position={[hotspot.x, hotspot.y + 0.5, hotspot.z]} color="#fbbf24" />
      <mesh position={[hotspot.x, hotspot.y + 0.5, hotspot.z + 0.08]}>
        <planeGeometry args={[5.6, 2.1]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.08} />
        <Edges color="#fbbf24" />
      </mesh>

      {/* 侧屏 */}
      <WireBlock args={[1.2, 1.8, 0.1]} position={[-4.2, 1.2, hotspot.z]} color="#888" />
      <WireBlock args={[1.2, 1.8, 0.1]} position={[4.2, 1.2, hotspot.z]} color="#888" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.28}
        target={[hotspot.x, hotspot.y, hotspot.z]}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 5}
      />
    </>
  )
}
