import { memo } from 'react'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { Channel } from '../../../../constants'

const UserItem = memo(
  ({
    chat,
    onSelect,
  }: {
    chat: ChatItem
    isActive?: boolean
    onSelect?: () => void
    onPin?: (e: any) => void
  }) => {
    const { userStatus } = useAppSelector((state) => state.chat)
    const status = userStatus[chat.id] || 'offline'

    return (
      <li className="chat-item" onClick={onSelect}>
        <div className="custom-avatar-img avatar-container">
          <div className="custom-avatar-img-container">
            <ChatAvatar
              data={chat?.type == Channel ? { avatar: '#' } : chat}
              name={chat?.type == Channel ? { name: '#' } : chat}
              customClass="avtar-sm"
            />
            {chat.type !== Channel && <span className={`status-dot ${status || 'offline'}`} />}
          </div>
          <div className="chat-text"> 
            <div className="chat-name">{chat.name}</div>
            {/* <div className="status">Available</div> */}
          </div>
        </div>
      </li>
    )
  },
)

export default UserItem
