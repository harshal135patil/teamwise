import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Channel, DM, STORAGE_KEYS } from '../../constants'
import { ChatSliceType, ExtendedChatItem } from '../../types'
import { getStorage } from '../../utils'
import { Message, Reaction } from '../../types/common'

const storage = getStorage()
const initialState: ChatSliceType = {
  selectedChat: storage.getItem(STORAGE_KEYS.Selected_Chat) || null,
  allChats: [],
  selectedChatMessages: [],
  userStatus: {},
  unreadCounts: {},
  lastReadTimestamps: {},
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setAllChats: (state, action: PayloadAction<ExtendedChatItem[]>) => {
      state.allChats = action.payload.map((chat) => {
        // Initialize unread counts from API response
        const chatKey = `${chat.type}_${chat.id}`
        if (typeof chat.unread_count !== 'undefined') {
          state.unreadCounts[chatKey] = chat.unread_count
        }
        return chat
      })
    },
    selectChat: (state, action: PayloadAction<ExtendedChatItem>) => {
      state.selectedChat = action.payload
      if (action.payload) {
        storage.setItem(STORAGE_KEYS.Selected_Chat, action.payload)
      } else {
        storage.removeItem(STORAGE_KEYS.Selected_Chat)
      }
    },
    setSelectedChatMessages: (state, action: PayloadAction<any[]>) => {
      state.selectedChatMessages = action.payload
    },
    addNewChat: (state, action: PayloadAction<ExtendedChatItem>) => {
      const newChat = action.payload
      const exists = state.allChats.find((chat) => chat.id === newChat.id && chat.type === newChat.type)
      if (!exists) {
        const firstUnpinnedIndex = state.allChats.findIndex((chat) => !chat.pinned)
        if (firstUnpinnedIndex === -1) {
          state.allChats.push(newChat)
        } else {
          state.allChats.splice(firstUnpinnedIndex, 0, newChat)
        }
        const chatKey = `${newChat.type}_${newChat.id}`
        if (typeof newChat.unread_count !== 'undefined') {
          state.unreadCounts[chatKey] = newChat.unread_count
        } else {
          state.unreadCounts[chatKey] = 0
        }
      }
    },
    updateChatOnNewMessage: (state, action) => {
      const newMessage = action.payload
      const isChannel = !!newMessage.channel_id
      const currentUserId = newMessage?.currentUserId

      const isFromCurrentUser = newMessage.sender_id === currentUserId

      // Don't count messages from current user as unread
      if (!isFromCurrentUser) {
        const chatKey = isChannel ? `channel_${newMessage.channel_id}` : `dm_${newMessage.sender_id}`

        // Only increment if the chat isn't currently selected
        const isSelectedChat =
          state.selectedChat?.id === (isChannel ? newMessage.channel_id : newMessage.sender_id) &&
          state.selectedChat?.type === (isChannel ? Channel : DM)

        if (!isSelectedChat) {
          state.unreadCounts[chatKey] = (state.unreadCounts[chatKey] || 0) + 1
          // Update the unread_count in the chat object if it exists
          const chatIndex = state.allChats.findIndex(
            (chat) =>
              chat.id === (isChannel ? newMessage.channel_id : newMessage.sender_id) &&
              chat.type === (isChannel ? Channel : DM),
          )
          if (chatIndex !== -1) {
            state.allChats[chatIndex].unread_count = state.unreadCounts[chatKey]
          }
        }
      }
      // Determine the chat ID based on message type and current user
      const chatId = isChannel
        ? newMessage.channel_id
        : newMessage.sender_id === currentUserId
          ? newMessage.recipient_id
          : newMessage.sender_id

      const chatIndex = state.allChats.findIndex(
        (chat) => chat.id === chatId && chat.type === (isChannel ? Channel : DM),
      )

      if (chatIndex !== -1) {
        // Chat exists - update it
        const chat = state.allChats[chatIndex]
        const updatedChat = {
          ...chat,
          last_message: newMessage,
          latest_message_at: newMessage.created_at || new Date().toISOString(),
          // Update name and avatar for DM if sender is the chat partner
          ...(!isChannel &&
            chat.id === newMessage.sender_id && {
              name: newMessage.sender?.name || chat.name,
              avatar: newMessage.sender?.avatar || chat.avatar,
            }),
        }

        // Remove from current position and add to top
        state.allChats.splice(chatIndex, 1)
        state.allChats.unshift(updatedChat)
      } else {
        // Chat doesn't exist - create new chat
        if (isChannel) {
          const newChannelChat = {
            type: Channel,
            id: newMessage.channel_id,
            name: newMessage.channel?.name || `Channel ${newMessage.channel_id}`,
            email: null,
            avatar: newMessage.channel?.avatar || null,
            latest_message_at: newMessage.created_at || new Date().toISOString(),
            pinned: false,
            last_message: newMessage,
            members: newMessage.channel?.members || [],
          }
          state.allChats.unshift(newChannelChat)
          const chatKey = `channel_${newMessage.channel_id}`
          state.unreadCounts[chatKey] = 1
        } else {
          // For DM messages, create new DM chat
          const isFromCurrentUser = newMessage.sender_id === currentUserId
          const newChat = {
            type: 'dm',
            id: chatId,
            name: isFromCurrentUser
              ? newMessage.recipient?.name || `User ${newMessage.recipient_id}`
              : newMessage.sender?.name || `User ${newMessage.sender_id}`,
            email: isFromCurrentUser ? newMessage.recipient?.email || null : newMessage.sender?.email || null,
            avatar: isFromCurrentUser ? newMessage.recipient?.avatar || null : newMessage.sender?.avatar || null,
            latest_message_at: newMessage.created_at || new Date().toISOString(),
            pinned: false,
            last_message: newMessage,
            unread_count: isFromCurrentUser ? 0 : 1,
          }
          state.allChats.unshift(newChat)
          const chatKey = `dm_${chatId}`
          state.unreadCounts[chatKey] = isFromCurrentUser ? 0 : 1
        }
      }
    },

    togglePinChat: (state, action: PayloadAction<{ id: string | number; type: string; pinned: boolean }>) => {
      const { id, type, pinned } = action.payload

      const updatedChats = state.allChats.map((chat) =>
        chat.id === id && chat.type === type ? { ...chat, pinned } : chat,
      )

      state.allChats = updatedChats.sort((a, b) => {
        if (a.pinned === b.pinned) {
          return (b.latest_message_at || '').localeCompare(a.latest_message_at || '')
        }
        return a.pinned ? -1 : 1
      })

      if (state.selectedChat?.id === id && state.selectedChat?.type === type) {
        state.selectedChat.pinned = pinned
        storage.setItem(STORAGE_KEYS.Selected_Chat, state.selectedChat)
      }
    },
    updateUserStatus: (
      state,
      action: PayloadAction<{ userId: string; status: 'online' | 'offline' | 'away' | string }>,
    ) => {
      const { userId, status } = action.payload
      state.userStatus[userId] = status
    },
    updateMultipleUserStatus: (
      state,
      action: PayloadAction<Array<{ userId: string; status: 'online' | 'offline' | 'away' | string }>>,
    ) => {
      action.payload.forEach(({ userId, status }) => {
        state.userStatus[userId] = status
      })
    },
    updateChannelMembers: (state, action: PayloadAction<{ channelId: string; memberIds: string[] }>) => {
      const { channelId, memberIds } = action.payload
      const channel = state.allChats.find((chat) => chat.id === channelId && chat.type === Channel)
      if (channel) {
        if (!channel.members) {
          channel.members = []
        }
        channel.members = [...new Set([...channel.members, ...memberIds])]
      }
    },
    removeChannelFromChats: (state, action: PayloadAction<{ channelId: string }>) => {
      const { channelId } = action.payload
      state.allChats = state.allChats.filter((chat) => !(chat.id === channelId))

      if (state.selectedChat?.id === channelId) {
        state.selectedChat = null
        storage.removeItem(STORAGE_KEYS.Selected_Chat)
      }
    },
    updateMessageStatus: (
      state,
      action: PayloadAction<{
        messageId: string | number
        userId: string | number
        status: string
        updated_at?: string
      }>,
    ) => {
      const { messageId, userId, status, updated_at } = action.payload
      const now = new Date().toISOString()

      // Helper function to update status in a message
      const updateStatusInMessage = (message: any) => {
        if (message.id !== messageId) return message

        const existingStatusIndex = message.statuses?.findIndex((s: any) => s.user_id === userId) ?? -1

        const newStatus = {
          user_id: userId,
          status,
          updated_at: updated_at || now,
        }

        if (existingStatusIndex >= 0) {
          // Update existing status
          const newStatuses = [...message.statuses]
          newStatuses[existingStatusIndex] = newStatus
          return {
            ...message,
            statuses: newStatuses,
          }
        } else {
          // Add new status
          return {
            ...message,
            statuses: [...(message.statuses || []), newStatus],
          }
        }
      }

      // Update status in selected chat messages (which is an array of sections)
      state.selectedChatMessages = state.selectedChatMessages.map((section) => ({
        ...section,
        messages: section.messages.map(updateStatusInMessage),
      }))

      // Update status in last_message of all chats if needed
      state.allChats = state.allChats.map((chat) => {
        if (chat.last_message?.id === messageId) {
          return {
            ...chat,
            last_message: updateStatusInMessage(chat.last_message),
          }
        }
        return chat
      })
    },

    markChatAsRead: (state, action: PayloadAction<{ chatId: string | number; type: string }>) => {
      const { chatId, type } = action.payload
      const chatKey = `${type}_${chatId}`

      // Update unread count to 0
      state.unreadCounts[chatKey] = 0

      // Update last read timestamp
      state.lastReadTimestamps[chatKey] = new Date().toISOString()

      // If this is the currently selected chat, clear its unread count
      const chatIndex = state.allChats.findIndex((c) => c.id === chatId && c.type === type)
      if (chatIndex !== -1) {
        state.allChats[chatIndex].unread_count = 0
      }
    },
    editMessage: (state, action: PayloadAction<any>) => {
      const updatedMessage = action.payload

      // 1. Update in selectedChatMessages
      state.selectedChatMessages = state.selectedChatMessages.map((section) => ({
        ...section,
        messages: section.messages.map((msg: Message) => (msg.id === updatedMessage.id ? { ...msg, ...updatedMessage } : msg)),
      }))

      // 2. Update last_message in allChats if needed
      state.allChats = state.allChats.map((chat) => {
        if (chat.last_message?.id === updatedMessage.id) {
          return {
            ...chat,
            last_message: { ...chat.last_message, ...updatedMessage },
          }
        }
        return chat
      })
    },

    deleteMessage: (state, action: PayloadAction<{ messageId: string | number }>) => {
      const { messageId } = action.payload

      // 1. Remove message and drop empty sections
      state.selectedChatMessages = state.selectedChatMessages
        .map((section) => {
          const filteredMessages = section.messages.filter((msg: Message) => msg.id !== messageId)
          if (section.label && filteredMessages.length === 0) {
            return null // remove section entirely
          }
          return {
            ...section,
            messages: filteredMessages,
          }
        })
        .filter(Boolean)

      // 2. Update last_message in allChats if needed
      const chatIndex = state.allChats.findIndex(
        (chat) => chat.id === state.selectedChat?.id && chat.type === state.selectedChat?.type,
      )

      if (chatIndex !== -1) {
        const allRemainingMessages = state.selectedChatMessages.flatMap((section) => section.messages)

        const newLastMessage = allRemainingMessages.length
          ? allRemainingMessages[allRemainingMessages.length - 1]
          : null

        state.allChats[chatIndex].last_message = newLastMessage
        state.allChats[chatIndex].latest_message_at = newLastMessage?.created_at || null
      }
    },
    updateMessagePinState: (state, action: PayloadAction<{ messageId: number; pinned: boolean }>) => {
      const { messageId, pinned } = action.payload

      // Update in selectedChatMessages
      state.selectedChatMessages = state.selectedChatMessages.map((section) => ({
        ...section,
        messages: section.messages.map((msg: Message) => (msg.id === messageId ? { ...msg, isPinned: pinned } : msg)),
      }))

      // Also update last_message if needed
      state.allChats = state.allChats.map((chat) => {
        if (chat.last_message?.id === messageId) {
          return { ...chat, last_message: { ...chat.last_message, isPinned: pinned } }
        }
        return chat
      })
    },
    updateMessageFavoriteState: (state, action: PayloadAction<{ messageId: number; isFavorite: boolean }>) => {
      const { messageId, isFavorite } = action.payload
      state.selectedChatMessages = state.selectedChatMessages.map((section) => ({
        ...section,
        messages: section.messages.map((msg: Message) => (msg.id === messageId ? { ...msg, isFavorite: isFavorite } : msg)),
      }))

      state.allChats = state.allChats.map((chat) =>
        chat.last_message?.id === messageId
          ? { ...chat, last_message: { ...chat.last_message, isFavorite: isFavorite } }
          : chat,
      )
    },
    updateMessageReactions: (state, action: PayloadAction<{messageId: string, reactions: Reaction[]}>) => {
      const { messageId, reactions } = action.payload
      state.selectedChatMessages = state.selectedChatMessages.map((section) => ({
        ...section,
        messages: section.messages.map((msg: Message) =>
          msg.id === messageId ? { ...msg, reactions: reactions } : msg,
        ),
      }))
    },
  },
})

export const {
  selectChat,
  setAllChats,
  setSelectedChatMessages,
  addNewChat,
  updateChatOnNewMessage,
  togglePinChat,
  updateUserStatus,
  updateMultipleUserStatus,
  updateChannelMembers,
  removeChannelFromChats,
  updateMessageStatus,
  markChatAsRead,
  deleteMessage,
  editMessage,
  updateMessagePinState,
  updateMessageFavoriteState,
  updateMessageReactions,
} = chatSlice.actions

export default chatSlice.reducer
