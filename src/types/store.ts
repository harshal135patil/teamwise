import { ChatItem, Screen } from './components'

export interface ExtendedChatItem extends ChatItem {
  members?: string[]
}

export interface ChatSliceType {
  selectedChat: ExtendedChatItem | any
  allChats: ExtendedChatItem[]
  allTeamMembers: any
  selectedChatMessages: any[]
  unreadCounts: any
  lastReadTimestamps: Record<string, string>
  targetMessageId: null | string
}

export interface LoaderState {
  loading: boolean
  pageLoading: Record<string, boolean>
}

export interface ScreenState {
  screen: Screen
}

export interface UserStatus {
  status: 'online' | 'offline' | 'away' | string
  lastSeen?: string | null
}

export interface UserStatusState {
  userStatus: Record<string, UserStatus>
}
