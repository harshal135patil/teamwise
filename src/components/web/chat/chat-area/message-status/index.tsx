// import { FC, useCallback } from 'react'
// import { useAppSelector } from '../../../../../store/hooks'
// import { Message, Status } from '../../../../../types/common'
// import { SvgIcon } from '../../../../../shared/icons'

// interface MessageStatusProps {
//   message: Message
//   isLastMessage: boolean
// }
// const MessageStatus: FC<MessageStatusProps> = ({ message, isLastMessage }) => {
//   const { user } = useAppSelector((store) => store.auth)
//   const { selectedChat } = useAppSelector((store) => store.chat)

//   const renderMessageStatus = useCallback(
//     (message: Message, isLastSentMessage: boolean) => {
//       if (message.sender_id !== user?.id) return null

//       const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []

//       if (selectedChat?.type === 'channel') {
//         const channelMembersCount = (selectedChat as any)?.members?.length || 0
//         const expectedRecipients = Math.max(channelMembersCount - 1, 0)
//         const actualRecipientsCount =
//           expectedRecipients > 0
//             ? expectedRecipients
//             : new Set(message.statuses?.filter((s) => s.user_id !== user.id).map((s) => s.user_id)).size

//         const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
//         const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length
//         const sentCount = recipientStatuses.filter((s) => s.status === 'sent').length

//         // Show R only if ALL recipients have seen the message AND it's the last sent message
//         if (seenCount > 0 && seenCount === actualRecipientsCount && isLastSentMessage) {
//           return <div className="letter-box-light">R</div>
//         }
//         // Show D if message has been delivered to at least one recipient OR has sent status
//         else if (deliveredCount > 0 || sentCount > 0) {
//           return <div className="letter-box-secondary">D</div>
//         }
//       } else {
//         const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
//         const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')
//         const hasSentStatus = recipientStatuses.some((s) => s.status === 'sent')

//         // Show R only if message is seen AND it's the last sent message
//         if (hasSeenStatus && isLastSentMessage) {
//           return <div className="letter-box-light">R</div>
//         } else if (hasDeliveredStatus) {
//           return <div className="letter-box-secondary">D</div>
//         } else if (hasSentStatus) {
//           return <div className="letter-box-light">S</div>
//         }
//       }
//       return null
//     },
//     [selectedChat, user?.id],
//   )
//   return (
//     <div className="d-flex gap-2">
//         {renderMessageStatus(message, isLastMessage)}
//     </div>
//   )
// }

// export default MessageStatus
import { FC, useCallback } from 'react'
import { useAppSelector } from '../../../../../store/hooks'
import { Message, Status } from '../../../../../types/common'

interface MessageStatusProps {
  message: Message
  isLastMessage: boolean
}

const MessageStatus: FC<MessageStatusProps> = ({ message, isLastMessage }) => {
  const { user } = useAppSelector((store) => store.auth)
  const { selectedChat } = useAppSelector((store) => store.chat)

  const renderMessageStatus = useCallback(
    (message: Message, isLastSentMessage: boolean) => {
      if (message.sender_id !== user?.id) return null

      // Only show status for the last sent message (WhatsApp/Telegram behavior)
      if (!isLastSentMessage) return null

      const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []

      if (selectedChat?.type === 'channel') {
        const channelMembersCount = (selectedChat as any)?.members?.length || 0
        const expectedRecipients = Math.max(channelMembersCount - 1, 0)

        // Use the actual number of statuses we have, but ensure it's at least 1 for non-empty channels
        const actualRecipientsCount =
          expectedRecipients > 0 ? expectedRecipients : Math.max(recipientStatuses.length, 1)

        const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
        const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length
        const sentCount = recipientStatuses.filter((s) => s.status === 'sent').length

        // Show R if all recipients have seen the message
        if (seenCount > 0 && seenCount === actualRecipientsCount) {
          return <div className="letter-box-light">R</div>
        }
        // Show D if message has been delivered to at least one recipient
        else if (deliveredCount > 0) {
          return <div className="letter-box-secondary">D</div>
        }
        // Show S if message has been sent
        else if (sentCount > 0 || recipientStatuses.length > 0) {
          return <div className="letter-box-light">S</div>
        }
      } else {
        // DM Logic - Only show status for last message
        const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
        const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')
        const hasSentStatus = recipientStatuses.some((s) => s.status === 'sent')

        // Show R if message is seen
        if (hasSeenStatus) {
          return <div className="letter-box-light">R</div>
        }
        // Show D if delivered but not seen
        else if (hasDeliveredStatus) {
          return <div className="letter-box-secondary">D</div>
        }
        // Show S if sent but not delivered
        else if (hasSentStatus) {
          return <div className="letter-box-light">S</div>
        }
      }

      return null
    },
    [selectedChat, user?.id],
  )

  return (
    isLastMessage &&
    user.id == message.sender_id && <div className="d-flex gap-2">{renderMessageStatus(message, isLastMessage)}</div>
  )
}

export default MessageStatus
