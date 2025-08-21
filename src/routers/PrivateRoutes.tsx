import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getStorage } from '../utils'
import { ROUTES } from '../constants'

export const PrivateRoutes = () => {
  const isAuthenticated = true
  const location = useLocation()
  const storage = getStorage()
  const role = storage.getItem('teamMemberRole')
  const token = storage.getItem('token')

  const isAdmin = role?.teamMemberRole === 'admin' || token

  const isAccessingAdminRoute = location.pathname.startsWith('/admin')

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (isAccessingAdminRoute && !isAdmin) {
    return <Navigate to={ROUTES.ADMIN.ERROR_403} replace />
  }

  return <Outlet />
}

export default PrivateRoutes
