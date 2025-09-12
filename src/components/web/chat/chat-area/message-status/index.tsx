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
  const { selectedChat } = useAppSelector((store) => store.chat)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )

  const renderMessageStatus = useCallback(
    (message: Message, isLastSentMessage: boolean) => {
      if (message.sender_id !== user?.id) return null
      if (!isLastSentMessage) return null

      const recipientStatuses = message.statuses?.filter((s: Status) => s.user_id !== user.id) || []

      if (selectedChat?.type === 'channel') {
        const channelMembersCount = channelData?.channel?.members?.length || 0
        const expectedRecipients = Math.max(channelMembersCount - 1, 0)

        if (expectedRecipients === 0) {
          return <div className="letter-box-light">✓</div>
        }

        const seenCount = recipientStatuses.filter((s) => s.status === 'seen').length
        const deliveredCount = recipientStatuses.filter((s) => s.status === 'delivered').length

        if (seenCount >= expectedRecipients) {
          return <div className="letter-box-light">R</div>
        } else if (deliveredCount > 0 || seenCount > 0) {
          return <div className="letter-box-secondary">D</div>
        } else {
          return <div className="letter-box-light">✓</div>
        }
      } else {
        const hasSeenStatus = recipientStatuses.some((s) => s.status === 'seen')
        const hasDeliveredStatus = recipientStatuses.some((s) => s.status === 'delivered')

        if (hasSeenStatus) {
          return <div className="letter-box-light">R</div>
        } else if (hasDeliveredStatus) {
          return <div className="letter-box-secondary">D</div>
        } else {
          return <div className="letter-box-light">✓</div>
        }
      }
    },
    [selectedChat, user?.id, channelData],
  )

  return (
    isLastMessage &&
    user.id == message.sender_id && <div className="d-flex gap-2">{renderMessageStatus(message, isLastMessage)}</div>
  )
}

export default MessageStatus
