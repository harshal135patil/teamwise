import { useState } from 'react'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { mutations, queries } from '../../../../../api'
import { Channel, DM } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { ConfirmModal } from '../../../../../shared/modal'
import { useAppSelector } from '../../../../../store/hooks'
import { MessageActionsProps, MessagePayload } from '../../../../../types'
import { Message } from '../../../../../types/common'
import { toaster } from '../../../../../utils/custom-functions'
import { extractAsHTML, extractFormattedText } from '../../../utils/custom-functions'
import MessageInfoModal from '../../modals/ReadMessageModal'
import UserSelectionModal from '../../modals/UserSelectionModal'
import EmojiWrapper from '../../widgets/EmojiWrapper'

const MessageActions = ({ message, onReply, onEdit, actionPermission, onMessageHoverChange }: MessageActionsProps) => {
  const { editMsg, deleteMsg, copyMsg, forwardMsg } = actionPermission
  const [forwardModalOpen, setForwardModalOpen] = useState(false)
  const [infoModalOpen, setInfoModalOpen] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle')
  const { user } = useAppSelector((store) => store.auth)
  const { mutate: deleteMutate, isPending } = mutations.useDeleteMessage()
  const { mutate: pinMessage } = mutations.usePinMessage()
  const { mutate: unpinMessage } = mutations.useUnpinMessage()
  const { mutate: favoriteMessage } = mutations.useFavoriteMessage()
  const { mutate: unfavoriteMessage } = mutations.useUnfavoriteMessage()
  const { mutate: addReaction } = mutations.useAddReaction()
  const { mutate: removeReaction } = mutations.useRemoveReaction()
  const { mutate } = mutations.useStartConversation()
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const isMe = user.id == message?.sender_id
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )

  const handleCopyMessage = async () => {
    try {
      // Try to copy both plain text and HTML to clipboard
      const plainText = extractFormattedText(message.content)
      const htmlContent = extractAsHTML(message.content)

      // Use the modern Clipboard API with multiple formats
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([plainText], { type: 'text/plain' }),
            'text/html': new Blob([htmlContent], { type: 'text/html' }),
          }),
        ])
      } else {
        await navigator.clipboard.writeText(plainText)
      }
      setCopyStatus('copied')
      setTimeout(() => setCopyStatus('idle'), 2000)
    } catch (error) {
      console.error('Failed to copy message:', error)
      try {
        const plainText = extractFormattedText(message.content)
        await navigator.clipboard.writeText(plainText)
        setCopyStatus('copied')
        setTimeout(() => setCopyStatus('idle'), 2000)
      } catch (fallbackError) {
        console.error('Fallback copy also failed:', fallbackError)
      }
    }
  }

  const handleEmojiReaction = (emoji: { emoji: string }) => {
    const emojiString = emoji.emoji
    const reaction = message.reactions?.find((r) => r.emoji === emojiString)
    const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false

    if (userReacted) {
      removeReaction({ message_id: Number(message.id), emoji: emojiString })
    } else {
      addReaction({ message_id: Number(message.id), emoji: { emoji: emojiString } })
    }
  }

  const forwardMessage = async (selectedItems: { id: string; type: 'dm' | 'channel' }[]) => {
    if (!selectedMessage || !user?.id) return

    try {
      await Promise.all(
        selectedItems.map(async (item) => {
          let messageContent = selectedMessage.content
          if (selectedMessage.metadata) {
            try {
              const metadataObj =
                typeof selectedMessage.metadata === 'string'
                  ? JSON.parse(selectedMessage.metadata)
                  : selectedMessage.metadata
              if (metadataObj.original_filename) {
                let fileName = metadataObj.original_filename
                if (!messageContent && selectedMessage.file_url) {
                  messageContent = fileName
                }
              }
            } catch (error) {
              console.warn('Error parsing metadata:', error)
            }
          }

          // Trim message content to prevent sending whitespace-only messages
          const trimmedContent = messageContent ? messageContent.trim() : ''

          const payload: MessagePayload = {
            channel_id: item.type === Channel ? Number(item.id) : null,
            recipient_id: item.type === DM ? Number(item.id) : null,
            content: trimmedContent,
            message_type: selectedMessage.message_type || 'text',
            file_url: selectedMessage.file_url || null,
            file_type: selectedMessage.file_type || null,
            metadata: {
              ...selectedMessage.metadata,
              forwarded: true,
              original_sender: selectedMessage.sender,
              original_message_id: selectedMessage.id,
            },
            parent_id: null,
            sender_id: user.id,
            statuses: [],
          }

          mutate(payload, {
            onError: (error) => {
              console.error(`Failed to forward message to ${item.type}:`, item.id, error)
            },
          })
        }),
      )

      setForwardModalOpen(false)
      setSelectedMessage(null)
    } catch (error) {
      console.error('Error during forwarding:', error)
    }
  }

  const confirmDelete = () => {
    if (!message?.id) return
    deleteMutate(
      { id: message.id },
      {
        onSuccess: () => {
          setConfirmDeleteOpen(false)
        },
        onError: () => {
          toaster('error', 'This message cannot be deleted')
        },
      },
    )
  }
  const handleEdit = () => {
    onEdit(message)
  }
  const pinUnpinMessage = () => {
    if (!message?.id) return
    if (message.isPinned) {
      unpinMessage({ message_id: message?.id })
    } else {
      pinMessage({ message_id: message?.id })
    }
  }

  const handleFavoriteMessage = () => {
    if (!message?.id) return

    if (message?.isFavorite) {
      unfavoriteMessage({ message_id: message?.id })
    } else {
      favoriteMessage({ message_id: message?.id })
    }
  }

  const handleShowInfo = () => {
    setInfoModalOpen(true)
  }

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)

  return (
    <>
      <ul className="chat-messages-icon">
        <li>
          <SvgIcon className="common-svg-hw-btn" iconId="reply" onClick={() => onReply(message)} />
        </li>
        <li>
          <EmojiWrapper
            position={message.sender_id == user.id ? 'left' : 'right'}
            id={`emoji-reaction-${message?.id}`}
            onEmojiSelect={handleEmojiReaction}
            onPickerStateChange={onMessageHoverChange}
          >
            <SvgIcon className="common-svg-hw-btn" iconId="emoji-round-plus" />
          </EmojiWrapper>
        </li>
        {/* 
        {copyMsg && (
          <li onClick={handleCopyMessage}>
            <SvgIcon
              className={`common-svg-hw-btn copied-success ${copyStatus === 'copied' ? 'copied-success' : ''}`}
              iconId={copyStatus === 'copied' ? 'copied-icon' : 'copy-icon'}
            />
          </li>
        )} */}

        {/* {deleteMsg && (
          <li onClick={() => setConfirmDeleteOpen(true)}>
            <SvgIcon className="common-svg-hw-btn delete" iconId="trash-icon" />
          </li>
        )}

        {forwardMsg && (
          <li
            onClick={() => {
              setSelectedMessage(message)
              setForwardModalOpen(true)
            }}
          >
            <SvgIcon className="common-svg-hw-btn" iconId="forward-icon" />
          </li>
        )}

        {selectedChat?.type === 'channel' && isMe && (
          <li onClick={handleShowInfo}>
            <SvgIcon className="common-svg-hw-btn" iconId="read-by-close" />
          </li>
        )} */}

        <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="up">
          <DropdownToggle tag="li" className="list-unstyled" caret={false}>
            <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
          </DropdownToggle>

          <DropdownMenu>
            {editMsg && (
              <DropdownItem onClick={handleEdit}>
                <SvgIcon className="common-svg-hw-btn" iconId="edit" /> Edit
              </DropdownItem>
            )}

            <DropdownItem onClick={pinUnpinMessage}>
              <SvgIcon className="common-svg-hw-btn" iconId="dropdown-pin" />
              {`${message.isPinned ? 'Unpin' : 'Pin'}`}
            </DropdownItem>

            <DropdownItem onClick={handleFavoriteMessage}>
              <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="dropdown-star" />{' '}
              {`${message.isFavorite ? 'Unfavorite' : 'favorite'}`}
            </DropdownItem>
            {copyMsg && (
              <DropdownItem onClick={handleCopyMessage}>
                <SvgIcon
                  className={`common-svg-hw-btn copied-success ${copyStatus === 'copied' ? 'copied-success' : ''}`}
                  iconId={copyStatus === 'copied' ? 'copied-icon' : 'copy-icon'}
                />{' '}
                Copy
              </DropdownItem>
            )}

            {deleteMsg && (
              <DropdownItem onClick={() => setConfirmDeleteOpen(true)}>
                <SvgIcon className="common-svg-hw-btn delete" iconId="trash-icon" />
                Delete
              </DropdownItem>
            )}

            {forwardMsg && (
              <DropdownItem
                onClick={() => {
                  setSelectedMessage(message)
                  setForwardModalOpen(true)
                }}
              >
                <SvgIcon className="common-svg-hw-btn" iconId="forward-icon" />
                Forward
              </DropdownItem>
            )}

            {selectedChat?.type === 'channel' && isMe && (
              <DropdownItem onClick={handleShowInfo}>
                <SvgIcon className="common-svg-hw-btn" iconId="read-by-close" /> Ready By
              </DropdownItem>
            )}
          </DropdownMenu>
        </Dropdown>
      </ul>

      <ConfirmModal
        isLoading={isPending}
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Message?"
        subtitle="This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        // showIcon={false}
      />
      <UserSelectionModal
        isOpen={forwardModalOpen}
        onClose={() => setForwardModalOpen(false)}
        title="Forward to..."
        submitButtonText="Forward"
        onSubmit={forwardMessage}
        isMulti={true}
        excludeUsers={[user.id]}
      />
      <MessageInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        message={message}
        selectedChat={selectedChat}
        user={user}
        channelMembers={selectedChat?.type === Channel ? channelData?.channel?.members : undefined}
      />
    </>
  )
}

export default MessageActions
