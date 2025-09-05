// components/messages/MessageWrapper.tsx
import { format } from 'date-fns'
import React from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import { Hint } from '../../../../../shared/tooltip'
import { useAppSelector } from '../../../../../store/hooks'
import { BaseMessageProps } from '../../../../../types/common'
import EditMessageInput from '../EditMessageInput'
import ReplyMessagePreview from '../ReplyMessagePreview'
import MessageActions from '../message-actions'
import MessageReactions from '../message-reactions'
import MessageStatus from '../message-status'
import SenderName from '../message-user-info/SenderName'
import UserChatAvatar from '../message-user-info/UserChatAvatar'

interface MessageWrapperProps extends BaseMessageProps {
  children: React.ReactNode
  customIcon?: string
  customSenderName?: string
  hideAvatar?: boolean
  hideSenderName?: boolean
  hideActions?: boolean
  hideStatus?: boolean
}

const MessageWrapper: React.FC<MessageWrapperProps> = ({
  children,
  message,
  isEditing,
  groupWithPrevious,
  isLastMessage,
  parentMessage,
  onReply,
  getUserNameForPin,
  handleEditMessage,
  handleCancelEdit,
  redirectToParentMes,
  findMessageById,
  customIcon,
  customSenderName,
  hideAvatar = false,
  hideSenderName = false,
  hideActions = false,
  hideStatus = false,
}) => {
  const { user } = useAppSelector((store) => store.auth)
  const pinData = message?.pins?.[0]
  const pinnedById = pinData?.pinned_by
  const pinnedByLabel = pinnedById != null ? getUserNameForPin(pinnedById, pinData) : 'Unknown User'
  const isForwarded =
    message.metadata &&
    (typeof message.metadata === 'string' ? JSON.parse(message.metadata).forwarded : message.metadata.forwarded)

  return (
    <>
      {message.isPinned && (
        <div className="chat-content-pinned">
          <SvgIcon iconId="pin" className="common-svg-hw-btn" />
          <span>Pinned by {pinnedByLabel}</span>
        </div>
      )}

      <div
        className={`${groupWithPrevious ? 'flex-items-start' : 'common-flex-start'} ${
          message.isPinned ? 'message-pinned' : ''
        } ${message.isFavorite ? 'message-favorite' : ''} ${!groupWithPrevious ? 'message-align' : ''} msg-hover chat-item ${
          groupWithPrevious ? 'chat-content-list' : ''
        }`}
      >
        {!groupWithPrevious && !hideAvatar && <UserChatAvatar message={message} customIcon={customIcon} />}

        {groupWithPrevious && (
          <Hint label={format(new Date(message.created_at), "d MMMM 'at' hh.mm.ss a")}>
            <span className="chat-time">{format(new Date(message.created_at), 'HH:mm')}</span>
          </Hint>
        )}

        <div className="chat-content">
          {!groupWithPrevious && !hideSenderName && (
            <SenderName message={message} isLastMessage={isLastMessage} customSenderName={customSenderName} />
          )}

          {isForwarded && (
            <div className="forwarded-indicator">
              <SvgIcon iconId="forwarded-icon" className="common-svg-hw-btn" />
              <span>Forwarded</span>
            </div>
          )}
          <div className={`chat-messages ${!parentMessage ? 'flex-between' : 'replied-message'}`}>
            {isEditing ? (
              <EditMessageInput message={message} onCancel={handleCancelEdit} onSave={handleCancelEdit} />
            ) : (
              <>
                {children}
                {message.isEdited && <span className="edited-indicator">(edited)</span>}
              </>
            )}

            {parentMessage && !isEditing && (
              <ReplyMessagePreview
                parentMessage={parentMessage}
                onClick={() => redirectToParentMes(parentMessage)}
                isLastMessage={isLastMessage}
                message={message}
              />
            )}

            {!hideStatus && !parentMessage && (
              <div className="common-flex gap-2">
                {message.isFavorite && (
                  <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="star" />
                )}
                {user?.id == message.sender_id && <MessageStatus message={message} isLastMessage={isLastMessage} />}
              </div>
            )}
          </div>

          {message.reactions?.length > 0 && <MessageReactions message={message} findMessageById={findMessageById} />}
        </div>

        {!isEditing && !hideActions && (
          <MessageActions onReply={onReply} onEdit={handleEditMessage} message={message} />
        )}
      </div>
    </>
  )
}

export default MessageWrapper
