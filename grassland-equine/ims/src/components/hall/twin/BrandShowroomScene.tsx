import { Edges, OrbitControls } from '@react-three/drei'
import type { DemandTwinScene } from '@/types/exhibition'

function WireBlock({
  args,
  position = [0, 0, 0] as [number, number, number],
  color = '#d4a74d',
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

interface BrandShowroomSceneProps {
  hotspot: DemandTwinScene['hotspot']
}

export function BrandShowroomScene({ hotspot }: BrandShowroomSceneProps) {
  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 4]} intensity={1} color="#ffd4a8" />
      <pointLight position={[0, 3, 2]} intensity={0.6} color="#d4a74d" />

      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshBasicMaterial color="#0a080c" />
        <Edges color="#333" />
      </mesh>

      {/* 展墙 */}
      <WireBlock args={[8, 2.8, 0.15]} position={[0, 1.4, -3.2]} />
      <WireBlock args={[3, 2.2, 0.12]} position={[-3.5, 1.1, -2.5]} color="#888" />
      <WireBlock args={[3, 2.2, 0.12]} position={[3.5, 1.1, -2.5]} color="#888" />

      {/* 中央展台 */}
      <WireBlock args={[2.4, 0.9, 1.2]} position={[hotspot.x, 0.45, hotspot.z]} color="#d4a74d" />
      <mesh position={[hotspot.x, 0.95, hotspot.z]}>
        <boxGeometry args={[1.8, 0.05, 0.8]} />
        <meshBasicMaterial color="#d4a74d" transparent opacity={0.15} />
        <Edges color="#d4a74d" />
      </mesh>

      {/* 导视立牌 */}
      <WireBlock args={[0.15, 1.6, 0.5]} position={[1.8, 0.8, 0.5]} color="#666" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.32}
        target={[hotspot.x, 0.8, hotspot.z]}
      />
    </>
  )
}
