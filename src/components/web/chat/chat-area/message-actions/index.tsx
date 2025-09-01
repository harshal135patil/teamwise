import { useState } from 'react'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { mutations, queries } from '../../../../../api'
import { SvgIcon } from '../../../../../shared/icons'
import { Hint } from '../../../../../shared/tooltip'
import { useAppSelector } from '../../../../../store/hooks'
import { MessageActionsProps } from '../../../../../types'
import { extractAsHTML, extractFormattedText } from '../../../utils/custom-functions'
import ConfirmModal from '../../widgets/ConfirmationModal'
import EmojiWrapper from '../../widgets/EmojiWrapper'
import MessageInfoModal from '../ReadMessageModal'

const MessageActions = ({ message, onReply, onEdit }: MessageActionsProps) => {
  // const [forwardModalOpen, setForwardModalOpen] = useState(false)
  const [infoModalOpen, setInfoModalOpen] = useState(false)
  // const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const { user } = useAppSelector((store) => store.auth)
  const { mutate: deleteMutate, isPending } = mutations.useDeleteMessage()
  const { mutate: pinMessage } = mutations.usePinMessage()
  const { mutate: unpinMessage } = mutations.useUnpinMessage()
  const { mutate: favoriteMessage } = mutations.useFavoriteMessage()
  const { mutate: unfavoriteMessage } = mutations.useUnfavoriteMessage()
  const { mutate: addReaction } = mutations.useAddReaction()
  const { mutate: removeReaction } = mutations.useRemoveReaction()
  // const { mutate } = mutations.useStartConversation() // Use the same mutation as regular messages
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
    } catch (error) {
      console.error('Failed to copy message:', error)
      try {
        const plainText = extractFormattedText(message.content)
        await navigator.clipboard.writeText(plainText)
      } catch (fallbackError) {
        console.error('Fallback copy also failed:', fallbackError)
      }
    }
  }
  // Function to extract plain text from Delta format
  // const extractPlainText = (content: string): string => {
  //   try {
  //     // Try to parse as JSON (Delta format)
  //     const delta = JSON.parse(content)

  //     // Check if it's a valid Delta object
  //     if (delta && delta.ops && Array.isArray(delta.ops)) {
  //       return delta.ops
  //         .map((op: any) => op.insert || '')
  //         .join('')
  //         .replace(/\n$/, '') // Remove trailing newline
  //     }

  //     // If not Delta format, return as is
  //     return content
  //   } catch (error) {
  //     // If parsing fails, return the original content
  //     return content
  //   }
  // }

  // const handleCopyMessage = () => {
  //   const plainText = extractPlainText(message.content)
  //   navigator.clipboard.writeText(plainText)
  // }

  const handleEmojiReaction = (emoji: { emoji: string }) => {
    // Extract the emoji string from the object
    const emojiString = emoji.emoji
    const reaction = message.reactions?.find((r) => r.emoji === emojiString)
    const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false

    if (userReacted) {
      removeReaction({ message_id: Number(message.id), emoji: emojiString })
    } else {
      addReaction({ message_id: Number(message.id), emoji: { emoji: emojiString } })
    }
  }

  // const forwardMessage = async (selectedUsers: string[]) => {
  //   if (!selectedMessage || !user?.id || !selectedChat) return

  //   try {
  //     // Forward the message to each selected user/channel
  //     await Promise.all(
  //       selectedUsers.map(async (recipientId) => {
  //         const payload: MessagePayload = {
  //           channel_id: selectedChat.type === Channel ? Number(recipientId) : null,
  //           recipient_id: selectedChat.type !== Channel ? Number(recipientId) : null,
  //           content: selectedMessage.content,
  //           message_type: selectedMessage.message_type || 'text',
  //           file_url: selectedMessage.file_url || null,
  //           file_type: selectedMessage.file_type || null,
  //           metadata: {
  //             ...selectedMessage.metadata,
  //             forwarded: true,
  //             original_sender: selectedMessage.sender,
  //             original_message_id: selectedMessage.id,
  //           },
  //           parent_id: null,
  //           // sender: data?.user,
  //           sender_id: user.id,
  //           statuses: [],
  //         }

  //         mutate(payload, {
  //           onSuccess: () => {
  //             console.log('Message forwarded successfully to', recipientId)
  //           },
  //           onError: (error) => {
  //             console.error('Failed to forward message to', recipientId, error)
  //           },
  //         })
  //       }),
  //     )

  //     // Close the modal after forwarding
  //     setForwardModalOpen(false)
  //     setSelectedMessage(null)
  //   } catch (error) {
  //     console.error('Error during forwarding:', error)
  //   }
  // }

  const confirmDelete = () => {
    if (!message?.id) return
    deleteMutate({ id: message.id })
    setConfirmDeleteOpen(false)
  }
  const handleEdit = () => {
    onEdit(message)
  }
  const pinUnpinMessage = () => {
    if (!message?.id) return
    if (message.isPinned) {
      unpinMessage({ message_id: message.id })
    } else {
      pinMessage({ message_id: message.id })
    }
  }

  const handleFavoriteMessage = () => {
    if (!message?.id) return

    if (message.isFavorite) {
      unfavoriteMessage({ message_id: message.id })
    } else {
      favoriteMessage({ message_id: message.id })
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
        <Hint label="Reply Message">
          <li>
            <SvgIcon className="common-svg-hw-btn" iconId="reply" onClick={() => onReply(message)} />
          </li>
        </Hint>
        <Hint label="Add Reaction">
          <li>
            <EmojiWrapper
              id={`emoji-reaction-${message.id}`}
              hint="Add Reaction"
              onEmojiSelect={handleEmojiReaction}
              reactionPicker={true}
            >
              <SvgIcon className="common-svg-hw-btn" iconId="emoji-round-plus" />
            </EmojiWrapper>
          </li>
        </Hint>

        <Hint label="Copy">
          <li onClick={handleCopyMessage}>
            <SvgIcon className="common-svg-hw-btn" iconId="copy-icon" />
          </li>
        </Hint>

        {isMe && (
          <Hint label="Delete Message">
            <li onClick={() => setConfirmDeleteOpen(true)}>
              <SvgIcon className="common-svg-hw-btn delete" iconId="trash-icon" />
            </li>
          </Hint>
        )}
        {/* <Hint label="Forward Message">
          <li
            onClick={() => {
              setSelectedMessage(message)
              setForwardModalOpen(true)
            }}
          >
            <SvgIcon className="common-svg-hw-btn" iconId="share" />
          </li>
        </Hint> */}

        {selectedChat?.type === 'channel' && isMe && (
          <Hint label="Message Info">
            <li onClick={handleShowInfo}>
              <SvgIcon className="common-svg-hw-btn" iconId="read-by-close" />
            </li>
          </Hint>
        )}
        <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="start">
          <DropdownToggle tag="li" className="list-unstyled" caret={false}>
            <Hint label="More actions">
              <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
            </Hint>
          </DropdownToggle>

          <DropdownMenu>
            {isMe && (
              <DropdownItem onClick={handleEdit}>
                <SvgIcon className="common-svg-hw-btn" iconId="edit" /> Edit Message
              </DropdownItem>
            )}

            <DropdownItem onClick={pinUnpinMessage}>
              <SvgIcon className="common-svg-hw-btn" iconId="pin" />{' '}
              {`${message.isPinned ? 'Unpin' : 'Pin'} this Message`}
            </DropdownItem>

            <DropdownItem onClick={handleFavoriteMessage}>
              <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="star" />{' '}
              {`${message.isFavorite ? 'Remove from' : 'Add to'} favorites`}
            </DropdownItem>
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
        showIcon={false} // no icon
      />
      {/* <UserSelectionModal
        isOpen={forwardModalOpen}
        onClose={() => setForwardModalOpen(false)}
        title="Forward to..."
        submitButtonText="Forward"
        onSubmit={forwardMessage}
        isMulti={true}
        // excludeUsers={[currentUserId]} // Exclude current user
      /> */}
      <MessageInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        message={message}
        selectedChat={selectedChat}
        user={user}
        channelMembers={selectedChat?.type === 'channel' ? channelData?.channel?.members : undefined}
      />
    </>
  )
}

export default MessageActions
