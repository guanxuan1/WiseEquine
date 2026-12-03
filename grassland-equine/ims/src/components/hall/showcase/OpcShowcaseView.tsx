import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { Entrepreneur, Order } from '@/types'
import type { OpcPortfolio } from '@/types/exhibition'
import type { RelationLink } from '@/utils/graphRelations'
import { buildOpcMatchInsights } from '@/utils/opcMatchInsights'
import { OpcIdentityPanel } from './OpcIdentityPanel'
import { ServiceMap } from './ServiceMap'
import { CaseAlbum } from './CaseAlbum'

interface OpcShowcaseViewProps {
  entrepreneur: Entrepreneur
  portfolio: OpcPortfolio
  order: Order | null
  relation: RelationLink | null
  maxIntent: number
  activeCaseId: string | null
  onSelectCase: (caseId: string) => void
}

/** 右侧边栏：身份 → 服务地图 → 案例条，纵向叠放 */
export function OpcShowcaseView({
  entrepreneur,
  portfolio,
  order,
  relation,
  maxIntent,
  activeCaseId,
  onSelectCase,
}: OpcShowcaseViewProps) {
  const insights = useMemo(() => {
    if (!order || !relation) return null
    return buildOpcMatchInsights(order, entrepreneur, relation, maxIntent)
  }, [order, entrepreneur, relation, maxIntent])

  const highlightCaseId = activeCaseId ?? portfolio.cases[0]?.id ?? null

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <motion.div
        className="shrink-0"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <OpcIdentityPanel
          entrepreneur={entrepreneur}
          tagline={portfolio.tagline}
          avatarUrl={portfolio.avatar}
          insights={insights}
          compact
        />
      </motion.div>

      <motion.div
        className="min-h-[140px] flex-1"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.08, duration: 0.45 }}
      >
        <ServiceMap
          nodes={portfolio.serviceMap}
          cases={portfolio.cases}
          mapUrl={portfolio.mapUrl}
          mapRegion={portfolio.mapRegion}
          activeCaseId={highlightCaseId}
          onSelectCase={onSelectCase}
          compact
        />
      </motion.div>

      <motion.div
        className="h-[148px] shrink-0"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.45 }}
      >
        <CaseAlbum
          cases={portfolio.cases}
          activeCaseId={highlightCaseId}
          onSelectCase={onSelectCase}
          onEnterTheater={onSelectCase}
          compact
        />
      </motion.div>
    </div>
  )
}
