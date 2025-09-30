import { InfiniteData, useQueryClient } from '@tanstack/react-query'
import { isSameDay } from 'date-fns'
import { useEffect } from 'react'
import { getSectionLabel } from '../../../components/web/utils/custom-functions'
import { Channel, DM, MessageType, SOCKET } from '../../../constants'
import { NotificationService } from '../../../services/notification.service'
import { socket } from '../../../services/socket-setup'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { removeChannelMember } from '../../../store/slices/channelSlice'
import {
addNewChat,
deleteMessage,
editMessage,
markChatAsRead,
removeChannelFromChats,
selectChat,
setSelectedChatMessages,
updateChannelMembers,
updateChatOnNewMessage,
updateMessageFavoriteState,
updateMessagePinStateWithData,
updateMessageReactions,
updateMessageStatus,
updateChatDndState,
  updateMemberStatusInChats,
} from '../../../store/slices/chatSlice'
import { updateMultipleUserStatus, updateUserStatus } from '../../../store/slices/userStatusSlice'
import { updateDndState, updateMemberRoleLocal } from '../../../store/slices/teamSlice'
import Store from '../../../store/store'
import { ExtendedChatItem } from '../../../types'
import { Reaction } from '../../../types/common'
import { isChatMuted } from '../../../utils/mute-utils'
import {
DeletedMessagePayload,
FavoriteMessagePayload,
getNotificationIcon,
getPlainTextFromContent,
PinMessagePayload,
UpdatedMessagePayload,
} from '../utils/notificationUtils'

export const useSocketHandlers = () => {
const dispatch = useAppDispatch()
const { user } = useAppSelector((store) => store.auth)
const { userTeamData } = useAppSelector((store) => store.team)
const { selectedChatMessages, selectedChat } = useAppSelector((store) => store.chat)
const queryClient = useQueryClient()

useEffect(() => {
  if (!user) return

  // const handleReceiveMessage = (newMessage: any) => {
  //   const currentState = Store.getState().chat
  //   const currentSections = currentState?.selectedChatMessages || []
  //   const currentSelectedChat = currentState?.selectedChat
  //   const currentUserId = user?.id

  //   if (!currentUserId) return

  //   let shouldNotify = false
  //   let isMessageForCurrentChat = false
  //   let isMessageForUser = false

  //   let chatType: 'dm' | 'channel'
  //   let chatId: string
  //   if (newMessage.channel_id) {
  //     chatType = Channel
  //     chatId = newMessage.channel_id
  //   } else {
  //     chatType = DM
  //     chatId = newMessage.recipient_id === currentUserId ? newMessage.sender_id : newMessage.recipient_id
  //   }
  //   const queryKey = ['messages', chatId, chatType]
  //   queryClient.setQueryData(
  //     queryKey,
  //     (oldData: InfiniteData<{ messages: any[]; nextOffset: number; hasMore: boolean }> | undefined) => {
  //       if (!oldData) return oldData

  //       const newPages = oldData.pages.map((page, index) => {
  //         if (index === oldData.pages.length - 1) {
  //           const currentMessages = currentSections.flatMap((section) => section.messages)
  //           const currentMessageMap = new Map(currentMessages.map((msg) => [msg.id.toString(), msg]))
  //           const validMessages = page.messages
  //             .filter(
  //               (msg) => currentMessageMap.has(msg.id.toString()) || msg.id === newMessage.id,
  //             )
  //             .map((msg) => {
  //               const reduxMessage = currentMessageMap.get(msg.id.toString())
  //               if (reduxMessage) {
  //                 return {
  //                   ...msg,
  //                   ...reduxMessage,
  //                   id: msg.id,
  //                   created_at: msg.created_at,
  //                   updated_at: reduxMessage.updated_at || msg.updated_at,
  //                 }
  //               }
  //               return msg
  //             })

  //           return {
  //             ...page,
  //             messages: [
  //               ...validMessages,
  //               {
  //                 ...newMessage,
  //                 statuses: newMessage.statuses || [],
  //                 reactions: newMessage.reactions || [],
  //                 isPinned: newMessage.isPinned || false,
  //                 isFavorite: newMessage.isFavorite || false,
  //               },
  //             ],
  //           }
  //         }
  //         return page
  //       })

  //       return {
  //         ...oldData,
  //         pages: newPages,
  //       }
  //     },
  //   )

  //   if (newMessage.recipient_id === currentUserId) {
  //     socket.emit(SOCKET.Emitters.Message_Delivered, {
  //       messageId: newMessage.id,
  //       senderId: newMessage.sender_id,
  //     })
  //   } else if (newMessage.channel_id && newMessage.sender_id !== currentUserId) {
  //     socket.emit(SOCKET.Emitters.Message_Delivered, {
  //       messageId: newMessage.id,
  //       senderId: newMessage.sender_id,
  //     })
  //   }

  //   if (newMessage.channel_id && currentSelectedChat?.type === Channel) {
  //     isMessageForCurrentChat = newMessage.channel_id === currentSelectedChat.id
  //     isMessageForUser = true
  //   } else if (!newMessage.channel_id || newMessage?.type === DM) {
  //     isMessageForCurrentChat =
  //       currentSelectedChat?.type === DM &&
  //       ((newMessage.sender_id === currentSelectedChat.id && newMessage.recipient_id === currentUserId) ||
  //         (newMessage.sender_id === currentUserId && newMessage.recipient_id === currentSelectedChat.id))
  //     isMessageForUser = newMessage.recipient_id === currentUserId
  //   }

  //   shouldNotify = isMessageForUser && newMessage.sender_id !== currentUserId

  //   if (shouldNotify) {
  //     const chatId = newMessage.channel_id || newMessage.sender_id
  //     const chatType = newMessage.channel_id ? Channel : DM
  //     const mutedChats = currentState?.mutedChats || {}

  //     if (isChatMuted(mutedChats, chatId, chatType)) {
  //       shouldNotify = false
  //     }
  //   }

  //   if (isMessageForCurrentChat) {
  //     const messageWithCompleteData = {
  //       ...newMessage,
  //       statuses: newMessage.statuses || [],
  //       reactions: newMessage.reactions || [],
  //       isPinned: newMessage.isPinned || false,
  //       isFavorite: newMessage.isFavorite || false,
  //     }

  //     const messageDate = new Date(messageWithCompleteData.created_at)
  //     const lastSection = currentSections[currentSections.length - 1]
  //     const lastMessageDate = lastSection?.messages?.length
  //       ? new Date(lastSection.messages[lastSection.messages.length - 1].created_at)
  //       : null

  //     const shouldCreateNewSection = !lastMessageDate || !isSameDay(messageDate, lastMessageDate)

  //     let updatedSections = [...currentSections]

  //     if (shouldCreateNewSection) {
  //       const sectionLabel = getSectionLabel(messageDate)
  //       updatedSections = [
  //         ...currentSections,
  //         {
  //           label: sectionLabel,
  //           messages: [messageWithCompleteData],
  //         },
  //       ]
  //     } else {
  //       updatedSections = updatedSections.map((section, index) => {
  //         if (index === updatedSections.length - 1) {
  //           return {
  //             ...section,
  //             messages: [...section.messages, messageWithCompleteData],
  //           }
  //         }
  //         return section
  //       })
  //     }

  //     dispatch(setSelectedChatMessages(updatedSections))
  //   }

  //   if (shouldNotify) {
  //     const isWindowVisible = document.visibilityState === 'visible'
  //     if (!isWindowVisible) {
  //       NotificationService.playSound()
  //       const senderName = newMessage.sender?.name || 'Someone'
  //       const notificationIcon = getNotificationIcon(newMessage.sender)
  //       const notificationTitle = newMessage.channel_id
  //         ? `New message in ${currentSelectedChat?.name || 'Channel'}`
  //         : `${senderName} sent a message`
  //       const plainPreview = getPlainTextFromContent(newMessage.content).substring(0, 30) + '...'
  //       NotificationService.showBrowserNotification(notificationTitle, {
  //         body: plainPreview,
  //         icon: notificationIcon,
  //       })
  //     }
  //   }

  //   dispatch(
  //     updateChatOnNewMessage({
  //       ...newMessage,
  //       currentUserId,
  //     }),
  //   )
  // }

  const handleReceiveMessage = (newMessage: any) => {
    const currentState = Store.getState().chat
    const currentSections = currentState?.selectedChatMessages || []
    const currentSelectedChat = currentState?.selectedChat
    const currentUserId = user?.id

    if (!currentUserId) return

    let shouldNotify = false
    let isMessageForCurrentChat = false
    let isMessageForUser = false

    let chatType: 'dm' | 'channel'
    let chatId: string
    if (newMessage.channel_id) {
      chatType = Channel
      chatId = newMessage.channel_id
    } else {
      chatType = DM
      chatId = newMessage.recipient_id === currentUserId ? newMessage.sender_id : newMessage.recipient_id
    }
    const queryKey = ['messages', chatId, chatType]

    queryClient.setQueryData(
      queryKey,
      (oldData: InfiniteData<{ messages: any[]; nextOffset: number; hasMore: boolean }> | undefined) => {
        if (!oldData) return oldData

        const newPages = oldData.pages.map((page, index) => {
          if (index === oldData.pages.length - 1) {
            const currentMessages = currentSections.flatMap((section) => section.messages)
            const currentMessageMap = new Map(currentMessages.map((msg) => [msg.id.toString(), msg]))

            const updatedMessages = page.messages.map((msg) => {
              const reduxMessage = currentMessageMap.get(msg.id.toString())
              if (reduxMessage) {
                return {
                  ...msg,
                  ...reduxMessage,
                  id: msg.id,
                  created_at: msg.created_at,
                  updated_at: reduxMessage.updated_at || msg.updated_at,
                }
              }
              return msg
            })

            const messageExists = updatedMessages.some((msg) => msg.id.toString() === newMessage.id.toString())

            if (messageExists) {
              return {
                ...page,
                messages: updatedMessages,
              }
            } else {
              return {
                ...page,
                messages: [
                  ...updatedMessages,
                  {
                    ...newMessage,
                    statuses: newMessage.statuses || [],
                    reactions: newMessage.reactions || [],
                    isPinned: newMessage.isPinned || false,
                    isFavorite: newMessage.isFavorite || false,
                  },
                ],
              }
            }
          }
          return page
        })

        return {
          ...oldData,
          pages: newPages,
        }
      },
    )

    if (
      newMessage.recipient_id === currentUserId ||
      (newMessage.channel_id && newMessage.sender_id !== currentUserId)
    ) {
      console.log('marking msg delivered')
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

    shouldNotify = !userTeamData.do_not_disturb && isMessageForUser && newMessage.sender_id !== currentUserId

    if (newMessage.message_type === MessageType.Call) {
      shouldNotify = false
    }

    if (shouldNotify) {
      const chatId = newMessage.channel_id || newMessage.sender_id
      const chatType = newMessage.channel_id ? Channel : DM
      const mutedChats = currentState?.mutedChats || {}

      if (isChatMuted(mutedChats, chatId, chatType)) {
        shouldNotify = false
      }
    }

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
      const isWindowVisible = document.visibilityState === 'visible'
      if (!isWindowVisible) {
        NotificationService.playSound()
        const senderName = newMessage.sender?.name || 'Someone'
        const notificationIcon = getNotificationIcon(newMessage.sender)
        const notificationTitle = newMessage.channel_id
          ? `${currentSelectedChat?.name || 'Channel'}`
          : `${senderName}`
        const plainPreview = getPlainTextFromContent(newMessage.content).substring(0, 30)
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

  // Channel handling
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
    dispatch(updateChannelMembers({ channelId, memberIds: newMemberIds ?? [] }))
  }

  // const handleMemberRemovedFromChannel = ({ channelId, userId }: { channelId: string; userId: string }) => {
  //   // If the current user was removed, remove the channel from their sidebar
  //   if (userId === user?.id) {
  //     dispatch(removeChannelFromChats({ channelId }))
  //     // If the user was viewing this channel, clear the selected chat
  //     if (selectedChat?.id === channelId) {
  //       dispatch(selectChat(null as unknown as ExtendedChatItem))
  //     }
  //   } else {
  //     // If another user was removed, update the channel member list
  //     dispatch(removeChannelMember(userId))
  //   }
  // }

  const handleMemberLeftChannel = ({ channelId, userId }: { channelId: string; userId: string }) => {
    // If the current user left, remove the channel from their sidebar
    if (userId === user?.id) {
      dispatch(removeChannelFromChats({ channelId }))
      // If the user was viewing this channel, clear the selected chat
      if (selectedChat?.id === channelId) {
        dispatch(selectChat(null as unknown as ExtendedChatItem))
      }
    } else {
      // If another user left, update the channel member list
      dispatch(removeChannelMember(userId))
    }
  }

  // Add a new handler for when the current user leaves a channel
  // const handleChannelLeft = ({ channelId, userId }: { channelId: string; userId: string }) => {
  //   // This is specifically for when the current user leaves
  //   if (userId === user?.id) {
  //     dispatch(removeChannelFromChats({ channelId }))
  //     // If the user was viewing this channel, clear the selected chat
  //     if (selectedChat?.id === channelId) {
  //       dispatch(selectChat(null as unknown as ExtendedChatItem))
  //     }
  //   }
  // }

  // const handleMemberAddedToChannel = ({
  //   channelId,
  //   userIds,
  //   channel,
  // }: {
  //   channelId: string
  //   userIds?: string[]
  //   channel?: any
  //   members?: any[]
  // }) => {
  //   const safeUserIds = userIds || []

  //   dispatch(updateChannelMembers({ channelId, memberIds: safeUserIds }))

  //   if (user?.id && safeUserIds.includes(user.id) && channel) {
  //     dispatch(
  //       addNewChat({
  //         type: 'channel',
  //         id: channelId,
  //         name: channel.name,
  //         latest_message_at: new Date().toISOString(),
  //         pinned: false,
  //         last_message: null,
  //       }),
  //     )
  //   }
  // }

  // const handleMemberRoleUpdated = ({ userId, newRole }: { userId: string; newRole: string }) => {
  //   dispatch(updateMemberRole({ userId, newRole: newRole as any }))
  // }

  // Message status and updates
  const handleUpdateMessageUpdate = ({
    messageId,
    status,
    userId,
  }: {
    messageId: string
    status: string
    userId: string
  }) => {
    console.log('🚀 ~ handleUpdateMessageUpdate ~ userId:', userId, messageId, status),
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

  const handleMessageDeleted = (
    data: DeletedMessagePayload & { newPrevMessage?: any; hasUnreadMentions?: boolean; wasUnread?: boolean },
  ) => {
    dispatch(
      deleteMessage({
        messageId: data.messageId || data.id,
        newPrevMessage: data.newPrevMessage,
        deletedMessage: data.deletedMessage,
        hasUnreadMentions: data.hasUnreadMentions,
        wasUnread: data.wasUnread,
      }),
    )

    const currentUserId = user?.id
    if (!currentUserId) return

    let chatType: 'dm' | 'channel'
    let chatId: string | number | undefined
    if (data.channel_id) {
      chatType = Channel
      chatId = data.channel_id
    } else {
      chatType = DM
      chatId = data.recipient_id === currentUserId ? data.sender_id : data.recipient_id
    }
    const queryKey = ['messages', chatId, chatType]
    const messageIdStr = (data.messageId || data.id).toString()

    queryClient.setQueryData(
      queryKey,
      (oldData: InfiniteData<{ messages: any[]; nextOffset: number; hasMore: boolean }> | undefined) => {
        if (!oldData) return oldData

        const newPages = oldData.pages.map((page) => {
          const updatedMessages = page.messages.filter((msg) => msg.id.toString() !== messageIdStr)
          return {
            ...page,
            messages: updatedMessages,
          }
        })

        return {
          ...oldData,
          pages: newPages,
        }
      },
    )
  }

  // const handleMessageDeleted = (data: DeletedMessagePayload & { newPrevMessage?: any; hasUnreadMentions?: boolean; wasUnread?: boolean }) => {
  //   dispatch(deleteMessage({
  //     messageId: data.messageId || data.id,
  //     newPrevMessage: data.newPrevMessage,
  //     deletedMessage: data.deletedMessage,
  //     hasUnreadMentions: data.hasUnreadMentions,
  //     wasUnread: data.wasUnread,
  //   }));
  // }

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

  // DND updates
  const handleDndStatusUpdated = ({
    userId,
    teamId,
    do_not_disturb,
    do_not_disturb_until,
  }: {
    userId: string | number
    teamId: string | number
    do_not_disturb: boolean
    do_not_disturb_until: string | null
  }) => {
    // Update current user's team data if relevant
    dispatch(updateDndState({ userId, teamId, do_not_disturb, do_not_disturb_until }))
    // Update DM chat entry and selected chat if the updated user is someone we chat with
    dispatch(updateChatDndState({ userId, teamId, do_not_disturb, do_not_disturb_until }))
  }

  // Member status/role updates
  const handleMemberStatusUpdated = ({
    user_id,
    status,
    role,
  }: {
    user_id: string | number
    status?: string
    role?: string
  }) => {
    // If this update concerns the current user, update local team role
    if (role && user?.id && String(user.id) === String(user_id)) {
      dispatch(updateMemberRoleLocal({ userId: user_id, role: role as any }))
    }

    // Reflect the updated status/role in DM chats and selected chat
    dispatch(
      updateMemberStatusInChats({
        user_id,
        status: status as any,
        role: role as any,
      }),
    )
  }

  socket.on(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
  socket.on(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
  socket.on(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
  socket.on(SOCKET.Listeners.Message_Favorite, handleMessageFavoriteState)
  socket.on(SOCKET.Listeners.Message_Pin, handleMessagePinState)
  socket.on(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
  socket.on(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
  socket.on(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
  socket.on(SOCKET.Listeners.Channel_Deleted, handleChannelDeleted)
  socket.on(SOCKET.Listeners.Channel_Added, handleChannelAdded)
  socket.on(SOCKET.Listeners.New_Channel, handleChannelAdded)
  socket.on(SOCKET.Listeners.Members_Added, handleMembersAdded)
  // socket.on('member-removed-from-channel', handleMemberRemovedFromChannel)
  socket.on('member-left-channel', handleMemberLeftChannel)
  // socket.on('channel-left', handleChannelLeft)
  // socket.on(SOCKET.Listeners.Member_Added_To_Channel, handleMemberAddedToChannel)
  // socket.on('member-role-updated', handleMemberRoleUpdated)
  socket.on(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated)
  socket.on(SOCKET.Listeners.Do_Not_Disturb_Updated, handleDndStatusUpdated)
  socket.on(SOCKET.Listeners.Member_Status_Updated, handleMemberStatusUpdated)

  return () => {
    socket.off(SOCKET.Listeners.Message_Favorite, handleMessageFavoriteState)
    socket.off(SOCKET.Listeners.Receive_Message, handleReceiveMessage)
    socket.off(SOCKET.Listeners.User_Status_Update, handleUserStatusUpdate)
    socket.off(SOCKET.Listeners.Bulk_Status_Update, handleBulkUserStatusUpdate)
    socket.off(SOCKET.Listeners.New_Channel, handleChannelAdded)
    socket.off(SOCKET.Listeners.Channel_Added, handleChannelAdded)
    socket.off(SOCKET.Listeners.Channel_Deleted, handleChannelDeleted)
    socket.off(SOCKET.Listeners.Members_Added, handleMembersAdded)
    // socket.off('member-removed-from-channel', handleMemberRemovedFromChannel)
    socket.off('member-left-channel', handleMemberLeftChannel)
    // socket.off('channel-left', handleChannelLeft)
    // socket.off(SOCKET.Listeners.Member_Added_To_Channel, handleMemberAddedToChannel)
    // socket.off('member-role-updated', handleMemberRoleUpdated)
    socket.off(SOCKET.Listeners.Message_Status_Updated, handleUpdateMessageUpdate)
    socket.off(SOCKET.Listeners.Message_Deleted, handleMessageDeleted)
    socket.off(SOCKET.Listeners.Message_Updated, handleMessageUpdated)
    socket.off(SOCKET.Listeners.Message_Pin, handleMessagePinState)
    socket.off(SOCKET.Listeners.Message_Reaction_Updated, handleMessageReactionUpdated)
    socket.off(SOCKET.Listeners.Do_Not_Disturb_Updated, handleDndStatusUpdated)
    socket.off(SOCKET.Listeners.Member_Status_Updated, handleMemberStatusUpdated)
  }
}, [dispatch, user, selectedChatMessages, selectedChat, queryClient])
}
