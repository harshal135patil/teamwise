import { formatDistanceToNow } from 'date-fns'
import { FC } from 'react'
import { DM } from '../../../../../constants'
import { SolidButton } from '../../../../../shared/button/SolidButton'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks'
import { addNewChat, selectChat } from '../../../../../store/slices/chatSlice'
import { ExtendedChatItem } from '../../../../../types'
import { Message } from '../../../../../types/common'

interface UserChatPopoverProps {
  message: Message
  onMessageUser?: () => void
}

const UserChatPopover: FC<UserChatPopoverProps> = ({ message }) => {
  const { userStatus } = useAppSelector((store) => store.userStatus)
  const { allChats } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()

  const userStatusData = message?.sender_id ? userStatus[message?.sender_id] : { status: 'offline', lastSeen: null }

  const redirectToChat = () => {
    const sender = message.sender
    if (!message.channel_id) return
    const foundChat = allChats.find((chat) => chat.id == sender.id)
    if (foundChat) {
      dispatch(selectChat(foundChat))
    } else {
      const newChat: ExtendedChatItem = {
        type: DM,
        id: sender.id,
        name: sender.name,
        email: sender.email,
        avatar: sender.avatar,
        latest_message_at: null,
        pinned: false,
        last_message: null,
      }
      dispatch(addNewChat(newChat))
      dispatch(selectChat(newChat))
    }
  }

  const getStatusDisplay = () => {
    if (!userStatusData) return
    switch (userStatusData?.status) {
      case 'online':
        return 'Online'
      case 'away':
        return userStatusData.lastSeen
          ? `Away since ${formatDistanceToNow(new Date(userStatusData.lastSeen), { addSuffix: true })}`
          : 'Away'
      case 'offline':
        return userStatusData.lastSeen
          ? `Last seen ${formatDistanceToNow(new Date(userStatusData.lastSeen), { addSuffix: true })}`
          : 'Offline'
      default:
        return 'Offline'
    }
  }

  return (
    <div className="user-chat-popover-content">
      <div className="popover-user-info">
        <div className="popover-avatar-container">
          <ChatAvatar
            data={message?.sender}
            name={message?.sender}
            customClass="popover-avatar-lg"
            height={120}
            width={120}
          />
        </div>

        <div className="popover-user-details">
          <h4 className="user-name">{message?.sender?.name || message?.sender?.first_name || 'Unknown User'}</h4>
          <p className="user-status">
            <span className={`status-dot ${userStatusData?.status || 'offline'}`} />
            {getStatusDisplay()}
          </p>
          <p className="user-time">
            Local time:{' '}
            {new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      <div className="popover-actions">
        <SolidButton className="popover-btn message-btn" icon="message" onClick={redirectToChat} color="primary">
          Message
        </SolidButton>
      </div>
    </div>
  )
}

export default UserChatPopover
