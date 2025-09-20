import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { ROUTES, STORAGE_KEYS, TeamRole } from '../constants'
import { getStorage } from '../utils'
import { AdminRoutes } from './AdminRoutes'
import PrivateRoutes from './PrivateRoutes'

const AdminLayout = lazy(() => import('../layout/admin'))
const Error403 = lazy(() => import('../pages/ErrorPage403'))
const Error404 = lazy(() => import('../pages/ErrorPage404'))

const storage = getStorage()
const userRole =
  storage.getItem(STORAGE_KEYS.Team_Member_Role) || storage.getItem(STORAGE_KEYS.Team)?.teamRole || TeamRole.Member
const isAdmin = userRole === TeamRole.Admin

// Loading component for Suspense
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="spinner" />
  </div>
)

const Router = createBrowserRouter([
  {
    element: <PrivateRoutes />,
    children: isAdmin
      ? [
          {
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <AdminLayout />
              </Suspense>
            ),
            children: [
              ...AdminRoutes,
              {
                path: ROUTES.ADMIN.ERROR_404,
                element: (
                  <Suspense fallback={<LoadingSpinner />}>
                    <Error404 />
                  </Suspense>
                ),
              },
            ],
          },
        ]
      : [
          {
            path: '*',
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <Error403 />
              </Suspense>
            ), // Renders outside AdminLayout
          },
        ],
  },
  {
    path: ROUTES.ADMIN.ERROR_403,
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <Error403 />
      </Suspense>
    ),
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <Error404 />
      </Suspense>
    ),
  },
])

export default Router
