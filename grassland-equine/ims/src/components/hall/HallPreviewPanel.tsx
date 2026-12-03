import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { getFoal, getGene, getHorse } from '@/data/horseIndustry'
import { getGenomeCardFrame } from '@/utils/bipartiteNeuralLayout'
import { HorseArchiveBoard } from '@/components/hall/horse/HorseArchiveBoard'
import { GeneArchiveModal } from '@/components/hall/horse/GeneArchiveModal'
import { FoalForecastCard, HorseProfileCard } from '@/components/hall/horse/HorseHallPanels'

export function HallPreviewPanel() {
  const stageMode = useAppStore((s) => s.stageMode)
  const previewPanel = useAppStore((s) => s.previewPanel)
  const selectedOrderId = useAppStore((s) => s.selectedOrderId)
  const selectedEntrepreneurId = useAppStore((s) => s.selectedEntrepreneurId)
  const foalFocus = useAppStore((s) => s.foalFocus)
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const setSelectedEntrepreneurId = useAppStore((s) => s.setSelectedEntrepreneurId)
  const clearHallSelection = useAppStore((s) => s.clearHallSelection)
  const [archiveHeight, setArchiveHeight] = useState(0)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 1280 : window.innerWidth,
    h: typeof window === 'undefined' ? 800 : window.innerHeight,
  }))
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const cardFrame = useMemo(() => getGenomeCardFrame(viewport.w, viewport.h), [viewport.w, viewport.h])

  const isTraining = activeHallSystemId === 'training'

  const horse = useMemo(() => (selectedOrderId ? getHorse(selectedOrderId) : null), [selectedOrderId])
  const mare = useMemo(
    () => (isTraining && selectedEntrepreneurId ? getHorse(selectedEntrepreneurId) : null),
    [isTraining, selectedEntrepreneurId],
  )
  const gene = useMemo(
    () => (!isTraining && selectedEntrepreneurId ? getGene(selectedEntrepreneurId) : null),
    [isTraining, selectedEntrepreneurId],
  )
  const foal = useMemo(
    () => (isTraining && selectedOrderId && selectedEntrepreneurId ? getFoal(selectedOrderId, selectedEntrepreneurId) : null),
    [isTraining, selectedOrderId, selectedEntrepreneurId],
  )
  const geneOpen = !isTraining && previewPanel === 'opc' && !!gene
  const horseH = archiveHeight > 0 ? archiveHeight : 360
  const genePanelHeight = Math.min(520, Math.max(260, viewport.h - 88 - 20 - horseH - 16))
  const stackHeight = horseH + (geneOpen ? 16 + genePanelHeight : 0)
  const stackTop = Math.max(88, (viewport.h - stackHeight) / 2)
  const horseOffset = stackTop - viewport.h / 2
  const geneOffset = stackTop + horseH + 16 - viewport.h / 2

  if (stageMode !== 'none' || previewPanel === 'none') return null

  const showLeft = !!horse && (previewPanel === 'order' || previewPanel === 'opc')

  return (
    <div className="pointer-events-none fixed inset-0 z-[52]">
      <AnimatePresence>
        {isTraining && foalFocus && horse && mare && foal && (
          <FoalForecastCard
            key={`foal-${horse.id}-${mare.id}`}
            stallion={horse}
            mare={mare}
            foal={foal}
            onClose={clearHallSelection}
          />
        )}

        {!foalFocus && isTraining && showLeft && (
          <HorseProfileCard
            key={`stallion-${horse.id}`}
            horse={horse}
            side="left"
            frame={cardFrame}
            onClose={clearHallSelection}
          />
        )}

        {!foalFocus && isTraining && previewPanel === 'opc' && mare && (
          <HorseProfileCard
            key={`mare-${mare.id}`}
            horse={mare}
            side="right"
            frame={cardFrame}
            onClose={() => setSelectedEntrepreneurId(null)}
          />
        )}

        {!isTraining && showLeft && (
          <HorseArchiveBoard
            key={`horse-${horse.id}`}
            horse={horse}
            frame={cardFrame}
            offsetY={horseOffset}
            onHeight={setArchiveHeight}
            onClose={clearHallSelection}
          />
        )}

        {!isTraining && previewPanel === 'opc' && gene && horse && (
          <GeneArchiveModal
            key={`gene-${horse.id}-${gene.id}`}
            gene={gene}
            horse={horse}
            frame={cardFrame}
            offsetY={geneOffset}
            panelHeight={genePanelHeight}
            onClose={() => setSelectedEntrepreneurId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
