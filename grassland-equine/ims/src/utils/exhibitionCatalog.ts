import type { Order } from '@/types'
import type { ExhibitionCatalog, DemandTwinScene, OpcPortfolio, PortfolioCase } from '@/types/exhibition'
import { resolveDemandTwinForOrder } from '@/utils/demandTwinResolver'
import { resolveOpcAvatar } from '@/utils/opcAvatarResolver'
import { assignPortfolioVideos } from '@/utils/opcVideoAllocator'
import { buildUniqueOpcPortfolio } from '@/utils/opcPortfolioBuilder'

export function resolveDemandTwin(catalog: ExhibitionCatalog | null, order: Order): DemandTwinScene {
  return resolveDemandTwinForOrder(catalog, order)
}

/** @deprecated use resolveDemandTwin(catalog, order) */
export function resolveDemandTwinById(catalog: ExhibitionCatalog | null, orderId: string): DemandTwinScene | null {
  if (!catalog) return null
  return catalog.demandTwins[orderId] ?? null
}

export function resolveOpcPortfolio(
  catalog: ExhibitionCatalog | null,
  entrepreneurId: string,
  entrepreneurName?: string,
  skills?: string[],
): OpcPortfolio {
  const generated = buildUniqueOpcPortfolio(entrepreneurId, entrepreneurName, skills)
  const own = catalog?.opcPortfolios[entrepreneurId]
  const base = own ?? generated
  return assignPortfolioVideos(
    {
      ...base,
      tagline: own?.tagline ?? generated.tagline,
      serviceMap: own?.serviceMap ?? generated.serviceMap,
      cases: own?.cases?.length ? own.cases : generated.cases,
      mapUrl: base.mapUrl ?? generated.mapUrl,
      mapRegion: own?.mapRegion ?? generated.mapRegion,
      avatar: resolveOpcAvatar(entrepreneurId, entrepreneurName),
    },
    entrepreneurId,
  )
}

export function findPortfolioCase(
  portfolio: OpcPortfolio,
  caseId: string | null,
): PortfolioCase | null {
  if (!caseId) return portfolio.cases[0] ?? null
  return portfolio.cases.find((c) => c.id === caseId) ?? portfolio.cases[0] ?? null
}
