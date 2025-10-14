import { FC, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { MessageType } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { ConfirmModal } from '../../../../../shared/modal'
import { useAppSelector } from '../../../../../store/hooks'
import { MessageActionsProps } from '../../../../../types'
import EmojiWrapper from '../../message-input/text-editor/EmojiWrapper'
import MessageReadByModal from '../../modals/MessageReadBy'
import UserSelectionModal from '../../modals/UserSelectionModal'
import { useMessageActions } from './useMessageActions'

const MessageActions: FC<MessageActionsProps> = ({ message, onReply, onEdit, onMessageHoverChange }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)
  const { t } = useTranslation()
  const { user } = useAppSelector((store) => store.auth)
  const isMyMessage = useMemo(() => message.sender_id == user.id, [message.sender_id, user.id])
  const {
    permissions,
    copyStatus,
    isPending,
    confirmDeleteOpen,
    forwardModalOpen,
    infoModalOpen,
    setConfirmDeleteOpen,
    setForwardModalOpen,
    setInfoModalOpen,
    setSelectedMessage,
    handleCopy,
    handleReaction,
    handlePinToggle,
    handleFavoriteToggle,
    handleDelete,
    handleForward,
  } = useMessageActions(message)

  return (
    <>
      <ul className="chat-messages-icon">
        <li>
          <SvgIcon className="common-svg-hw-btn" iconId="reply" onClick={() => onReply(message)} />
        </li>

        {permissions.canReact && (
          <li>
            <EmojiWrapper
              position={message.sender_id === user.id ? 'left' : 'right'}
              id={`emoji-reaction-${message.id}`}
              onEmojiSelect={handleReaction}
              onPickerStateChange={onMessageHoverChange}
            >
              <SvgIcon className="common-svg-hw-btn" iconId="emoji-round-plus" />
            </EmojiWrapper>
          </li>
        )}

        {(message.message_type !== MessageType.Call || isMyMessage) && (
          <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="up">
            <DropdownToggle tag="li" className="list-unstyled" caret={false}>
              <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
            </DropdownToggle>

            <DropdownMenu container="body">
              {permissions.canEdit && (
                <DropdownItem onClick={() => onEdit(message)}>
                  <SvgIcon className="common-svg-hw-btn" iconId="edit" /> {t('edit')}
                </DropdownItem>
              )}

              {permissions.canForward && (
                <DropdownItem onClick={handlePinToggle}>
                  <SvgIcon className="common-svg-hw-btn" iconId="dropdown-pin" />
                  {message.isPinned ? t('unpin') : t('pin')}
                </DropdownItem>
              )}

              {permissions.canForward && (
                <DropdownItem onClick={handleFavoriteToggle}>
                  <SvgIcon className="common-svg-hw-btn" iconId="dropdown-star" />
                  {message.isFavorite ? t('unfavorite') : t('favorite')}
                </DropdownItem>
              )}

              {permissions.canCopy && (
                <DropdownItem onClick={handleCopy}>
                  <SvgIcon
                    className={`common-svg-hw-btn ${copyStatus === 'copied' ? 'copied-success' : ''}`}
                    iconId={copyStatus === 'copied' ? 'copied-icon' : 'copy-icon'}
                  />
                  {t('copy')}
                </DropdownItem>
              )}

              {permissions.canDelete && (
                <DropdownItem onClick={() => setConfirmDeleteOpen(true)}>
                  <SvgIcon className="common-svg-hw-btn delete" iconId="trash-icon" /> {t('delete')}
                </DropdownItem>
              )}

              {permissions.canForward && (
                <DropdownItem
                  onClick={() => {
                    setSelectedMessage(message)
                    setForwardModalOpen(true)
                  }}
                >
                  <SvgIcon className="common-svg-hw-btn" iconId="forward-icon" /> {t('forward')}
                </DropdownItem>
              )}

              {permissions.canSeeReadBy && (
                <DropdownItem onClick={() => setInfoModalOpen(true)}>
                  <SvgIcon className="common-svg-hw-btn read-by" iconId="read-by-close" /> {t('read_by')}
                </DropdownItem>
              )}
            </DropdownMenu>
          </Dropdown>
        )}
      </ul>

      {/* Modals */}
      <ConfirmModal
        isLoading={isPending}
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title={t('delete_message')}
        subtitle={t('action_cannot_be_undone')}
        confirmText={t('delete')}
        cancelText={t('cancel')}
        variant="danger"
      />
      <UserSelectionModal
        isOpen={forwardModalOpen}
        onClose={() => setForwardModalOpen(false)}
        title={t('forward_to')}
        submitButtonText={t('forward')}
        onSubmit={handleForward}
        isMulti
        excludeUsers={[user.id]}
      />
      <MessageReadByModal isOpen={infoModalOpen} onClose={() => setInfoModalOpen(false)} message={message} />
    </>
  )
}

export default MessageActions
