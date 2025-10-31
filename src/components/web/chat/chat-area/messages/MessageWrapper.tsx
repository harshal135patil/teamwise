import { FC, memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatType } from '../../../../../constants';
import { SvgIcon } from '../../../../../shared/icons';
import { useAppSelector } from '../../../../../store/hooks';
import { MessageWrapperProps } from '../../../../../types';
import { getMetadata } from '../../../utils/custom-functions';
import EditMessageInput from '../../message-input/edit-message';
import MessageActions from '../message-actions';
import { SenderName, UserChatAvatar } from '../message-sender-info';
import MessageStatus from '../message-status';
import RepliedMessage from './RepliedMessage';

const MessageWrapper: FC<MessageWrapperProps> = memo(
  ({
    children,
    message,
    isEditing,
    groupWithPrevious,
    isLastMessage,
    parentMessage,
    onReply,
    handleEditMessage,
    handleCancelEdit,
    redirectToParentMes,
    customIcon,
    customSenderName,
    hideAvatar = false,
    hideSenderName = false,
    hideActions = false,
    hideStatus = false,
  }) => {
    const { user } = useAppSelector((store) => store.auth);
    const { selectedChat } = useAppSelector((store) => store.chat);
    const [isHovered, setIsHovered] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const { t } = useTranslation();
    const messageMetaData = useMemo(() => getMetadata(message), [message]);
    const isForwarded = useMemo(() => (messageMetaData && messageMetaData?.forwarded) || false, [messageMetaData]);

    return (
      <div
        className={`${groupWithPrevious ? 'flex-items-start' : 'common-flex-start'} ${
          message?.isPinned ? 'message-pinned' : ''
        } ${message?.isFavorite ? 'message-favorite' : ''} ${!groupWithPrevious ? 'message-align' : ''} msg-hover chat-item ${
          groupWithPrevious ? 'chat-content-list' : ''
        } ${isEditing ? 'message-editor' : ''}`}
        onMouseEnter={() => {
          setIsHovered(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
        }}
      >
        {!groupWithPrevious && !hideAvatar && <UserChatAvatar message={message} customIcon={customIcon} />}

        <div className="chat-content">
          {!groupWithPrevious &&
            !hideSenderName &&
            selectedChat?.type !== ChatType.DM &&
            message?.sender_id !== user?.id && (
              <SenderName message={message} isLastMessage={isLastMessage} customSenderName={customSenderName} />
            )}

          {isForwarded && (
            <div className="forwarded-indicator">
              <SvgIcon iconId="forwarded-icon" className="common-svg-hw-btn" />
              <span>{t('forwarded')}</span>
            </div>
          )}
          <div className={`chat-messages ${!parentMessage ? 'flex-between' : 'replied-message'}`}>
            {parentMessage && !isEditing && (
              <RepliedMessage
                parentMessage={parentMessage}
                onClick={() => redirectToParentMes(parentMessage)}
                isLastMessage={isLastMessage}
                message={message}
              />
            )}
            {isEditing ? (
              <EditMessageInput message={message} onCancel={handleCancelEdit} onSave={handleCancelEdit} />
            ) : (
              <div className={`chat-messages-width ${(dropdownOpen || isHovered) ?'action-hovered':''}`}>
                {children}
                {!isEditing && !hideActions && (
                  <MessageActions
                    onReply={onReply}
                    onEdit={handleEditMessage}
                    message={message}
                    onMessageHoverChange={setIsHovered}
                    dropdownOpen={dropdownOpen}
                    setDropdownOpen={setDropdownOpen}
                  />
                )}
              </div>
            )}

            {!hideStatus && (
              <div className="common-flex gap-2 dilivery-box">
                {user?.id === message?.sender_id && user?.id !== selectedChat?.id && (
                  <MessageStatus message={message} isLastMessage={isLastMessage} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

export default MessageWrapper;