import { ReactNode } from 'react'
import { RouteObject } from 'react-router-dom'
import CustomFields from '../components/admin/custom-fields'
import TeamSetting from '../components/admin/team-setting'
// import TeamSettingOld from '../components/admin/team-setting/TeamSettingOld'
import CreateCustomFieldForm from '../components/admin/custom-fields/CreateCustomFieldForm'
import CreateCustomFieldNew from '../components/admin/custom-fields/CreateCustomFieldNew'
import TeamSettingOld from '../components/admin/team-setting/teamsettingOld'
import ManageTeams from '../components/admin/teams'
import UserProfileContainer from '../components/admin/user-profile'
import { ROUTES } from '../constants'
import Error404 from '../pages/ErrorPage404'
import ManageChannel from '../components/admin/channel'
import ChannelMembers from '../components/admin/channel/ChannelMember'
import Dashboard from '../components/admin/dashboard'

type Role = 'admin' | 'user'

// Extended RouteObject with role-based access
export type AdminRoutes = RouteObject & {
  access: Role[]
  path: string
  element?: ReactNode
}

// Central route config with access control
export const AdminRoutes: AdminRoutes[] = [
  {
    path: ROUTES.ADMIN.PROFILE,
    element: <UserProfileContainer />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.CUSTOM_FIELDS,
    element: <CustomFields />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.CREATE_CUSTOM_FIELD,
    element: <CreateCustomFieldForm />,
    access: ['admin'],
  },
  {
    path: '/admin/create/custom-field-new',
    element: <CreateCustomFieldNew />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.DASHBOARD,
    element: <Dashboard />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.MANAGE_TEAM,
    element: <ManageTeams />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.MANAGE_CHANNEL,
    element: <ManageChannel />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.MANAGE_CHANNEL_MEMBER,
    element: <ChannelMembers />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.ERROR_404,
    element: <Error404 />,
    access: ['admin'],
  },
  {
    path: ROUTES.ADMIN.TEAM_PERMISSION,
    element: <TeamSetting />,
    access: ['admin'],
  },
  {
    path: '/admin/team-permission-new',
    element: <TeamSettingOld />,
    access: ['admin'],
  },
]
