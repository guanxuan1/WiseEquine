import { expandMockCatalog } from '@/utils/expandMockCatalog'
import { getHallSystem, type HallSystemId } from '@/config/hallSystems'
import { buildHorseHallData } from '@/data/horseIndustry'
import type { Entrepreneur, Order } from '@/types'
import type { ExhibitionCatalog } from '@/types/exhibition'

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${path}?t=${Date.now()}`)
  if (!res.ok) throw new Error(`Failed to fetch ${path}`)
  return res.json()
}

export async function loadHallSystemData(
  systemId: HallSystemId,
  setters: {
    setOrders: (orders: Order[]) => void
    setEntrepreneurs: (ents: Entrepreneur[]) => void
    setExhibitionCatalog: (catalog: ExhibitionCatalog) => void
  },
): Promise<void> {
  const system = getHallSystem(systemId)
  if (system.data.ordersPath.startsWith('horse://')) {
    const pack = buildHorseHallData(systemId)
    setters.setOrders(pack.orders)
    setters.setEntrepreneurs(pack.entrepreneurs)
    try {
      const catalogData = await fetchJson<ExhibitionCatalog>(system.data.catalogPath)
      setters.setExhibitionCatalog(catalogData)
    } catch {
      // 星图圆点不依赖图录，图录失败时仍然保持已经摆好的马匹。
    }
    return
  }
  const [ordersData, entrepreneursData, catalogData] = await Promise.all([
    fetchJson<Order[]>(system.data.ordersPath),
    fetchJson<Entrepreneur[]>(system.data.entrepreneursPath),
    fetchJson<ExhibitionCatalog>(system.data.catalogPath),
  ])
  const expanded = expandMockCatalog(ordersData, entrepreneursData)
  setters.setOrders(expanded.orders)
  setters.setEntrepreneurs(expanded.entrepreneurs)
  setters.setExhibitionCatalog(catalogData)
}
