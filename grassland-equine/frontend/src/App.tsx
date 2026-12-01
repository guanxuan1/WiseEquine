import { RouterProvider } from 'react-router-dom'
import { router } from './router/routes'

export default function App({ onRouteError }: { onRouteError?: (error: unknown) => void }) {
  return <RouterProvider router={router} onError={onRouteError} />
}
