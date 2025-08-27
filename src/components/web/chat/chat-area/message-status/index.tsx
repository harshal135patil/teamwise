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

      const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []

      if (selectedChat?.type === 'channel') {
        const channelMembersCount = (selectedChat as any)?.members?.length || 0
        const expectedRecipients = Math.max(channelMembersCount - 1, 0)
        const actualRecipientsCount =
          expectedRecipients > 0
            ? expectedRecipients
            : new Set(message.statuses?.filter((s) => s.user_id !== user.id).map((s) => s.user_id)).size

        const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
        const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length
        const sentCount = recipientStatuses.filter((s) => s.status === 'sent').length

        // Show R only if ALL recipients have seen the message AND it's the last sent message
        if (seenCount > 0 && seenCount === actualRecipientsCount && isLastSentMessage) {
          return <div className="letter-box-light">R</div>
        }
        // Show D if message has been delivered to at least one recipient OR has sent status
        else if (deliveredCount > 0 || sentCount > 0) {
          return <div className="letter-box-secondary">D</div>
        }
      } else {
        const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
        const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')
        const hasSentStatus = recipientStatuses.some((s) => s.status === 'sent')

        // Show R only if message is seen AND it's the last sent message
        if (hasSeenStatus && isLastSentMessage) {
          return <div className="letter-box-light">R</div>
        } else if (hasDeliveredStatus) {
          return <div className="letter-box-secondary">D</div>
        } else if (hasSentStatus) {
          return <div className="letter-box-light">S</div>
        }
      }
      return null
    },
    [selectedChat, user?.id],
  )
  return <div className="d-flex gap-2">{renderMessageStatus(message, isLastMessage)}</div>
}

export default MessageStatus
