import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import * as THREE from 'three'
import type { TwinHotspot } from '@/types/exhibition'

interface HotspotCubeProps {
  hotspot: TwinHotspot
  color?: string
}

export function HotspotCube({ hotspot, color = '#ff2d55' }: HotspotCubeProps) {
  const ref = useRef<Mesh>(null)
  const haloRef = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (ref.current) {
      const pulse = 0.88 + Math.sin(clock.elapsedTime * 2.8) * 0.12
      ref.current.scale.setScalar(hotspot.size * pulse)
    }
    if (haloRef.current) {
      const mat = haloRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.12 + Math.sin(clock.elapsedTime * 2.2) * 0.08
    }
  })

  return (
    <group position={[hotspot.x, hotspot.y, hotspot.z]}>
      <mesh ref={haloRef} scale={hotspot.size * 1.8}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ref}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.55}
          wireframe
          emissive={color}
          emissiveIntensity={1.2}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
    </group>
  )
}
