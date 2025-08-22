// import { memo } from 'react'
// import { SvgIcon } from '../../../../shared/icons'
// import ChatAvatar from '../../../../shared/image/ChatAvatar'
// import { Hint } from '../../../../shared/tooltip'
// import { useAppSelector } from '../../../../store/hooks'
// import { ChatItem } from '../../../../types'
// import { Channel } from '../../../../constants'

// const ChatListItem = memo(
//   ({
//     chat,
//     isActive,
//     onSelect,
//     onPin,
//   }: {
//     chat: ChatItem
//     isActive: boolean
//     onSelect: () => void
//     onPin: (e: any) => void
//   }) => {
//     const { userStatus } = useAppSelector((state) => state.chat)
//     const status = userStatus[chat.id] || 'offline'

//     // const messageContent = chat.last_message?.content
//     //   ? JSON.parse(chat.last_message.content).ops[0].insert
//     //   : 'No messages yet'

//     const messageContent = ''
//     return (
//       <li className={`chat-item ${isActive ? 'active' : ''}`} onClick={onSelect}>
//         <div className="avatar-container">
//           <ChatAvatar
//             data={chat?.type == Channel ? { avatar: '#' } : chat}
//             name={chat?.type == Channel ? { name: '#' } : chat}
//             customClass="avtar-sm"
//           />
//           {chat.type !== Channel && <span className={`status-dot ${status || 'offline'}`} />}
//         </div>
//         <div className="chat-text">
//           <div className="chat-name">{chat.name}</div>
//           <div className="chat-message">{messageContent}</div>
//         </div>
//         <div className="pin-icon" onClick={onPin}>
//           <Hint label={chat.pinned ? 'Unpin chat' : 'Pin chat'} placement="right">
//             <SvgIcon iconId="pin" className={chat.pinned ? 'pinned' : ''} />
//           </Hint>
//         </div>
//       </li>
//     )
//   },
// )

// export default ChatListItem

import { memo } from 'react'
import { Channel } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { Hint } from '../../../../shared/tooltip'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { useTypingIndicator } from '../../chat/hooks'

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
    const { userStatus } = useAppSelector((state) => state.chat)
    const status = userStatus[chat.id] || 'offline'
    const { typingUsers, getTypingText } = useTypingIndicator()
    console.log("🚀 ~ typingUsers:", typingUsers)
    const getMessagePreview = () => {
      if (!chat.last_message) return 'No messages yet'

      try {
        // Handle different message types (text, file, etc.)
        // if (chat.last_message.message_type === 'file') {
        //   return `📄 ${chat.last_message.file_type || 'File'}`
        // }

        // Try to parse rich text content
        const content = JSON.parse(chat.last_message.content)
        if (content?.ops?.[0]?.insert) {
          return content.ops[0].insert.trim() || 'Media message'
        }
        return chat.last_message.content.substring(0, 30) + (chat.last_message.content.length > 30 ? '...' : '')
      } catch {
        return chat.last_message.content.substring(0, 30) + (chat.last_message.content.length > 30 ? '...' : '')
      }
    }

    const isMe = user.id == chat.id && chat.type!='channel'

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
          <div className="chat-name">
            {`${chat.name} ${isMe ? '(ME)' : ''}`}
            {/* {chat.last_message && (
              <span className="chat-time">
                {format(new Date(chat.last_message.created_at), 'h:mm a')}
              </span>
            )} */}
          </div>
          <div className="chat-message">{ typingUsers?.length ? getTypingText() : getMessagePreview()}</div>
        </div>
        <div className="chat-meta">
          {/* Unread message badge */}
          {/* {chat.unreadCount > 0 && (
            <div className="unread-badge">
              <span className="unread-badge-text" aria-label={`${chat.unreadCount} unread messages`}>
                {chat.unreadCount > 9 ? '9+' : chat.unreadCount}
              </span>
            </div>
          )} */}
          {(chat.unreadCount ?? 0) > 0 && (
            <div className="unread-badge">
              <span
                className="unread-badge-text"
                aria-label={`${chat.unreadCount ?? 0} unread messages`}
              >
                {(chat.unreadCount ?? 0) > 9 ? '9+' : chat.unreadCount}
              </span>
            </div>
          )}
          <div className="pin-icon" onClick={onPin}>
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
