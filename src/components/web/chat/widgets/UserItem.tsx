import { memo } from 'react'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { Channel } from '../../../../constants'

const UserItem = memo(
  ({
    chat,
    onSelect,
    last_active,
    hideDot,
  }: {
    chat: ChatItem
    isActive?: boolean
    onSelect?: () => void
    onPin?: (e: any) => void
    last_active?: string
    hideDot?: boolean
  }) => {
    const { userStatus } = useAppSelector((state) => state.chat)
    const status = userStatus[chat.id] || 'offline'
    const { user } = useAppSelector((store) => store.auth)

    const getActivityStatus = (lastActive: string): string => {
      if (!lastActive) return ''
      const lastActiveDate = new Date(lastActive)
      const now = new Date()
      const diffHours = Math.floor((now.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60))
      if (diffHours < 1) return 'Active now'
      return `Active ${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    }

    const isMe = user.id == chat.id
    return (
      <li className="chat-item" onClick={onSelect}>
        <div className="custom-avatar-img avatar-container">
          <div className="custom-avatar-img-container">
            <ChatAvatar
              data={chat?.type == Channel ? { avatar: '#' } : chat}
              name={chat?.type == Channel ? { name: '#' } : chat}
              customClass="avtar-sm"
            />
            {chat.type !== Channel && user?.id != chat.id && !hideDot && (
              <span className={`status-dot ${status || 'offline'}`} />
            )}
          </div>
          <div className="chat-text">
            <div className="chat-name">{`${chat.name} ${isMe ? '(ME)' : ''}`}</div>
            {last_active && <div className="status">{getActivityStatus(last_active)}</div>}
          </div>
        </div>
      </li>
    )
  },
)

export default UserItem
