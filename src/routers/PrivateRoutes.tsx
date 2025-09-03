import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getStorage } from '../utils'
import { RoleType, ROUTES, STORAGE_KEYS } from '../constants'

export const PrivateRoutes = () => {
  const isAuthenticated = true
  const location = useLocation()
  const storage = getStorage()
  const role = storage.getItem(STORAGE_KEYS.Team_Member_Role)
  const token = storage.getItem(STORAGE_KEYS.TOKEN)
  const isAdmin = role === RoleType.Admin && token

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
