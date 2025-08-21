import { isSameDay } from 'date-fns'
import { useEffect } from 'react'
import ChatSection from '../../components/web/chat'
import ChatSidebar from '../../components/web/sidebar'
import { getSectionLabel } from '../../components/web/utils/custom-functions'
import { useAwayDetector } from '../../components/web/chat/hooks'
import { Channel, DM, SOCKET } from '../../constants'
import { NotificationService } from '../../services/notification.service'
import { socket } from '../../services/socket-setup'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  addNewChat,
  deleteMessage,
  editMessage,
  setSelectedChatMessages,
  updateChannelMembers,
  updateChatOnNewMessage,
  updateMessageFavoriteState,
  updateMessagePinState,
  updateMessageReactions,
  updateMessageStatus,
  updateMultipleUserStatus,
  updateUserStatus,
} from '../../store/slices/chatSlice'
import Store from '../../store/store'
import { useDocumentVisibility } from '../../utils/hooks/useDocumentVisibility'
import { Reaction } from '../../types/common'
import CallManager from '../../components/web/call/CallManager'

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

const WebLayout = () => {
  const { user, token } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  useAwayDetector(user?.id ?? null)
  if (typeof window !== 'undefined') {
    NotificationService.loadPreferences()
    NotificationService.initialize().catch((e) => console.error('Notification init error:', e))
  }

  const isWindowVisible = useDocumentVisibility()

  useEffect(() => {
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

      return () => {
        socket.off('connect', handleConnect)
      }
    }
  }, [user, token])

  useEffect(() => {
    if (user) {
      const handleReceiveMessage = (newMessage: any) => {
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
        }

        if (newMessage.channel_id && currentSelectedChat?.type === Channel) {
          isMessageForCurrentChat = newMessage.channel_id === currentSelectedChat.id
          isMessageForUser = true // receiver is part of the channel
          // if (newMessage?.metadata.type == 'channel_removal') {
          //   console.log('channel removal')
          //   dispatch(removeChannelMember(newMessage?.metadata?.id))
          // }
        } else if (!newMessage.channel_id || newMessage?.type == DM) {
          isMessageForCurrentChat =
            currentSelectedChat?.type === DM &&
            ((newMessage.sender_id === currentSelectedChat.id && newMessage.recipient_id === currentUserId) ||
              (newMessage.sender_id === currentUserId && newMessage.recipient_id === currentSelectedChat.id))

          isMessageForUser = newMessage.recipient_id === currentUserId
        }
        // if (newMessage?.metadata.type == 'channel_removal') {
        //   dispatch(removeChannelMember(newMessage?.metadata?.id))
        // }

        shouldNotify = isMessageForUser && newMessage.sender_id !== currentUserId

        // If it's for the selected chat, update the messages
        if (isMessageForCurrentChat) {
          const messageDate = new Date(newMessage.created_at)
          const lastSection = currentSections[currentSections.length - 1]
          const lastMessageDate = lastSection?.messages?.length
            ? new Date(lastSection.messages[lastSection.messages.length - 1].created_at)
            : null

          // Check if we need a new date section
          const shouldCreateNewSection = !lastMessageDate || !isSameDay(messageDate, lastMessageDate)

          let updatedSections = [...currentSections]

          if (shouldCreateNewSection) {
            // Create new section with today's date
            const sectionLabel = getSectionLabel(messageDate)
            updatedSections = [
              ...currentSections,
              {
                label: sectionLabel,
                messages: [newMessage],
              },
            ]
          } else {
            // Add to last section
            updatedSections = updatedSections.map((section, index) => {
              if (index === updatedSections.length - 1) {
                return {
                  ...section,
                  messages: [...section.messages, newMessage],
                }
              }
              return section
            })
          }

          dispatch(setSelectedChatMessages(updatedSections))
          // if (newMessage.sender_id === currentUserId) {
          //   requestAnimationFrame(() => {
          //     // forceScrollToBottom()
          //   })
          // }
        }

        if (shouldNotify) {
          const isViewingRelevantChat = isMessageForCurrentChat

          if (!isViewingRelevantChat || !isWindowVisible) {
            NotificationService.playSound()

            // Show browser notification if window is hidden
            if (!isWindowVisible) {
              const senderName = newMessage.sender?.name || 'Someone'
              const messagePreview =
                newMessage.content.length > 30 ? newMessage.content.substring(0, 30) + '...' : newMessage.content

              const notificationTitle = newMessage.isChannelMessage
                ? `New message in ${currentSelectedChat?.name || Channel}`
                : `${senderName} sent a message`

              NotificationService.showBrowserNotification(notificationTitle, {
                body: messagePreview,
                icon: '/assets/images/layout/1.png',
              })
            }
          }
        }

        // Always dispatch this to update the chat list in sidebar
        dispatch(
          updateChatOnNewMessage({
            ...newMessage,
            currentUserId,
          }),
        )
      }

      const handleUserStatusUpdate = ({ userId, status }: { userId: string; status: string }) => {
        dispatch(updateUserStatus({ userId, status }))
      }

      const handleChannelAdded = (channel: any) => {
        dispatch(
          addNewChat({
            type: Channel,
            id: channel.id,
            name: channel.name,
            // description: channel.description,
            latest_message_at: new Date().toISOString(),
            pinned: false,
            last_message: null,
          }),
        )
        // Automatically join the channel room
        socket.emit('join-channel', channel.id)
      }

      const handleMembersAdded = ({ channelId, newMemberIds }: { channelId: string; newMemberIds: string[] }) => {
        dispatch(updateChannelMembers({ channelId, memberIds: newMemberIds }))
      }

      const handleBulkUserStatusUpdate = (users: Array<{ userId: string; status: string }>) => {
        dispatch(updateMultipleUserStatus(users))
      }

      const handleUpdateMessageUpdate = ({ messageId, status }: { messageId: string; status: string }) => {
        dispatch(
          updateMessageStatus({
            messageId: messageId,
            userId: user?.id,
            status: status,
          }),
        )
      }

      const handleMessageDeleted = (deletedMessage: DeletedMessagePayload) => {
        dispatch(deleteMessage({ messageId: deletedMessage.id }))
      }

      const handleMessageUpdated = (updatedMessage: UpdatedMessagePayload) => {
        dispatch(editMessage(updatedMessage))
      }

      const handleMessagePinState = (pinMessage: PinMessagePayload) => {
        dispatch(updateMessagePinState({ messageId: pinMessage.message_id, pinned: pinMessage.isPinned }))
      }

      const handleMessageFavoriteState = (favoriteMessage: FavoriteMessagePayload) => {
        dispatch(updateMessageFavoriteState({
          messageId: favoriteMessage.message_id,
          isFavorite: favoriteMessage.isFavorite
        }))
      }

      const handleMessageReactionUpdated = (data: { message_id: string; reactions: Reaction[] }) => {
        dispatch(updateMessageReactions({ messageId: data.message_id, reactions: data.reactions }));
      };


      // user online offline status update
      socket.on(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
      socket.on(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
      socket.on(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
      // message listeners
      socket.on('message-favorite', handleMessageFavoriteState)
      socket.on(SOCKET.Listeners.Message_Pin, handleMessagePinState)
      socket.on(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
      socket.on(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
      socket.on(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
      // channel listeners
      socket.on(SOCKET.Listeners.Channel_Added, handleChannelAdded)
      socket.on(SOCKET.Listeners.New_Channel, handleChannelAdded)
      socket.on(SOCKET.Listeners.Members_Added, handleMembersAdded)
      socket.on(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated);
      return () => {
        socket.off('message-favorite', handleMessageFavoriteState)
        socket.off(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
        socket.off(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
        socket.off(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
        socket.off(SOCKET.Listeners.New_Channel, handleChannelAdded)
        socket.off(SOCKET.Listeners.Channel_Added, handleChannelAdded)
        socket.off(SOCKET.Listeners.Members_Added, handleMembersAdded)
        socket.off(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
        socket.off(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
        socket.off(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
        socket.off(SOCKET.Listeners.Message_Pin, handleMessagePinState)
        socket.off(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated);
      }
    }
  }, [socket, dispatch, user, isWindowVisible])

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
