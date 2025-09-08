// components/messages/MessageWrapper.tsx
import { format } from 'date-fns'
import React from 'react'
import { Channel, MessageType, RoleType } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { Hint } from '../../../../../shared/tooltip'
import { useAppSelector } from '../../../../../store/hooks'
import { BaseMessageProps } from '../../../../../types/common'
import { getMetadata } from '../../../utils/custom-functions'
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
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentUserRole } = useAppSelector((store) => store.channel)
  console.log('🚀 ~ MessageWrapper ~ currentUserRole:', currentUserRole)
  const pinData = message?.pins?.[0]
  const pinnedById = pinData?.pinned_by
  const pinnedByLabel = pinnedById != null ? getUserNameForPin(pinnedById, pinData) : 'Unknown User'
  const messageMetaData = getMetadata(message)
  const isForwarded = (messageMetaData && messageMetaData?.forwarded) || false
  const isEdited =
    message?.isEdited ||
    (message?.created_at &&
      message?.updated_at &&
      new Date(message.updated_at).getTime() - new Date(message.created_at).getTime() > 1000)

  const isMyMessage = message.sender_id == user.id

  const canEdit = () => {
    if (!isMyMessage) return false
    if (
      [
        MessageType.File,
        MessageType.Image,
        MessageType.System,
        MessageType.Video,
        MessageType.Call,
        MessageType.Reminder,
      ].includes(message.message_type)
    )
      return false
    return true
  }

  const canDelete = () => {
    if ([MessageType.System, MessageType.Reminder].includes(message.message_type)) {
      return false
    }
    if (isMyMessage) {
      return true
    }
    if (selectedChat.type === Channel && currentUserRole === RoleType.Admin) {
      return true
    }

    return false
  }

  const canCopy = () => {
    if (
      [MessageType.File, MessageType.Image, MessageType.Audio, MessageType.Video, MessageType.Sticker].includes(
        message.message_type,
      )
    )
      return false
    return true
  }

  const actionPermission = {
    editMsg: canEdit(),
    deleteMsg: canDelete(),
    copyMsg: canCopy(),
  }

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
          message?.isPinned ? 'message-pinned' : ''
        } ${message?.isFavorite ? 'message-favorite' : ''} ${!groupWithPrevious ? 'message-align' : ''} msg-hover chat-item ${
          groupWithPrevious ? 'chat-content-list' : ''
        }`}
      >
        {!groupWithPrevious && !hideAvatar && <UserChatAvatar message={message} customIcon={customIcon} />}

        {groupWithPrevious && (
          <Hint label={format(new Date(message?.created_at), "d MMMM 'at' hh.mm.ss a")}>
            <span className="chat-time">{format(new Date(message?.created_at), 'HH:mm')}</span>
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
                {isEdited && <span className="edited-indicator">(edited)</span>}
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
                {message?.isFavorite && (
                  <SvgIcon className={`common-svg-hw-btn ${message?.isFavorite ? 'star-svg' : ''}`} iconId="star" />
                )}
                {user?.id == message?.sender_id && <MessageStatus message={message} isLastMessage={isLastMessage} />}
              </div>
            )}
          </div>

          {message?.reactions?.length > 0 && <MessageReactions message={message} findMessageById={findMessageById} />}
        </div>

        {!isEditing && !hideActions && (
          <MessageActions
            actionPermission={actionPermission}
            onReply={onReply}
            onEdit={handleEditMessage}
            message={message}
          />
        )}
      </div>
    </>
  )
}

export default MessageWrapper
