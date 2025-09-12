import { memo } from 'react'
import { Channel } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { Hint } from '../../../../shared/tooltip'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { getMessagePreview } from '../../utils/custom-functions'

const ChatListItem = memo(
  ({
    chat,
    isActive,
    onSelect,
    onPin,
  }: {
    chat: ChatItem
    isActive: boolean
    onSelect: () => void
    onPin: (e: any) => void
  }) => {
    const { user } = useAppSelector((store) => store.auth)
    const { userStatus } = useAppSelector((state) => state.userStatus)
    const { hasUnreadMentions } = useAppSelector((state) => state.chat)
    const userStatusData = chat?.id ? userStatus[chat.id] : { status: 'offline', lastSeen: null }
    const status = userStatusData?.status
    const isMe = user?.id == chat?.id && chat?.type != Channel

    const chatKey = `${chat.type}_${chat.id}`
    const hasUnreadMention = hasUnreadMentions[chatKey] || false
    const shouldShowMentionBadge = (chat.unread_count ?? 0) > 0 && hasUnreadMention

    return (
      <li className={`chat-item ${isActive ? 'active' : ''}`} onClick={onSelect}>
        <div className="avatar-container">
          <ChatAvatar
            data={chat?.type == Channel ? { avatar: '#' } : chat}
            name={chat?.type == Channel ? { name: '#' } : chat}
            customClass="avtar-sm"
          />
          {chat.type !== Channel && !isMe && <span className={`status-dot ${status || 'offline'}`} />}
        </div>
        <div className="chat-text">
          <div className="chat-name">{`${chat.name} ${isMe ? '(ME)' : ''}`}</div>
          <div className="chat-message">{getMessagePreview(chat?.last_message)}</div>
        </div>
        <div className="chat-meta">
          {(chat.unread_count ?? 0) > 0 && (
            <div className={`unread-badge ${shouldShowMentionBadge ? 'mention-badge' : ''}`}>
              <span className="unread-badge-text" aria-label={`${chat.unread_count ?? 0} unread messages`}>
                {(chat.unread_count ?? 0) > 9 ? '9+' : chat.unread_count}
              </span>
            </div>
          )}
          <div className={`pin-icon ${chat.pinned ? 'pinned' : ''}`} onClick={onPin}>
            <Hint label={chat.pinned ? 'Unpin chat' : 'Pin chat'} placement="right">
              <SvgIcon iconId={chat.pinned ? 'pinned' : 'pin'} />
            </Hint>
          </div>
        </div>
      </li>
    )
  },
)

export default ChatListItem
