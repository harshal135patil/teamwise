import { memo } from 'react'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { Channel } from '../../../../constants'

const UserItem = memo(
  ({
    chat,
    onSelect,
    // last_active,
    hideDot,
  }: {
    chat: ChatItem
    isActive?: boolean
    onSelect?: () => void
    onPin?: (e: any) => void
    last_active?: string
    hideDot?: boolean
  }) => {
    const { userStatus } = useAppSelector((state) => state.userStatus)
    const userStatusData = chat?.id ? userStatus[chat.id] : { status: 'offline', lastSeen: null }
    const status = userStatusData?.status
    const { user } = useAppSelector((store) => store.auth)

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
          </div>
        </div>
      </li>
    )
  },
)

export default UserItem
