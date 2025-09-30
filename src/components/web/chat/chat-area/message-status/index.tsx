// import { FC, useCallback } from 'react'
// import { queries } from '../../../../../api'
// import { useAppSelector } from '../../../../../store/hooks'
// import { Message, Status } from '../../../../../types/common'

// interface MessageStatusProps {
//   message: Message
//   isLastMessage: boolean
// }

// const MessageStatus: FC<MessageStatusProps> = ({ message, isLastMessage }) => {
//   const { user } = useAppSelector((store) => store.auth)
//   const { selectedChat, selectedChatMessages } = useAppSelector((store) => store.chat)

//   const { data: channelData } = queries.useGetChannelById(
//     { id: selectedChat?.id },
//     { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
//   )

//   // const findLastReadMessage = useCallback(() => {
//   //   if (!selectedChatMessages || !user?.id) return null
//   //   const allMessages: Message[] = []
//   //   selectedChatMessages.forEach((dateGroup: any) => {
//   //     if (dateGroup.messages && Array.isArray(dateGroup.messages)) {
//   //       allMessages.push(...dateGroup.messages)
//   //     }
//   //   })
//   //   const sortedMessages = allMessages.sort(
//   //     (a: Message, b: Message) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
//   //   )

//   //   const userMessages = sortedMessages.filter((msg: Message) => msg.sender_id === user.id)

//   //   for (const msg of userMessages) {
//   //     const hasSeenStatus = msg?.statuses?.find((status) => status.status === 'seen')

//   //     if (hasSeenStatus) {
//   //       const messageTime = new Date(msg.created_at).getTime()
//   //       const hasNewerMessageFromOthers = sortedMessages.some(
//   //         (otherMsg: Message) =>
//   //           otherMsg.sender_id !== user.id && new Date(otherMsg.created_at).getTime() > messageTime,
//   //       )
//   //       if (hasNewerMessageFromOthers) {
//   //         continue
//   //       }
//   //       return msg.id
//   //     }
//   //   }

//   //   return null
//   // }, [selectedChatMessages, user?.id])

//   const findLastReadMessage = useCallback(() => {
//     if (!selectedChatMessages || !user?.id) return null

//     // Flatten all messages from all date groups
//     const allMessages: Message[] = []
//     selectedChatMessages.forEach((dateGroup: any) => {
//       if (dateGroup.messages && Array.isArray(dateGroup.messages)) {
//         allMessages.push(...dateGroup.messages)
//       }
//     })

//     // Sort all messages by creation time (newest first)
//     const sortedMessages = allMessages.sort(
//       (a: Message, b: Message) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
//     )

//     // Find the absolute last message in the entire conversation
//     const absoluteLastMessage = sortedMessages[0] // First item is the newest

//     // Get messages sent by current user
//     const userMessages = sortedMessages.filter((msg: Message) => msg.sender_id === user.id)

//     // Find the last message that has been read
//     for (const msg of userMessages) {
//       // Check if any status has seen status
//       const hasSeenStatus = msg?.statuses?.find((status) => status.status === 'seen')

//       if (hasSeenStatus) {
//         // NEW LOGIC: Check if the absolute last message is from others and newer than this read message
//         if (absoluteLastMessage && absoluteLastMessage.sender_id !== user.id) {
//           const messageTime = new Date(msg.created_at).getTime()
//           const lastMessageTime = new Date(absoluteLastMessage.created_at).getTime()

//           // If the absolute last message from others is newer, skip this read message
//           if (lastMessageTime > messageTime) {
//             continue
//           }
//         }

//         return msg.id
//       }
//     }

//     return null
//   }, [selectedChatMessages, user?.id])

//   const renderMessageStatus = useCallback(
//     (message: Message) => {
//       if (message.sender_id !== user?.id) return null

//       const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []
//       const lastReadMessageId = findLastReadMessage()

//       if (selectedChat?.type === 'channel') {
//         const channelMembersCount = channelData?.channel?.members?.length || 0
//         const expectedRecipients = Math.max(channelMembersCount - 1, 0)

//         if (expectedRecipients === 0) {
//           return <div className="letter-box-light">✓</div>
//         }

//         const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
//         const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length

//         if (seenCount >= expectedRecipients && message.id === lastReadMessageId) {
//           return <div className="letter-box-light">R</div>
//         } else if ((deliveredCount > 0 || seenCount > 0) && message.id === lastReadMessageId) {
//           return <div className="letter-box-secondary">D</div>
//         } else if (seenCount <= expectedRecipients && deliveredCount < 0 && isLastMessage) {
//           return <div className="letter-box-light">✓</div>
//         }
//       } else {
//         const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
//         const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')

//         if (hasDeliveredStatus && isLastMessage) {
//           return <div className="letter-box-secondary">D</div>
//         } else if (hasSeenStatus && message.id === lastReadMessageId) {
//           return <div className="letter-box-light">R</div>
//         } else if (!hasSeenStatus && !hasDeliveredStatus && isLastMessage) {
//           return <div className="letter-box-light">✓</div>
//         }
//         return null
//       }
//     },
//     [selectedChat, user?.id, channelData, isLastMessage, findLastReadMessage],
//   )

//   return user.id == message.sender_id && <div className="d-flex gap-2">{renderMessageStatus(message)}</div>
// }

// export default MessageStatus

import { FC, useCallback } from 'react'
import { queries } from '../../../../../api'
import { useAppSelector } from '../../../../../store/hooks'
import { Message, Status } from '../../../../../types/common'

interface MessageStatusProps {
  message: Message
  isLastMessage: boolean
}

const MessageStatus: FC<MessageStatusProps> = ({ message, isLastMessage }) => {
  const { user } = useAppSelector((store) => store.auth)
  const { selectedChat, selectedChatMessages } = useAppSelector((store) => store.chat)
  const { userStatus } = useAppSelector((store) => store.userStatus)
  const userStatusData = selectedChat?.id ? userStatus[selectedChat.id] : { status: 'offline', lastSeen: null }
  const status = userStatusData?.status || 'offline'
  console.log('🚀 ~ MessageStatus ~ status:', status)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )

  // Common function to find last message with specific status
  const findLastMessageByStatus = useCallback(
    (statusType: 'seen' | 'delivered') => {
      if (!selectedChatMessages || !user?.id) return null

      // Flatten all messages from all date groups
      const allMessages: Message[] = []
      selectedChatMessages.forEach((dateGroup: any) => {
        if (dateGroup.messages && Array.isArray(dateGroup.messages)) {
          allMessages.push(...dateGroup.messages)
        }
      })

      // Sort all messages by creation time (newest first)
      const sortedMessages = allMessages.sort(
        (a: Message, b: Message) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )

      // Find the absolute last message in the entire conversation
      const absoluteLastMessage = sortedMessages[0] // First item is the newest

      // Get messages sent by current user
      const userMessages = sortedMessages.filter((msg: Message) => msg.sender_id === user.id)

      // Find the last message that has the specified status
      for (const msg of userMessages) {
        // Check if any status has the specified status type
        const hasTargetStatus = msg?.statuses?.find((status) => status.status === statusType)

        if (hasTargetStatus) {
          // Check if the absolute last message is from others and newer than this message
          if (absoluteLastMessage && absoluteLastMessage.sender_id !== user.id) {
            const messageTime = new Date(msg.created_at).getTime()
            const lastMessageTime = new Date(absoluteLastMessage.created_at).getTime()

            // If the absolute last message from others is newer, skip this message
            if (lastMessageTime > messageTime) {
              continue
            }
          }

          return msg.id
        }
      }

      return null
    },
    [selectedChatMessages, user?.id],
  )

  // Get both last message IDs using the common function
  const lastReadMessageId = findLastMessageByStatus('seen')
  const lastDeliveredMessageId = findLastMessageByStatus('delivered')

  const renderMessageStatus = useCallback(
    (message: Message) => {
      if (message.sender_id !== user?.id) return null

      const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []
      if (selectedChat?.type === 'channel') {
        const channelMembersCount = channelData?.channel?.members?.length || 0
        const expectedRecipients = Math.max(channelMembersCount - 1, 0)
        if (expectedRecipients === 0) {
          return <div className="letter-box-light">✓</div>
        }

        const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
        const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length
        if (seenCount >= expectedRecipients && message.id === lastReadMessageId) {
          return <div className="letter-box-light">R</div>
        } else if ((deliveredCount > 0 || seenCount > 0) && message.id === lastDeliveredMessageId) {
          return <div className="letter-box-secondary">D</div>
        } else if (deliveredCount <= 0 && isLastMessage) {
          return <div className="letter-box-light">✓</div>
        }
      } else {
        const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
        const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')

        if (hasSeenStatus && message.id === lastReadMessageId) {
          return <div className="letter-box-light">R</div>
        }
        if (status === 'offline' && isLastMessage) {
          return <div className="letter-box-light">✓</div>
        } else if (hasDeliveredStatus && message.id === lastDeliveredMessageId) {
          return <div className="letter-box-secondary">D</div>
        }
        return null
      }
    },
    [selectedChat, user?.id, channelData, isLastMessage, lastReadMessageId, lastDeliveredMessageId],
  )

  return user.id == message.sender_id && <div className="d-flex gap-2">{renderMessageStatus(message)}</div>
}

export default MessageStatus
