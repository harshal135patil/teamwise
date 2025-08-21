import { createBrowserRouter } from 'react-router-dom'
import { ROUTES } from '../constants'
import AdminLayout from '../layout/admin'
import Error403 from '../pages/ErrorPage403'
import Error404 from '../pages/ErrorPage404'
import { getStorage } from '../utils'
import { AdminRoutes } from './AdminRoutes'
import PrivateRoutes from './PrivateRoutes'

const storage = getStorage()
const userRole = storage.getItem('teamMemberRole') || 'user'
const team = storage.getItem('team')

const isAdmin = userRole?.teamMemberRole === 'admin' || team?.teamMemberRole === 'admin' || team?.name

// Router setup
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
