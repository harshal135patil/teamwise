import { isSameDay } from 'date-fns'
import Quill from 'quill'
import { useEffect } from 'react'
import CallManager from '../../components/web/call/CallManager'
import ChatSection from '../../components/web/chat'
import { useAwayDetector } from '../../components/web/chat/hooks'
import ChatSidebar from '../../components/web/sidebar'
import { getSectionLabel } from '../../components/web/utils/custom-functions'
import { Channel, CHAT_CONSTANTS, DM, ImageBaseUrl, SOCKET, STORAGE_KEYS } from '../../constants'
import { NotificationService } from '../../services/notification.service'
import { socket } from '../../services/socket-setup'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  addNewChat,
  deleteMessage,
  editMessage,
  markChatAsRead,
  removeChannelFromChats,
  setSelectedChatMessages,
  updateChannelMembers,
  updateChatOnNewMessage,
  updateMessageFavoriteState,
  updateMessagePinStateWithData,
  updateMessageReactions,
  updateMessageStatus,
} from '../../store/slices/chatSlice'
import { updateMultipleUserStatus, updateUserStatus } from '../../store/slices/userStatusSlice'
import Store from '../../store/store'
import { Reaction } from '../../types/common'
import { getInitials, getStorage } from '../../utils'
import { useDocumentVisibility } from '../../utils/hooks/useDocumentVisibility'

interface DeletedMessagePayload {
  id: string | number
}

interface UpdatedMessagePayload {
  id: string | number
  content: string
  sender_id: string | number
  created_at: string
}

interface PinMessagePayload {
  message_id: number
  isPinned: boolean
}

interface FavoriteMessagePayload {
  message_id: number
  isFavorite: boolean
}

const generateInitialsIcon = (sender: any): string => {
  const name = sender?.name || sender?.first_name || 'Unknown'
  const initials = getInitials(name)
  const firstLetter = initials || name.charAt(0).toUpperCase()

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return '/assets/images/layout/1.png'
  }

  canvas.width = 64
  canvas.height = 64

  const gradient = ctx.createLinearGradient(0, 0, 64, 64)
  gradient.addColorStop(0, '#007bff')
  gradient.addColorStop(1, '#0056b3')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = 'white'
  ctx.font = 'bold 20px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(firstLetter, 32, 32)

  return canvas.toDataURL()
}

const getNotificationIcon = (sender: any): string => {
  const imageSrc = typeof sender?.avatar === 'string' ? sender.avatar : sender?.avatar || ''

  if (imageSrc) {
    return ImageBaseUrl + imageSrc
  }
  return generateInitialsIcon(sender)
}

const WebLayout = () => {
  const { user, token } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  useAwayDetector(user?.id ?? null)
  const isWindowVisible = useDocumentVisibility()
  const storage = getStorage()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      NotificationService.loadPreferences()
      NotificationService.initialize().catch((e) => console.error('Notification init error:', e))
    }
  }, [])

  useEffect(() => {
    let heartbeatInterval: NodeJS.Timeout | null = null

    if (user && token) {
      if (!socket.connected) {
        socket.connect()
      }

      const handleConnect = () => {
        socket.emit(SOCKET.Emitters.Join_Room, user.id)
      }

      socket.on('connect', handleConnect)
      if (socket.connected) {
        handleConnect()
      }

      // Set up heartbeat for status updates
      if (socket.connected && user?.id) {
        heartbeatInterval = setInterval(() => {
          socket.emit('request-status-update')
        }, CHAT_CONSTANTS.USER_STATUS_HEARTBEAT) // Every 5 minutes
      }

      return () => {
        socket.off('connect', handleConnect)
        if (heartbeatInterval) {
          clearInterval(heartbeatInterval)
        }
      }
    }
    storage.removeItem(STORAGE_KEYS.ADDING_TEAM)
  }, [user, token, socket])

  useEffect(() => {
    if (user) {
      const handleReceiveMessage = (newMessage: any) => {
        console.log("🚀 ~ handleReceiveMessage ~ newMessage:", newMessage)
        const currentState = Store.getState().chat
        const currentSections = currentState?.selectedChatMessages || []
        const currentSelectedChat = currentState?.selectedChat
        const currentUserId = user?.id

        if (!currentUserId) return

        let shouldNotify = false
        let isMessageForCurrentChat = false
        let isMessageForUser = false

        if (newMessage.recipient_id === currentUserId) {
          socket.emit(SOCKET.Emitters.Message_Delivered, {
            messageId: newMessage.id,
            senderId: newMessage.sender_id,
          })
        } else if (newMessage.channel_id && newMessage.sender_id !== currentUserId) {
          socket.emit(SOCKET.Emitters.Message_Delivered, {
            messageId: newMessage.id,
            senderId: newMessage.sender_id,
          })
        }

        if (newMessage.channel_id && currentSelectedChat?.type === Channel) {
          isMessageForCurrentChat = newMessage.channel_id === currentSelectedChat.id
          isMessageForUser = true
        } else if (!newMessage.channel_id || newMessage?.type === DM) {
          isMessageForCurrentChat =
            currentSelectedChat?.type === DM &&
            ((newMessage.sender_id === currentSelectedChat.id && newMessage.recipient_id === currentUserId) ||
              (newMessage.sender_id === currentUserId && newMessage.recipient_id === currentSelectedChat.id))
          isMessageForUser = newMessage.recipient_id === currentUserId
        }

        shouldNotify = isMessageForUser && newMessage.sender_id !== currentUserId

        if (isMessageForCurrentChat) {
          const messageWithCompleteData = {
            ...newMessage,
            statuses: newMessage.statuses || [],
            reactions: newMessage.reactions || [],
            isPinned: newMessage.isPinned || false,
            isFavorite: newMessage.isFavorite || false,
          }

          const messageDate = new Date(messageWithCompleteData.created_at)
          const lastSection = currentSections[currentSections.length - 1]
          const lastMessageDate = lastSection?.messages?.length
            ? new Date(lastSection.messages[lastSection.messages.length - 1].created_at)
            : null

          const shouldCreateNewSection = !lastMessageDate || !isSameDay(messageDate, lastMessageDate)

          let updatedSections = [...currentSections]

          if (shouldCreateNewSection) {
            const sectionLabel = getSectionLabel(messageDate)
            updatedSections = [
              ...currentSections,
              {
                label: sectionLabel,
                messages: [messageWithCompleteData],
              },
            ]
          } else {
            updatedSections = updatedSections.map((section, index) => {
              if (index === updatedSections.length - 1) {
                return {
                  ...section,
                  messages: [...section.messages, messageWithCompleteData],
                }
              }
              return section
            })
          }

          dispatch(setSelectedChatMessages(updatedSections))
        }

        if (shouldNotify) {
          if (!isWindowVisible) {
            NotificationService.playSound()
            const senderName = newMessage.sender?.name || 'Someone'
            const notificationIcon = getNotificationIcon(newMessage.sender)
            const notificationTitle = newMessage.channel_id
              ? `New message in ${currentSelectedChat?.name || 'Channel'}`
              : `${senderName} sent a message`
            const plainPreview = getPlainTextFromContent(newMessage.content).substring(0, 30) + '...'
            NotificationService.showBrowserNotification(notificationTitle, {
              body: plainPreview,
              icon: notificationIcon,
            })
          }
        }

        dispatch(
          updateChatOnNewMessage({
            ...newMessage,
            currentUserId,
          }),
        )
      }

      const handleUserStatusUpdate = ({
        userId,
        status,
        lastSeen,
      }: {
        userId: string
        status: string
        lastSeen?: string
      }) => {
        if (!userId || !status) {
          console.warn('Invalid user status update:', { userId, status, lastSeen })
          return
        }
        dispatch(updateUserStatus({ userId, status, lastSeen }))
      }

      const handleBulkUserStatusUpdate = (users: Array<{ userId: string; status: string; lastSeen?: string }>) => {
        if (!Array.isArray(users) || users.some((u) => !u.userId || !u.status)) {
          console.warn('Invalid bulk user status update:', users)
          return
        }
        dispatch(updateMultipleUserStatus(users))
      }

      const handleChannelAdded = (channel: any) => {
        dispatch(
          addNewChat({
            type: Channel,
            id: channel.id,
            name: channel.name,
            latest_message_at: new Date().toISOString(),
            pinned: false,
            last_message: null,
          }),
        )
        socket.emit('join-channel', channel.id)
      }

      const handleChannelDeleted = (deletedChannel: DeletedMessagePayload) => {
        dispatch(removeChannelFromChats({ channelId: deletedChannel.id }))
      }

      const handleMembersAdded = ({ channelId, newMemberIds }: { channelId: string; newMemberIds: string[] }) => {
        dispatch(updateChannelMembers({ channelId, memberIds: newMemberIds }))
      }

      const handleUpdateMessageUpdate = ({
        messageId,
        status,
        userId,
      }: {
        messageId: string
        status: string
        userId: string
      }) => {
        dispatch(
          updateMessageStatus({
            messageId: messageId,
            userId: userId,
            status: status,
          }),
        )

        if (status === 'seen') {
          const currentState = Store.getState().chat
          const messageChat = currentState.allChats.find((chat) => {
            if (chat.last_message?.id?.toString() === messageId) {
              return true
            }
            return false
          })

          if (messageChat) {
            const chatKey = `${messageChat.type}_${messageChat.id}`
            const currentUnreadCount = currentState.unreadCounts[chatKey] || 0

            if (userId === user?.id && currentUnreadCount > 0) {
              dispatch(
                markChatAsRead({
                  chatId: messageChat.id,
                  type: messageChat.type,
                }),
              )
            }
          }
        }
      }

      const handleMessageDeleted = (deletedMessage: DeletedMessagePayload) => {
        dispatch(deleteMessage({ messageId: deletedMessage.id }))
      }

      const handleMessageUpdated = (updatedMessage: UpdatedMessagePayload) => {
        dispatch(editMessage(updatedMessage))
      }

      const handleMessagePinState = (pinMessage: PinMessagePayload) => {
        dispatch(updateMessagePinStateWithData({ messageId: pinMessage.message_id, pinned: pinMessage.isPinned }))
      }

      const handleMessageFavoriteState = (favoriteMessage: FavoriteMessagePayload) => {
        dispatch(
          updateMessageFavoriteState({
            messageId: favoriteMessage.message_id,
            isFavorite: favoriteMessage.isFavorite,
          }),
        )
      }

      const handleMessageReactionUpdated = (data: { message_id: string; reactions: Reaction[] }) => {
        dispatch(updateMessageReactions({ messageId: data.message_id, reactions: data.reactions }))
      }

      socket.on(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
      socket.on(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
      socket.on(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
      socket.on('message-favorite', handleMessageFavoriteState)
      socket.on(SOCKET.Listeners.Message_Pin, handleMessagePinState)
      socket.on(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
      socket.on(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
      socket.on(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
      socket.on(SOCKET.Listeners.Channel_Deleted, handleChannelDeleted )
      socket.on(SOCKET.Listeners.Channel_Added, handleChannelAdded)
      socket.on(SOCKET.Listeners.New_Channel, handleChannelAdded)
      socket.on(SOCKET.Listeners.Members_Added, handleMembersAdded)
      socket.on(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated)

      return () => {
        socket.off('message-favorite', handleMessageFavoriteState)
        socket.off(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
        socket.off(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
        socket.off(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
        socket.off(SOCKET.Listeners.New_Channel, handleChannelAdded)
        socket.off(SOCKET.Listeners.Channel_Added, handleChannelAdded)
        socket.off(SOCKET.Listeners.Channel_Deleted, handleChannelDeleted)
        socket.off(SOCKET.Listeners.Members_Added, handleMembersAdded)
        socket.off(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
        socket.off(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
        socket.off(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
        socket.off(SOCKET.Listeners.Message_Pin, handleMessagePinState)
        socket.off(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated)
      }
    }
  }, [socket, dispatch, user, isWindowVisible])

  function getPlainTextFromContent(value: string): string {
    if (value.includes('"ops"') || (value.startsWith('{') && value.includes('"insert"'))) {
      try {
        const quill = new Quill(document.createElement('div'))
        quill.setContents(JSON.parse(value))
        return quill.getText().trim()
      } catch {
        return value
      }
    }
    return value.replace(/<[^>]*>/g, '')
  }

  return (
    <div className="sidebar-active main-page">
      <div className="messenger-box sidebar-toggle">
        <ChatSidebar />
        <ChatSection />
      </div>
      <CallManager />
    </div>
  )
}

export default WebLayout
