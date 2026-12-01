import { createBrowserRouter } from 'react-router-dom'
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
        path: 'stories/:slug',
        lazy: async () => ({ Component: (await import('../views/story/PortalStoryPage')).default }),
      },
      {
        path: 'notices',
        lazy: async () => ({ Component: (await import('../views/notices/PortalNoticesPage')).default }),
      },
      {
        path: 'contact',
        lazy: async () => ({ Component: (await import('../views/contact/PortalContactPage')).default }),
      },
      { path: '*', Component: NotFound },
    ],
  }],
}])
