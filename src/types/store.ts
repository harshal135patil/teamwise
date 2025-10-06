import { UserAvailabilityStatus } from '../constants'
import { ChatItem, Screen } from './components'

export interface ExtendedChatItem extends ChatItem {
  members?: string[]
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
