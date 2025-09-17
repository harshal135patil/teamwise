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
  onSubmit: ({ body, files }: { body: string; files?: File[]}) => void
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
}

export interface JumpToMenuProps {
  sectionLabel: string
  chatContainerRef: any
  scrollToBottom: () => void
  onClose?: () => void // Add this prop to close the popover
}

export interface EmojiWrapperProps {
  children: ReactNode
  hint: string
  onEmojiSelect: (emoji: any) => void
  id: string
  reactionPicker: boolean
}

export interface RendererProps {
  value: string, 
  message?:Message,
  mentions?: string[]
}

export interface CreateChannelProps {
  createChannelModal:boolean,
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
  onEdit: (message: Message) => void,
  actionPermission?:any
}

export interface ChannelsTabProps {
  filteredChannels: ChatItem[]
  allChannels: ChatItem[]
  searchTerm: string
  viewMore: boolean
  channelsLimit: number
  onSearchChange: (value: string) => void
  onToggleViewMore: () => void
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
  allMembers: ChatItem[]
  searchTerm: string
  viewMore: boolean
  isLoading: boolean
  membersLimit: number
  onSearchChange: (value: string) => void
  onToggleViewMore: () => void
  onMemberSelect: (member: ChatItem) => void
  onResetPagination: () => void
}