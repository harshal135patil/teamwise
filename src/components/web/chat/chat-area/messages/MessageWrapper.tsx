import { FC, memo, ReactNode, useCallback, useMemo, useState } from 'react'
import { Channel, ChannelRole, DM, MessageType } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { useAppSelector } from '../../../../../store/hooks'
import { BaseMessageProps } from '../../../../../types/common'
import { getMetadata } from '../../../utils/custom-functions'
import EditMessageInput from '../EditMessageInput'
import ReplyMessagePreview from '../ReplyMessagePreview'
import MessageActions from '../message-actions'
import MessageReactions from '../message-reactions'
import { SenderName, UserChatAvatar } from '../message-sender-info'
import MessageStatus from '../message-status'

interface MessageWrapperProps extends BaseMessageProps {
  children: ReactNode
  customIcon?: string
  customSenderName?: string
  hideAvatar?: boolean
  hideSenderName?: boolean
  hideActions?: boolean
  hideStatus?: boolean
}

const MessageWrapper: FC<MessageWrapperProps> = memo(
  ({
    children,
    message,
    isEditing,
    groupWithPrevious,
    isLastMessage,
    parentMessage,
    onReply,
    // getUserNameForPin,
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
    // const pinData = useMemo(() => message?.pins?.[0], [message?.pins])
    // const pinnedById = useMemo(() => pinData?.pinned_by, [pinData])
    // const pinnedByLabel = useMemo(
    //   () => (pinnedById != null ? getUserNameForPin(pinnedById, pinData) : 'Unknown User'),
    //   [pinnedById, getUserNameForPin, pinData],
    // )
    const [, setIsHovered] = useState(false)

    const messageMetaData = useMemo(() => getMetadata(message), [message])
    const isForwarded = useMemo(() => (messageMetaData && messageMetaData?.forwarded) || false, [messageMetaData])

    const isMyMessage = useMemo(() => message.sender_id == user.id, [message.sender_id, user.id])

    const canEdit = useCallback(() => {
      if (!isMyMessage) return false
      if (
        [
          MessageType.File,
          MessageType.Image,
          MessageType.System,
          MessageType.Video,
          MessageType.Call,
          MessageType.Audio,
          MessageType.Reminder,
        ].includes(message.message_type)
      )
        return false
      return true
    }, [isMyMessage, message.message_type])

    const canDelete = useCallback(() => {
      if ([MessageType.System, MessageType.Reminder].includes(message.message_type)) {
        return false
      }
      if (isMyMessage) {
        return true
      }
      if (selectedChat.type === Channel && currentUserRole === ChannelRole.Admin) {
        return true
      }

      return false
    }, [message.message_type, isMyMessage, selectedChat.type, currentUserRole])

    const canCopy = useCallback(() => {
      if (
        [
          MessageType.File,
          MessageType.Image,
          MessageType.Audio,
          MessageType.Video,
          MessageType.Sticker,
          MessageType.Call,
        ].includes(message.message_type)
      )
        return false
      return true
    }, [message.message_type])

    const canForward = useCallback(() => {
      if ([MessageType.Call].includes(message.message_type)) return false
      return true
    }, [message.message_type])

    const actionPermission = useMemo(
      () => ({
        editMsg: canEdit(),
        deleteMsg: canDelete(),
        copyMsg: canCopy(),
        forwardMsg: canForward(),
      }),
      [canEdit, canDelete, canCopy],
    )

    return (
      <>
        <div
          className={`${groupWithPrevious ? 'flex-items-start' : 'common-flex-start'} ${message?.isPinned ? 'message-pinned' : ''
            } ${message?.isFavorite ? 'message-favorite' : ''} ${!groupWithPrevious ? 'message-align' : ''} msg-hover chat-item ${groupWithPrevious ? 'chat-content-list' : ''
            } ${isEditing ? 'message-editor' : ''}`}
          onMouseEnter={() => setIsHovered(true)} // Set hover state
          onMouseLeave={() => setIsHovered(false)}
        >
          {!groupWithPrevious && !hideAvatar && <UserChatAvatar message={message} customIcon={customIcon} />}

          {/* {groupWithPrevious && (
            // <Hint label={format(new Date(message?.created_at), "d MMMM 'at' hh.mm.ss a")}>
            <span className="chat-time">{format(new Date(message?.created_at), 'HH:mm')}</span>
            // </Hint>
          )} */}

          <div className="chat-content">
            {!groupWithPrevious && !hideSenderName && selectedChat?.type !== DM && message?.sender_id !== user?.id && (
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
                <div
                  className="chat-messages-width"
                  // style={{
                  //   display: 'inline-flex',
                  //   justifyContent: 'end',
                  //   position: 'relative',
                  //   maxWidth: '50%',
                  // }}
                >
                  {children}
                  {/* {!isEditing && !hideActions && isHovered && ( */}
                  {!isEditing && !hideActions && (
                    <MessageActions
                      actionPermission={actionPermission}
                      onReply={onReply}
                      onEdit={handleEditMessage}
                      message={message}
                      onMessageHoverChange={setIsHovered}
                    />
                  )}
                  {/* {children} */}
                  {/* {!isEditing && !hideActions && isHovered && ( */}
                </div>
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
                  {/* {message.isPinned && (
                    <div className="chat-content-pinned">
                      <SvgIcon iconId="pin" className="common-svg-hw-btn" />
                    </div>
                  )} */}
                  {/* <span className="visible-chat-time">{format(new Date(message.created_at), 'HH:mm')}</span> */}
                  {/* {message?.isFavorite && (
                    <SvgIcon className={`common-svg-hw-btn ${message?.isFavorite ? 'star-svg' : ''}`} iconId="star" />
                  )} */}
                  {user?.id == message?.sender_id && user?.id !== selectedChat?.id && (
                    <MessageStatus message={message} isLastMessage={isLastMessage} />
                  )}
                </div>
              )}
            </div>

            {message?.reactions?.length > 0 && <MessageReactions message={message} findMessageById={findMessageById} />}
          </div>

          {/* {!isEditing && !hideActions && isHovered && (
            <MessageActions
              actionPermission={actionPermission}
              onReply={onReply}
              onEdit={handleEditMessage}
              message={message}
              onMessageHoverChange={setIsHovered}
            />
          )} */}
        </div>
      </>
    )
  },
)

export default MessageWrapper
