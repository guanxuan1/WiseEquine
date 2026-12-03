import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import {
  resolveDemandTwin,
  resolveOpcPortfolio,
  findPortfolioCase,
} from '@/utils/exhibitionCatalog'
import { DemandTwinView } from './twin/DemandTwinView'
import { OpcShowcaseView } from './showcase/OpcShowcaseView'
import { CaseTheaterView } from './showcase/CaseTheaterView'
import { computeRelations } from '@/utils/graphRelations'

const STEPS = [
  { mode: 'demand' as const, label: '需求孪生' },
  { mode: 'supply' as const, label: 'OPC 展厅' },
  { mode: 'case' as const, label: '案例剧场' },
]

type StageSide = 'left' | 'right'

const STAGE_LAYOUT: Record<
  'demand' | 'supply' | 'case',
  { side: StageSide; panelClass: string; vignetteClass: string; enterX: number }
> = {
  demand: {
    side: 'left',
    panelClass:
      'absolute left-0 top-[5.5rem] bottom-8 w-[clamp(340px,22vw,480px)]',
    vignetteClass: 'bg-[linear-gradient(90deg,rgba(0,0,0,0.18)_0%,transparent_28%)]',
    enterX: -20,
  },
  supply: {
    side: 'right',
    panelClass:
      'absolute right-0 top-[5.5rem] bottom-8 w-[clamp(360px,24vw,520px)]',
    vignetteClass: 'bg-[linear-gradient(270deg,rgba(0,0,0,0.18)_0%,transparent_28%)]',
    enterX: 20,
  },
  case: {
    side: 'right',
    panelClass:
      'absolute right-0 top-[5.5rem] bottom-8 w-[clamp(380px,26vw,560px)]',
    vignetteClass: 'bg-[linear-gradient(270deg,rgba(0,0,0,0.2)_0%,transparent_30%)]',
    enterX: 24,
  },
}

export function ExhibitionStage() {
  const stageMode = useAppStore((s) => s.stageMode)
  const selectedOrderId = useAppStore((s) => s.selectedOrderId)
  const selectedEntrepreneurId = useAppStore((s) => s.selectedEntrepreneurId)
  const activeCaseId = useAppStore((s) => s.activeCaseId)
  const catalog = useAppStore((s) => s.exhibitionCatalog)
  const orders = useAppStore((s) => s.orders)
  const entrepreneurs = useAppStore((s) => s.entrepreneurs)
  const regionMode = useAppStore((s) => s.regionMode)
  const setActiveCaseId = useAppStore((s) => s.setActiveCaseId)
  const collapseStage = useAppStore((s) => s.collapseStage)
  const clearHallSelection = useAppStore((s) => s.clearHallSelection)

  const order = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  )
  const entrepreneur = useMemo(
    () => entrepreneurs.find((e) => e.id === selectedEntrepreneurId) ?? null,
    [entrepreneurs, selectedEntrepreneurId],
  )

  const relations = useMemo(
    () => computeRelations(orders, entrepreneurs, regionMode),
    [orders, entrepreneurs, regionMode],
  )

  const relation = useMemo(() => {
    if (!selectedOrderId || !selectedEntrepreneurId) return null
    return (
      relations.find(
        (l) => l.orderId === selectedOrderId && l.entrepreneurId === selectedEntrepreneurId,
      ) ?? null
    )
  }, [relations, selectedOrderId, selectedEntrepreneurId])

  const orderMaxIntent = useMemo(() => {
    if (!selectedOrderId) return 1
    const links = relations.filter((l) => l.orderId === selectedOrderId)
    return Math.max(...links.map((l) => l.intent), 1)
  }, [relations, selectedOrderId])

  const twinScene = useMemo(() => {
    if (!order) {
      return catalog?.defaultDemandTwin ?? null
    }
    return resolveDemandTwin(catalog, order)
  }, [catalog, order])
  const portfolio = useMemo(
    () =>
      resolveOpcPortfolio(
        catalog,
        selectedEntrepreneurId ?? '',
        entrepreneur?.name,
        entrepreneur?.skills,
      ),
    [catalog, selectedEntrepreneurId, entrepreneur?.name, entrepreneur?.skills],
  )
  const activeCase = useMemo(
    () => findPortfolioCase(portfolio, activeCaseId),
    [portfolio, activeCaseId],
  )

  const handleClose = () => {
    if (stageMode === 'case') {
      setActiveCaseId(null)
    } else if (stageMode === 'supply') {
      collapseStage()
    } else if (stageMode === 'demand') {
      collapseStage()
    } else {
      clearHallSelection()
    }
  }

  const title =
    stageMode === 'case'
      ? activeCase?.title ?? '案例剧场'
      : stageMode === 'supply'
        ? entrepreneur?.name ?? 'OPC 展厅'
        : order?.title ?? twinScene?.title ?? '需求孪生'

  if (stageMode === 'none' || !selectedOrderId) return null

  const layout =
    stageMode === 'demand'
      ? STAGE_LAYOUT.demand
      : stageMode === 'supply'
        ? STAGE_LAYOUT.supply
        : STAGE_LAYOUT.case

  const accentEdge =
    layout.side === 'right'
      ? 'border-l border-[#38bdf8]/20 shadow-[-12px_0_40px_rgba(56,189,248,0.06)]'
      : 'border-r border-[#d4a74d]/20 shadow-[12px_0_40px_rgba(212,167,77,0.06)]'

  return (
    <AnimatePresence>
      <motion.div
        className="pointer-events-none fixed inset-0 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className={`absolute inset-0 transition-opacity duration-500 ${layout.vignetteClass}`} />

        <motion.div
          className={`pointer-events-auto flex flex-col overflow-hidden border-white/[0.08] backdrop-blur-lg ${accentEdge} ${layout.panelClass}`}
          style={{
            background:
              layout.side === 'right'
                ? 'linear-gradient(270deg, rgba(6,8,14,0.82) 0%, rgba(4,4,8,0.55) 50%, rgba(4,4,8,0.25) 100%)'
                : 'linear-gradient(90deg, rgba(6,8,14,0.82) 0%, rgba(4,4,8,0.55) 50%, rgba(4,4,8,0.25) 100%)',
          }}
          initial={{ opacity: 0, x: layout.enterX }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: layout.enterX * 0.6 }}
          transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        >
          <header className="flex shrink-0 items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
            <div className="min-w-0">
              <p className="text-[9px] tracking-[0.26em] text-white/30">IMMERSIVE STAGE</p>
              <h2 className="mt-0.5 truncate text-sm font-extralight tracking-wide text-white/90 sm:text-base">
                {title}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <nav className="hidden items-center gap-1.5 xl:flex">
                {STEPS.map((step, i) => {
                  const active =
                    step.mode === stageMode ||
                    step.mode === 'demand' ||
                    (step.mode === 'supply' && (stageMode === 'supply' || stageMode === 'case'))
                  const done =
                    (step.mode === 'demand' && stageMode !== 'demand') ||
                    (step.mode === 'supply' && stageMode === 'case')
                  return (
                    <span
                      key={step.mode}
                      className={`text-[9px] tracking-wider ${
                        active ? 'text-[#d4a74d]' : 'text-white/25'
                      }`}
                    >
                      {i > 0 && <span className="mr-1.5 text-white/15">→</span>}
                      {step.label}
                      {done && step.mode !== stageMode ? ' ✓' : ''}
                    </span>
                  )
                })}
              </nav>

              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-white/15 px-2.5 py-1 text-[10px] text-white/70 transition hover:border-[#d4a74d]/40 hover:text-white"
              >
                {stageMode === 'demand' ? '关闭' : '返回'}
              </button>
            </div>
          </header>

          <div className="relative min-h-0 flex-1 p-2.5 sm:p-3">
            {stageMode === 'demand' && twinScene && (
              <DemandTwinView scene={twinScene} orderTitle={order?.title} />
            )}
            {stageMode === 'supply' && entrepreneur && (
              <OpcShowcaseView
                entrepreneur={entrepreneur}
                portfolio={portfolio}
                order={order}
                relation={relation}
                maxIntent={orderMaxIntent}
                activeCaseId={activeCaseId}
                onSelectCase={setActiveCaseId}
              />
            )}
            {stageMode === 'case' && activeCase && (
              <CaseTheaterView
                portfolioCase={activeCase}
                onBack={() => setActiveCaseId(null)}
              />
            )}
          </div>

          <p className="pointer-events-none shrink-0 border-t border-white/[0.04] px-3 py-1.5 text-center text-[8px] tracking-wide text-white/20">
            {stageMode === 'case'
              ? '案例支持视频 / 图文 / 图集 · 右侧信息面板'
              : stageMode === 'demand'
                ? '左侧需求孪生 · 中央图谱保持可见'
                : '右侧 OPC 展厅 · 中央供需图谱保持可见'}
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
