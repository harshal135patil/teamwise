// File 7

import Quill, { Delta, Op } from 'quill'
import { ReactNode, RefObject } from 'react'
import { ID, Message } from '../common'

export interface LastMessage {
  id: number
  content: string
  sender_id: number
  created_at: string
  mentions?: string[]
  pins?: string[]
}

export interface ChatItem {
  type: 'dm' | 'channel' | string
  id: ID
  profile_color?: string | null
  name: string
  email?: string | null
  avatar?: string | null
  latest_message_at?: string | null
  pinned: boolean
  last_message?: LastMessage | null
  status?: string // Optional status field if you need it
  unread_count?: number
  has_unread_mentions?: boolean
  is_muted?: boolean
  muted_until?: string | null
  mute_duration?: string
}

export interface EditorProps {
  onSubmit: ({ body, files }: { body: string; files?: File[] }) => void
  onCancel: () => void
  onChange?: () => void
  placeholder?: string
  disabled?: boolean
  defaultValue?: Delta | Op[]
  innerRef?: RefObject<Quill | null>
  variant?: 'create' | 'update'
  maxLength?: number
  // Draft functionality props
  draftKey?: string // Unique key for this chat/conversation (e.g., userId, channelId)
  enableDraft?: boolean
  draftSaveDelay?: number // Debounce delay in ms
  onMaxLengthExceeded?: (currentLength: number, maxLength: number) => void
}

export interface EditorRef {
  clearContent: () => void
  focus: () => void
  getTextLength: () => number
  clearDraft: () => void
  saveDraft: () => void
  insertMention: () => void
  setDragDropFiles?: (files: File[]) => void
  setCursorToEnd?: () => void // Add this line
}

export interface JumpToMenuProps {
  sectionLabel: string
  chatContainerRef: any
  scrollToBottom: () => void
  onClose?: () => void // Add this prop to close the popover
}

export interface EmojiWrapperProps {
  children: ReactNode
  hint?: string
  onEmojiSelect: (emoji: any) => void
  id: string
  onPickerStateChange?: (isOpen: boolean) => void
  onParentHoverChange?: any
  position?: 'top' | 'bottom' | 'right' | 'left'
}

export interface RendererProps {
  value: string
  message?: Message
  mentions?: string[]
  hideTime?: boolean
  hideIcon?: boolean
}

export interface CreateChannelProps {
  createChannelModal: boolean
  setCreateChannelModal: (value: boolean) => void
}

export type Screen =
  | 'email'
  | 'forgotPassword'
  | 'password'
  | 'webScreen'
  | 'otp'
  | 'resetPassword'
  | 'joinTeam'
  | 'createTeam'
  | 'setupProfile'
  | 'discoverTeam'
  | 'welcome'
  | 'termsAndConditions'
  | 'redirectScreen'
  | 'customFields'
  | 'channelBanner'
  | 'createChannel'
  | 'inviteChannel'
  | 'inviteTeam'
  | 'Error403'

export interface MessageActionsProps {
  message: Message
  onReply: (message: Message) => void
  onEdit: (message: Message) => void
  actionPermission?: any
  onMessageHoverChange?: (isHovered: boolean) => void
}

export interface ChannelsTabProps {
  filteredChannels: ChatItem[]
  searchTerm: string
  onSearchChange: (value: string) => void
  onChannelSelect: (channel: ChatItem) => void
  onResetPagination: () => void
}

export interface ViewMoreButtonProps {
  viewMore: boolean
  onToggle: () => void
  totalItems: number
  limit: number
}

export interface MembersTabProps {
  filteredMembers: ChatItem[]
  searchTerm: string
  isLoading: boolean
  onSearchChange: (value: string) => void
  onMemberSelect: (member: ChatItem) => void
  onResetPagination: () => void
}
