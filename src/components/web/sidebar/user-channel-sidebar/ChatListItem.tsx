import { memo, useMemo } from 'react'
import { ChatType } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { useAppSelector } from '../../../../store/hooks'
import { ChatItem } from '../../../../types'
import { getLastMessagePreview } from '../../utils/custom-functions'
import { queries } from '../../../../api'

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
    const { hasUnreadMentions, currentCallStatus, callParticipants } = useAppSelector((state) => state.chat)
    const userStatusData = chat?.id ? userStatus[chat.id] : { status: 'offline', lastSeen: null }
    const status = userStatusData?.status
    const isMe = user?.id == chat?.id && chat?.type != ChatType.Channel
    const chatKey = `${chat.type}_${chat.id}`
    const hasUnreadMention = hasUnreadMentions[chatKey] || false
    const shouldShowMentionBadge = (chat.unread_count ?? 0) > 0 && hasUnreadMention
    const { data } = queries.useGetChannelById(
      { id: chat?.id },
      { enabled: chat?.type === ChatType.Channel && !!chat?.id },
    )
    const adminWithColor = data?.channel.members.find((item) => item.role === 'admin' && item.User?.profile_color)

    const adminProfileColor = adminWithColor?.User?.profile_color || null
    const callHighLightChannel = useMemo(() => {
      if (!currentCallStatus || currentCallStatus === 'idle') {
        return false
      }
      if (callParticipants.chatType === ChatType.Channel) {
        return chat.type === ChatType.Channel && callParticipants.channelId === chat.id
      }
      if (callParticipants.chatType === ChatType.DM) {
        return chat.type === ChatType.DM && callParticipants.participants.includes(chat?.id)
      }
      return false
    }, [currentCallStatus, callParticipants, chat.type, chat.id])

    return (
      <li
        className={`chat-item ${isActive ? 'active' : ''} ${callHighLightChannel && chat.id !== user.id ? 'call-highlight-class' : ''}`}
        onClick={onSelect}
      >
        <div className="avatar-container">
          {currentCallStatus !== '' && callHighLightChannel && chat.id !== user.id ? (
            <div className="chat-icon chat-calling-icon">
              <SvgIcon iconId="call" />
            </div>
          ) : (
            <>
              <ChatAvatar data={chat} name={chat} adminProfileColor={adminProfileColor} customClass="avtar-sm" />
              {chat.type !== ChatType.Channel && !isMe && <span className={`status-dot ${status || 'offline'}`} />}
            </>
          )}
        </div>
        <div className="chat-text">
          <div className="chat-name">{`${chat.name} ${isMe ? '(ME)' : ''}`}</div>
          <div className="chat-message">{getLastMessagePreview(chat?.last_message)}</div>
        </div>
        {chat.is_muted && <SvgIcon className="common-svg-hw unmute" iconId="unmute" />}
        <div className="chat-meta">
          {(chat.unread_count ?? 0) > 0 && user.id !== chat.id && (
            <div className={`${hasUnreadMention ? 'counter-mention' : ''}`}>
              <div className={`unread-badge ${shouldShowMentionBadge ? 'mention-badge' : ''}`}>
                <div className="unread-badge-text" aria-label={`${chat.unread_count ?? 0} unread messages`}>
                  {(chat.unread_count ?? 0) > 9 ? '9+' : chat.unread_count}
                </div>
              </div>
              <div className="mention-side">{hasUnreadMention ? '@' : ''}</div>
            </div>
          )}
          <div className={`pin-icon ${chat.pinned ? 'pinned' : ''}`} onClick={onPin}>
            <SvgIcon iconId={chat.pinned ? 'pinned' : 'pin'} />
          </div>
        </div>
      </li>
    )
  },
)

export default ChatListItem
