// import { useCallback, useMemo, useState } from 'react'
// import { useTranslation } from 'react-i18next'
// import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
// import { mutations } from '../../../../../api'
// import { ChannelRole, ChatType, MessageType } from '../../../../../constants'
// import { SvgIcon } from '../../../../../shared/icons'
// import { ConfirmModal } from '../../../../../shared/modal'
// import { useAppSelector } from '../../../../../store/hooks'
// import { MessageActionsProps, MessagePayload } from '../../../../../types'
// import { Message } from '../../../../../types/common'
// import { toaster } from '../../../../../utils/custom-functions'
// import { extractAsHTML, extractFormattedText } from '../../../utils/custom-functions'
// import MessageReadByModal from '../../modals/MessageReadBy'
// import UserSelectionModal from '../../modals/UserSelectionModal'
// import EmojiWrapper from '../../message-input/text-editor/EmojiWrapper'

// const MessageActions = ({ message, onReply, onEdit, onMessageHoverChange }: MessageActionsProps) => {
//   const { t } = useTranslation()
//   const [forwardModalOpen, setForwardModalOpen] = useState(false)
//   const [infoModalOpen, setInfoModalOpen] = useState(false)
//   const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
//   const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle')
//   const { user } = useAppSelector((store) => store.auth)
//   const { mutate: deleteMutate, isPending } = mutations.useDeleteMessage()
//   const { mutate: pinMessage } = mutations.usePinMessage()
//   const { mutate: unpinMessage } = mutations.useUnpinMessage()
//   const { mutate: favoriteMessage } = mutations.useFavoriteMessage()
//   const { mutate: unfavoriteMessage } = mutations.useUnfavoriteMessage()
//   const { mutate: addReaction } = mutations.useAddReaction()
//   const { mutate: removeReaction } = mutations.useRemoveReaction()
//   const { mutate } = mutations.useStartConversation()
//   const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
//   const isMe = user.id == message?.sender_id
//   const { selectedChat } = useAppSelector((store) => store.chat)
//   const { currentUserRole } = useAppSelector((store) => store.channel)
//   const [dropdownOpen, setDropdownOpen] = useState(false)
//   const toggleDropdown = () => setDropdownOpen((prev) => !prev)
//   const isMyMessage = useMemo(() => message.sender_id == user.id, [message.sender_id, user.id])

//   const canEdit = useCallback(() => {
//     if (!isMyMessage) return false
//     if (
//       [
//         MessageType.File,
//         MessageType.Image,
//         MessageType.System,
//         MessageType.Video,
//         MessageType.Call,
//         MessageType.Audio,
//         MessageType.Reminder,
//       ].includes(message.message_type)
//     )
//       return false
//     return true
//   }, [isMyMessage, message.message_type])

//   const canDelete = useCallback(() => {
//     if ([MessageType.System, MessageType.Reminder].includes(message.message_type)) {
//       return false
//     }
//     if (isMyMessage) {
//       return true
//     }
//     if (selectedChat.type === ChatType.Channel && currentUserRole === ChannelRole.Admin) {
//       return true
//     }

//     return false
//   }, [message.message_type, isMyMessage, selectedChat.type, currentUserRole])

//   const canCopy = useCallback(() => {
//     if (
//       [
//         MessageType.File,
//         MessageType.Image,
//         MessageType.Audio,
//         MessageType.Video,
//         MessageType.Sticker,
//         MessageType.Call,
//       ].includes(message.message_type)
//     )
//       return false
//     return true
//   }, [message.message_type])

//   const canSeeReadyBy = () => {
//     return selectedChat?.type === ChatType.Channel && isMe
//   }

//   const canForward = useCallback(() => {
//     if ([MessageType.Call].includes(message.message_type)) return false
//     return true
//   }, [message.message_type])

//   const canReact = useCallback(() => {
//     if ([MessageType.Call, MessageType.Reminder].includes(message.message_type)) return false
//     return true
//   }, [message.message_type])

//   const actionPermission = useMemo(
//     () => ({
//       editMsg: canEdit(),
//       deleteMsg: canDelete(),
//       copyMsg: canCopy(),
//       forwardMsg: canForward(),
//       reactMessage: canReact(),
//       readByInfo: canSeeReadyBy(),
//     }),
//     [canEdit, canDelete, canCopy, canSeeReadyBy, canForward, canReact],
//   )

//   const handleCopyMessage = async () => {
//     try {
//       const plainText = extractFormattedText(message.content)
//       const htmlContent = extractAsHTML(message.content)

//       // Use the modern Clipboard API with multiple formats
//       if (navigator.clipboard && window.ClipboardItem) {
//         await navigator.clipboard.write([
//           new ClipboardItem({
//             'text/plain': new Blob([plainText], { type: 'text/plain' }),
//             'text/html': new Blob([htmlContent], { type: 'text/html' }),
//           }),
//         ])
//       } else {
//         await navigator.clipboard.writeText(plainText)
//       }
//       setCopyStatus('copied')
//       setTimeout(() => setCopyStatus('idle'), 2000)
//     } catch (error) {
//       console.error('Failed to copy message:', error)
//       try {
//         const plainText = extractFormattedText(message.content)
//         await navigator.clipboard.writeText(plainText)
//         setCopyStatus('copied')
//         setTimeout(() => setCopyStatus('idle'), 2000)
//       } catch (fallbackError) {
//         console.error('Fallback copy also failed:', fallbackError)
//       }
//     }
//   }

//   const handleEmojiReaction = (emoji: { emoji: string }) => {
//     const emojiString = emoji.emoji
//     const reaction = message.reactions?.find((r) => r.emoji === emojiString)
//     const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false

//     if (userReacted) {
//       removeReaction({ message_id: Number(message.id), emoji: emojiString })
//     } else {
//       addReaction({ message_id: Number(message.id), emoji: { emoji: emojiString } })
//     }
//   }

//   const forwardMessage = async (selectedItems: { id: string; type: ChatType.DM | ChatType.Channel }[]) => {
//     if (!selectedMessage || !user?.id) return

//     try {
//       await Promise.all(
//         selectedItems.map(async (item) => {
//           let messageContent = selectedMessage.content
//           if (selectedMessage.metadata) {
//             try {
//               const metadataObj =
//                 typeof selectedMessage.metadata === 'string'
//                   ? JSON.parse(selectedMessage.metadata)
//                   : selectedMessage.metadata
//               if (metadataObj.original_filename) {
//                 let fileName = metadataObj.original_filename
//                 if (!messageContent && selectedMessage.file_url) {
//                   messageContent = fileName
//                 }
//               }
//             } catch (error) {
//               console.warn('Error parsing metadata:', error)
//             }
//           }

//           // Trim message content to prevent sending whitespace-only messages
//           const trimmedContent = messageContent ? messageContent.trim() : ''

//           const payload: MessagePayload = {
//             channel_id: item.type === ChatType.Channel ? Number(item.id) : null,
//             recipient_id: item.type === ChatType.DM ? Number(item.id) : null,
//             content: trimmedContent,
//             message_type: selectedMessage.message_type || 'text',
//             file_url: selectedMessage.file_url || null,
//             file_type: selectedMessage.file_type || null,
//             metadata: {
//               ...selectedMessage.metadata,
//               forwarded: true,
//               original_sender: selectedMessage.sender,
//               original_message_id: selectedMessage.id,
//             },
//             parent_id: null,
//             sender_id: user.id,
//             statuses: [],
//           }

//           mutate(payload, {
//             onError: (error) => {
//               console.error(`Failed to forward message to ${item.type}:`, item.id, error)
//             },
//           })
//         }),
//       )

//       setForwardModalOpen(false)
//       setSelectedMessage(null)
//     } catch (error) {
//       console.error('Error during forwarding:', error)
//     }
//   }

//   const confirmDelete = () => {
//     if (!message?.id) return
//     deleteMutate(
//       { id: message.id },
//       {
//         onSuccess: () => {
//           setConfirmDeleteOpen(false)
//         },
//         onError: () => {
//           toaster('error', t('message_cannot_be_deleted'))
//         },
//       },
//     )
//   }
//   const handleEdit = () => {
//     onEdit(message)
//   }
//   const pinUnpinMessage = () => {
//     if (!message?.id) return
//     if (message.isPinned) {
//       unpinMessage({ message_id: message?.id })
//     } else {
//       pinMessage({ message_id: message?.id })
//     }
//   }

//   const handleFavoriteMessage = () => {
//     if (!message?.id) return

//     if (message?.isFavorite) {
//       unfavoriteMessage({ message_id: message?.id })
//     } else {
//       favoriteMessage({ message_id: message?.id })
//     }
//   }

//   const handleShowInfo = () => {
//     setInfoModalOpen(true)
//   }

//   return (
//     <>
//       <ul className="chat-messages-icon">
//         <li>
//           <SvgIcon className="common-svg-hw-btn" iconId="reply" onClick={() => onReply(message)} />
//         </li>
//         {actionPermission.reactMessage && (
//           <li>
//             <EmojiWrapper
//               position={message.sender_id == user.id ? 'left' : 'right'}
//               id={`emoji-reaction-${message?.id}`}
//               onEmojiSelect={handleEmojiReaction}
//               onPickerStateChange={onMessageHoverChange}
//             >
//               <SvgIcon className="common-svg-hw-btn" iconId="emoji-round-plus" />
//             </EmojiWrapper>
//           </li>
//         )}

//         {(message.message_type !== MessageType.Call || isMyMessage) && (
//           <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="up">
//             <DropdownToggle tag="li" className="list-unstyled" caret={false}>
//               <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
//             </DropdownToggle>

//             <DropdownMenu container="body">
//               {actionPermission.editMsg && (
//                 <DropdownItem onClick={handleEdit}>
//                   <SvgIcon className="common-svg-hw-btn" iconId="edit" /> {t('edit')}
//                 </DropdownItem>
//               )}

//               {actionPermission.forwardMsg && (
//                 <DropdownItem onClick={pinUnpinMessage}>
//                   <SvgIcon className="common-svg-hw-btn" iconId="dropdown-pin" />
//                   {message.isPinned ? t('unpin') : t('pin')}
//                 </DropdownItem>
//               )}

//               {actionPermission.forwardMsg && (
//                 <DropdownItem onClick={handleFavoriteMessage}>
//                   <SvgIcon
//                     className={`common-svg-hw-btn star-svg-icon ${message.isFavorite ? 'star-svg' : ''}`}
//                     iconId="dropdown-star"
//                   />
//                   {message.isFavorite ? t('unfavorite') : t('favorite')}
//                 </DropdownItem>
//               )}

//               {actionPermission.copyMsg && (
//                 <DropdownItem onClick={handleCopyMessage}>
//                   <SvgIcon
//                     className={`common-svg-hw-btn copied-success ${copyStatus === 'copied' ? 'copied-success' : ''}`}
//                     iconId={copyStatus === 'copied' ? 'copied-icon' : 'copy-icon'}
//                   />
//                   {t('copy')}
//                 </DropdownItem>
//               )}

//               {actionPermission.deleteMsg && (
//                 <DropdownItem onClick={() => setConfirmDeleteOpen(true)}>
//                   <SvgIcon className="common-svg-hw-btn delete" iconId="trash-icon" />
//                   {t('delete')}
//                 </DropdownItem>
//               )}

//               {actionPermission.forwardMsg && (
//                 <DropdownItem
//                   onClick={() => {
//                     setSelectedMessage(message)
//                     setForwardModalOpen(true)
//                   }}
//                 >
//                   <SvgIcon className="common-svg-hw-btn" iconId="forward-icon" />
//                   {t('forward')}
//                 </DropdownItem>
//               )}

//               {actionPermission.readByInfo && (
//                 <DropdownItem onClick={handleShowInfo}>
//                   <SvgIcon className="common-svg-hw-btn read-by" iconId="read-by-close" /> {t('read_by')}
//                 </DropdownItem>
//               )}
//             </DropdownMenu>
//           </Dropdown>
//         )}
//       </ul>

//       <ConfirmModal
//         isLoading={isPending}
//         isOpen={confirmDeleteOpen}
//         onClose={() => setConfirmDeleteOpen(false)}
//         onConfirm={confirmDelete}
//         title={t('delete_message')}
//         subtitle={t('action_cannot_be_undone')}
//         confirmText={t('delete')}
//         cancelText={t('cancel')}
//         variant="danger"
//       />
//       <UserSelectionModal
//         isOpen={forwardModalOpen}
//         onClose={() => setForwardModalOpen(false)}
//         title={t('forward_to')}
//         submitButtonText={t('forward')}
//         onSubmit={forwardMessage}
//         isMulti={true}
//         excludeUsers={[user.id]}
//       />
//       <MessageReadByModal
//         isOpen={infoModalOpen}
//         onClose={() => setInfoModalOpen(false)}
//         message={message}
//         selectedChat={selectedChat}
//         user={user}
//       />
//     </>
//   )
// }

// export default MessageActions

import { FC, useState } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import { ConfirmModal } from '../../../../../shared/modal'
import EmojiWrapper from '../../message-input/text-editor/EmojiWrapper'
import UserSelectionModal from '../../modals/UserSelectionModal'
import MessageReadByModal from '../../modals/MessageReadBy'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { useMessageActions } from './useMessageActions'
import { useTranslation } from 'react-i18next'
import { useAppSelector } from '../../../../../store/hooks'
import { MessageActionsProps } from '../../../../../types'

const MessageActions: FC<MessageActionsProps> = ({ message, onReply, onEdit, onMessageHoverChange }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)
  const { t } = useTranslation()
  const { user } = useAppSelector((store) => store.auth)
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

            <DropdownItem onClick={handlePinToggle}>
              <SvgIcon className="common-svg-hw-btn" iconId="dropdown-pin" />
              {message.isPinned ? t('unpin') : t('pin')}
            </DropdownItem>

            <DropdownItem onClick={handleFavoriteToggle}>
              <SvgIcon className="common-svg-hw-btn" iconId="dropdown-star" />
              {message.isFavorite ? t('unfavorite') : t('favorite')}
            </DropdownItem>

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
      <MessageReadByModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        message={message}
        selectedChat={null}
        user={user}
      />
    </>
  )
}

export default MessageActions
