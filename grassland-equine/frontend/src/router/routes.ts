import { createBrowserRouter, redirect } from 'react-router-dom'
import { PortalShell } from '../components/layout/PortalShell'
import { NotFound, PageLoading, RouteError } from './RouteFeedback'

export const router = createBrowserRouter([{
  Component: PortalShell,
  HydrateFallback: PageLoading,
  children: [{
    ErrorBoundary: RouteError,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('../views/home/PortalHomePage')).default }),
      },
      {
        // 专题正文已并入 /smart-racing 的「赛事专题」板块，旧链接锚到那一节。
        path: 'stories/racing',
        loader: () => redirect('/smart-racing#smart-story'),
      },
      {
        path: 'stories/:slug',
        lazy: async () => ({ Component: (await import('../views/story/PortalStoryPage')).default }),
      },
      {
        path: 'smart-racing',
        lazy: async () => ({ Component: (await import('../views/smart-racing/PortalSmartRacingPage')).default }),
      },
      {
        path: 'notices',
        lazy: async () => ({ Component: (await import('../views/notices/PortalNoticesPage')).default }),
      },
      {
        path: 'contact',
        lazy: async () => ({ Component: (await import('../views/contact/PortalContactPage')).default }),
      },
      {
        path: 'market',
        lazy: async () => ({ Component: (await import('../views/market/MarketBoardPage')).default }),
      },
      {
        path: 'market/:horseId',
        lazy: async () => ({ Component: (await import('../views/market/MarketHorsePage')).default }),
      },
      {
        path: 'breeding',
        lazy: async () => ({ Component: (await import('../views/breeding/BreedingHomePage')).default }),
      },
      {
        path: 'breeding/horses',
        lazy: async () => ({ Component: (await import('../views/breeding/HorseListPage')).default }),
      },
      {
        path: 'breeding/horses/:horseId',
        lazy: async () => ({ Component: (await import('../views/breeding/HorseDetailPage')).default }),
      },
      {
        path: 'breeding/pedigree',
        lazy: async () => ({ Component: (await import('../views/breeding/PedigreePage')).default }),
      },
      {
        path: 'breeding/health-genetics',
        lazy: async () => ({ Component: (await import('../views/breeding/GeneticsPage')).default }),
      },
      {
        path: 'breeding/management',
        lazy: async () => ({ Component: (await import('../views/breeding/ManagementPage')).default }),
      },
      {
        path: 'breeding/analysis',
        lazy: async () => ({ Component: (await import('../views/breeding/AnalysisPage')).default }),
      },
      {
        path: 'breeding/gait',
        lazy: async () => ({ Component: (await import('../views/breeding/GaitPage')).default }),
      },
      { path: '*', Component: NotFound },
    ],
  }],
}])
