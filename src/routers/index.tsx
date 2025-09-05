import { createBrowserRouter } from 'react-router-dom'
import { RoleType, ROUTES, STORAGE_KEYS } from '../constants'
import AdminLayout from '../layout/admin'
import Error403 from '../pages/ErrorPage403'
import Error404 from '../pages/ErrorPage404'
import { getStorage } from '../utils'
import { AdminRoutes } from './AdminRoutes'
import PrivateRoutes from './PrivateRoutes'

const storage = getStorage()
const userRole = storage.getItem(STORAGE_KEYS.Team_Member_Role)  || storage.getItem(STORAGE_KEYS.Team)?.teamRole|| RoleType.Member
const isAdmin = userRole === RoleType.Admin

const Router = createBrowserRouter([
  {
    element: <PrivateRoutes />,
    children: isAdmin
      ? [
          {
            element: <AdminLayout />,
            children: [
              ...AdminRoutes,
              {
                path: ROUTES.ADMIN.ERROR_404,
                element: <Error404 />,
              },
            ],
          },
        ]
      : [
          {
            path: '*',
            element: <Error403 />, // Renders outside AdminLayout
          },
        ],
  },
  {
    path: ROUTES.ADMIN.ERROR_403,
    element: <Error403 />,
  },
  {
    path: '*',
    element: <Error404 />,
  },
])

export default Router
