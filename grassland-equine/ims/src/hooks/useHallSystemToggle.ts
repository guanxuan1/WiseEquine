import { useCallback, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { getHallSystem, getNextHallSystemId, type HallSystemId } from '@/config/hallSystems'
import { loadHallSystemData } from '@/utils/loadHallSystemData'
import {
  animateMorphProgress,
  type SystemMorphState,
} from '@/utils/hallSystemTransition'

const MORPH_MS = 1800
const SWITCH_AT = 0.45

export function useHallSystemToggle() {
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const setActiveHallSystemId = useAppStore((s) => s.setActiveHallSystemId)
  const resetHallForSystemSwitch = useAppStore((s) => s.resetHallForSystemSwitch)
  const setOrders = useAppStore((s) => s.setOrders)
  const setEntrepreneurs = useAppStore((s) => s.setEntrepreneurs)
  const setExhibitionCatalog = useAppStore((s) => s.setExhibitionCatalog)

  const [systemMorph, setSystemMorph] = useState<SystemMorphState | null>(null)
  const [isSystemTransitioning, setIsSystemTransitioning] = useState(false)
  const switchedRef = useRef(false)

  const toggleHallSystem = useCallback(async () => {
    if (isSystemTransitioning) return
    setIsSystemTransitioning(true)
    switchedRef.current = false

    const fromId = activeHallSystemId
    const toId = getNextHallSystemId(fromId)
    const prev = getHallSystem(fromId)
    const next = getHallSystem(toId)
    const sameData =
      prev.data.ordersPath === next.data.ordersPath &&
      prev.data.entrepreneursPath === next.data.entrepreneursPath &&
      prev.data.catalogPath === next.data.catalogPath

    try {
      setSystemMorph({ progress: 0, fromId, toId })

      await animateMorphProgress(MORPH_MS, (progress) => {
        setSystemMorph({ progress, fromId, toId })
        if (!switchedRef.current && progress >= SWITCH_AT) {
          switchedRef.current = true
          resetHallForSystemSwitch()
          setActiveHallSystemId(toId)
          if (!sameData) {
            void loadHallSystemData(toId, {
              setOrders,
              setEntrepreneurs,
              setExhibitionCatalog,
            })
          }
        }
      })
    } finally {
      setSystemMorph(null)
      setIsSystemTransitioning(false)
    }
  }, [
    isSystemTransitioning,
    activeHallSystemId,
    resetHallForSystemSwitch,
    setActiveHallSystemId,
    setOrders,
    setEntrepreneurs,
    setExhibitionCatalog,
  ])

  return {
    graphOpacity: 1 as const,
    systemMorph,
    isSystemTransitioning,
    toggleHallSystem,
  }
}

export type { SystemMorphState, HallSystemId }
