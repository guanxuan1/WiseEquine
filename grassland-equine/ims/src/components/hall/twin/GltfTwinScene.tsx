import { Suspense, useState, useEffect, type ReactNode } from 'react'
import { Center, OrbitControls, useGLTF } from '@react-three/drei'
import type { DemandTwinScene } from '@/types/exhibition'

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return (
    <Center>
      <primitive object={scene.clone()} scale={1.2} />
    </Center>
  )
}

interface GltfTwinSceneProps {
  modelUrl: string
  hotspot: DemandTwinScene['hotspot']
  fallback: ReactNode
  onLoadFailed?: () => void
}

function GltfTwinInner({ modelUrl }: { modelUrl: string }) {
  useEffect(() => {
    useGLTF.preload(modelUrl)
  }, [modelUrl])

  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} />
      <Suspense fallback={null}>
        <GltfModel url={modelUrl} />
      </Suspense>
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.35} />
    </>
  )
}

export function GltfTwinScene({ modelUrl, fallback, onLoadFailed }: GltfTwinSceneProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(modelUrl, { method: 'HEAD' })
      .then((r) => {
        if (!r.ok && !cancelled) {
          setFailed(true)
          onLoadFailed?.()
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true)
          onLoadFailed?.()
        }
      })
    return () => {
      cancelled = true
    }
  }, [modelUrl, onLoadFailed])

  if (failed) return <>{fallback}</>

  return (
    <Suspense fallback={fallback}>
      <GltfTwinInner modelUrl={modelUrl} />
    </Suspense>
  )
}
