import { useTranslation } from 'react-i18next'
import AutoJoinSetting from './form-content/AutoJoinSetting'
import ChannelManagement from './form-content/ChannelManagement'
import FileSharingSettings from './form-content/FileSharingSetting'
import FileStorageSettings from './form-content/FileStorageSettings'
import GeneralSettings from './form-content/GeneralSettings'
import InvitationPermission from './form-content/InvitationPermission'
import MessageSetting from './form-content/MessageSetting'
import NotificationSettings from './form-content/NotificationsSetting'
import TeamSignUpPermissions from './form-content/TeamSignUpPermissions'

export const useTeamSettingSections = () => {
  const { t } = useTranslation()

  return [
    {
      key: 'inviteMembers',
      title: t('invite_members'),
      component: InvitationPermission,
      
    },
    {
      key: 'generalSettings',
      title: t('general_settings'),
      component: GeneralSettings,
    },
    {
      key: 'signUpPermissions',
      title: t('team_sign_up_permissions'),
      component: TeamSignUpPermissions,
    },
    {
      key: 'channelManagement',
      title: t('channel_management'),
      component: ChannelManagement,
    },
    {
      key: 'fileSharing',
      title: t('file_sharing_settings'),
      component: FileSharingSettings,
    },
    {
      key: 'fileStorage',
      title: t('file_storage_settings'),
      component: FileStorageSettings,
    },
    {
      key: 'autoJoin',
      title: t('auto_join_setting'),
      component: AutoJoinSetting,
      col:'4'
    },
    {
      key: 'notificationSettings',
      title: t('notification_settings'),
      component: NotificationSettings,
      col:'4'
    },
    {
      key: 'messageSetting',
      title: t('message_setting'),
      component: MessageSetting,
      col:'4'
    },

  ]
}
