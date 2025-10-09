import { RefObject } from 'react'
import { Params } from './api'

export type ID = string | number

export interface Status {
  status: string
  user_id?: string
  [key: string]: any // Allow for additional properties if needed
}

export interface Section {
  label: string
  [key: string]: any // Allow for additional properties if needed
}

export interface Reaction {
  emoji: string
  count: number
  users: Array<string | number>
  created_at?: string
}

export interface Message {
  id: string | number
  sender_id: string
  content: string
  created_at: string
  parent_id?: string
  statuses?: Status[]
  edited?: boolean
  reactions: Reaction[]
  [key: string]: any
  parent?: Message | null
  // last_message:Message
}

export interface ReplyMessage {
  id: string
  content: string
  message_type?: string
  file_url?: string
  file_name?: string
  created_at?: string
  sender: {
    id: string
    name: string
    email: string
  }
}

export interface ChatAreaProps {
  onReply: (message: Message) => void
  onEdit: (message: Message | null) => void
  replyingTo?: ReplyMessage | null
}

export interface ExtendedChatAreaProps extends ChatAreaProps {
  onLoadMore: () => void
  hasMore: boolean
  isLoadingMore: boolean
  isLoading: boolean
  targetMessageId?: string | null
  scrollToMessageRef?: RefObject<(messageId: string) => void>
  scrollToBottomRef?: RefObject<() => void>
}

export interface MessageReadByModalProps {
  isOpen: boolean
  onClose: () => void
  selectedChat: any
  channelMembers?: any[]
  message: Message
  user: any
}

export interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  onReset?: () => void
}

export interface EditProfileModalProps {
  isOpen: boolean
  toggle: () => void
}

export interface BaseMessageProps {
  message: Message
  sectionLabel: string
  msgIndex: number
  messages: Message[]
  isLastMessage: boolean
  isEditing: boolean
  groupWithPrevious: boolean
  parentMessage?: Message | null
  allMessages?: Message[]
  onReply: (message: Message) => void
  onEdit: (message: Message) => void
  getUserName: (uid: string | number) => string
  getUserNameForPin: (uid: string | number, pinData?: any) => string
  findMessageById: (messageId: string | number) => Message | null
  redirectToParentMes: (parentMessage: Message | null) => void
  handleEditMessage: (message: Message) => void
  handleCancelEdit: () => void
  hideTime?: boolean
}
export interface MessageTypeProps {
  message: Message
  allMessages?: Message[]
  hideIcon?: boolean
  allChatMessages?: any[]
  findMessageById?: (messageId: string | number) => Message | null
}

export interface DeletedChannelPayload {
  channelId: string | number
  deletedBy?: string | number
  reason?: string
}

export interface FileItem {
  id: string
  content: string
  type: 'image' | 'video' | 'file' | 'link'
  fileName: string
  fileUrl: string
  fileSize?: number
  fileType?: string
  createdAt: string
  senderId: string
  senderName: string
  messageId: string
}

export interface GalleryItem {
  src: string
  alt: string
  messageId: string
  fileName: string
  type?: string
}

export interface ChatParams extends Params {
  id: string | number
  type: string
}

export interface ProgressBarProps {
  seriesValue: number
  title: string
  subtitle: string
  color: string
  backgroundColor?: string
}

export interface DashboardResponse {
  data?: {
    charts?: {
      messageTypeDistribution?: { message_type: string; count: number }[]
      activeUsersGraph?: { date: string; active_users: number }[]
      growthMemberChart?: { date: string; new_members: number; total_members: string }[]
    }
    counts?: {
      totalMembers?: number
      newThisWeek?: number
      totalChannels?: number
      fileShared?: number
      totalOnlineUsers?: number
      totalChats?: number
      totalMembersGrowth?: string
      newThisWeekGrowth?: string
      totalChannelsGrowth?: string
      totalOnlineUsersGrowth?: string
      totalChatsGrowth?: string
      fileSharedGrowth?: string
      mediaSharedGrowth?: string
      mediaShared?: number
      totalCalls?: number
      totalCallsGrowth: string
    }
  }
}

export interface Stats {
  icon: string
  count: number
  label: string
  trendValue: number
  isIncrease: boolean
}