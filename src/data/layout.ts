import { ROUTES } from '../constants'
import { MenuItem } from '../types'

// ********** Sidebar Data **********

export const menuList: MenuItem[] = [
  {
    title: 'You',
    menu: [
      { id: 1, title: 'profile', url: ROUTES.ADMIN.PROFILE, icon: 'user-profile', type: 'link' },
      // { id: 2, title: 'email_preferences', url: ROUTES.ADMIN.HOME, icon: 'mail-box', type: 'link' },
      // { id: 3, title: 'manage_sessions', url: ROUTES.ADMIN.HOME, icon: 'manage-sessions', type: 'link' },
    ],
  },
  {
    title: 'Your Team',
    menu: [
      // { id: 4, title: 'dashboard', url: ROUTES.ADMIN.DASHBOARD, icon: 'home', type: 'link' },
      // { id: 5, title: 'team_overview', url: ROUTES.ADMIN.HOME, icon: 'eye-view', type: 'link' },
      { id: 6, title: 'manage_team_members', url: ROUTES.ADMIN.MANAGE_TEAM, icon: 'manage-team', type: 'link' },
      { id: 7, title: 'manage_channels', url: ROUTES.ADMIN.MANAGE_CHANNEL, icon: 'manage-team', type: 'link' },
      { id: 8, title: 'team_permissions', url: ROUTES.ADMIN.TEAM_PERMISSION, icon: 'team-permission', type: 'link' },
      // { id: 9, title: 'webhooks', url: ROUTES.ADMIN.HOME, icon: 'web-hook', type: 'link' },
      { id: 10, title: 'custom_fields', url: ROUTES.ADMIN.CUSTOM_FIELDS, icon: 'custom-fields', type: 'link' },
      // { id: 11, title: 'import_team', url: ROUTES.ADMIN.HOME, icon: 'import-team', type: 'link' },
      // { id: 12, title: 'billing', url: ROUTES.ADMIN.HOME, icon: 'plans', type: 'link' },
      // { id: 13, title: 'request_a_feature', url: ROUTES.ADMIN.HOME, icon: 'align-horizontally', type: 'link' },
      // { id: 14, title: 'help', url: ROUTES.ADMIN.HOME, icon: 'help', type: 'link' },
    ],
  },
]
