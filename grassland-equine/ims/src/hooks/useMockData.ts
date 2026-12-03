import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { buildHorseHallData } from '@/data/horseIndustry'
import type {
  DashboardData,
  FulfillmentFlow,
  FulfillmentItem,
  MemberProfile,
  PlatformKPI,
  UnionServices,
} from '@/types'
import type { ExhibitionCatalog } from '@/types/exhibition'
import type { TrainingCoursesBySkill } from '@/utils/trainingSkillMatch'

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`Failed to fetch ${path}`)
  return res.json()
}

export function useMockData() {
  const initialLoadRef = useRef(true)
  const {
    setPlatform,
    setOrders,
    setEntrepreneurs,
    setFulfillments,
    setMemberProfile,
    setFulfillmentFlow,
    setUnionServices,
    setDashboard,
    setExhibitionCatalog,
    setTrainingCourses,
    clearTempHiddenOrders,
    regionMode,
    setRegionMode,
    platform,
  } = useAppStore()

  const loadAll = async () => {
    try {
      const [
        platformData,
        fulfillmentsData,
        profileData,
        flowData,
        unionData,
        dashboardData,
        catalogData,
        coursesData,
      ] = await Promise.all([
        fetchJson<PlatformKPI>('/data/platform.json'),
        fetchJson<FulfillmentItem[]>('/data/fulfillment.json'),
        fetchJson<MemberProfile>('/data/profile.json'),
        fetchJson<FulfillmentFlow>('/data/fulfillment-flow.json'),
        fetchJson<UnionServices>('/data/union-services.json'),
        fetchJson<DashboardData>('/data/dashboard.json'),
        fetchJson<ExhibitionCatalog>('/data/exhibition-catalog.json'),
        fetchJson<TrainingCoursesBySkill>('/data/training-courses.json'),
      ])

      setPlatform(platformData)
      const hallParam = new URLSearchParams(window.location.search).get('hall')
      const hallOwnsHorses = hallParam === 'opc' || hallParam === 'training'
      if (!hallOwnsHorses) {
        const pack = buildHorseHallData('opc')
        setOrders(pack.orders)
        setEntrepreneurs(pack.entrepreneurs)
      }
      setFulfillments(fulfillmentsData)
      setMemberProfile(profileData)
      setFulfillmentFlow(flowData)
      setUnionServices(unionData)
      setDashboard(dashboardData)
      setExhibitionCatalog(catalogData)
      setTrainingCourses(coursesData)
      if (initialLoadRef.current) {
        clearTempHiddenOrders()
        initialLoadRef.current = false
      }
    } catch (e) {
      console.error('Mock data load error:', e)
    }
  }

  useEffect(() => {
    let cancelled = false
    const hallParam = new URLSearchParams(window.location.search).get('hall')
    const onHall = hallParam === 'opc' || hallParam === 'training'
    const run = async () => {
      if (cancelled) return
      await loadAll()
    }
    if (!onHall) {
      void run()
      return () => {
        cancelled = true
      }
    }
    const timer = window.setTimeout(() => {
      void run()
    }, 1200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!platform?.localPriorityEndsAt) return
    const end = new Date(platform.localPriorityEndsAt).getTime()
    const check = () => {
      if (Date.now() >= end && regionMode === 'local') {
        setRegionMode('national')
      }
    }
    check()
    const timer = setInterval(check, 1000)
    return () => clearInterval(timer)
  }, [platform?.localPriorityEndsAt, regionMode, setRegionMode])
}
