// File 5

import { ChatItem } from './components'

export interface ExtendedChatItem extends ChatItem {
  members?: string[]
  status?: 'sent' | 'delivered' | 'seen' | string
  unread_count?: number
}

interface ChatUserStatus {
  [userId: string]: 'online' | 'offline' | 'away' | string
}

export interface ChatSliceType {
  selectedChat: ExtendedChatItem | any
  allChats: ExtendedChatItem[]
  allTeamMembers: any
  selectedChatMessages: any[]
  userStatus: ChatUserStatus
  unreadCounts: any
  lastReadTimestamps: Record<string, string>
}

export interface LoaderState {
  loading: boolean
  pageLoading: Record<string, boolean>
}
