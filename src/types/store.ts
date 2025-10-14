import { UserAvailabilityStatus, UserTeamStatus } from '../constants'
import { TeamSettingField } from './api'
import { ID } from './common'
import { ChatItem, Screen } from './components'

export interface ExtendedChatItem extends ChatItem {
  members?: string[]
  description?: string | null
  created_by?: ID | null
  team_member_status?: UserTeamStatus
  display_name?: string | null
  team_role?: string | null
  custom_field?: string | null
}
export interface PermissionsState {
  teamSetting: TeamSettingField | null
  permissionModal: {
    isOpen: boolean
    title: string
    content: string
    variant: 'info' | 'warning' | 'success' | 'danger'
  }
}

export interface ChatSliceType {
  selectedChat: ExtendedChatItem | any
  allChats: ExtendedChatItem[]
  allTeamMembers: any
  selectedChatMessages: any[]
  selectedPinMessages: any[]
  selectedFavMessages: any[]
  unreadCounts: any
  lastReadTimestamps: Record<string, string>
  targetMessageId: null | string
  hasUnreadMentions: Record<string, boolean>
  mutedChats: Record<string, { muted_until: string | null; duration: string }>
  currentCallStatus: string
  callParticipants: { participants: any[]; channelId: number | null; chatType: string }
}

export interface LoaderState {
  loading: boolean
  pageLoading: Record<string, boolean>
}

export interface ScreenState {
  screen: Screen
  currentTab: string
}

export interface UserStatus {
  status: UserAvailabilityStatus.Online | UserAvailabilityStatus.Offline | UserAvailabilityStatus.Away | string
  lastSeen?: string | null
}

export interface UserStatusState {
  userStatus: Record<string, UserStatus>
}

export interface ShortCutKeyState {
  searchModal: boolean
  searchInput: boolean
}
