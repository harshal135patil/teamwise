import { useState } from 'react'
import { mutations } from '../../../../../api'
import { SvgIcon } from '../../../../../shared/icons'
import DynamicPopover from '../../../../../shared/popover'
import { Hint } from '../../../../../shared/tooltip'
import { useAppSelector } from '../../../../../store/hooks'
import { MessageActionsProps } from '../../../../../types'
import { MessagePayload } from '../../../../../types/api'
import { Message } from '../../../../../types/common'
import UserSelectionModal from '../../modals/UserSelectionModal'
import ConfirmModal from '../../widgets/ConfirmationModal'
import EmojiWrapper from '../../widgets/EmojiWrapper'

const MessageActions = ({ message, onReply, onEdit }: MessageActionsProps) => {
  const [forwardModalOpen, setForwardModalOpen] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const { user } = useAppSelector((store) => store.auth)
  const { mutate: deleteMutate, isPending } = mutations.useDeleteMessage()
  const { mutate: pinMessage } = mutations.usePinMessage()
  const { mutate: unpinMessage } = mutations.useUnpinMessage()
  const { mutate: favoriteMessage } = mutations.useFavoriteMessage()
  const { mutate: unfavoriteMessage } = mutations.useUnfavoriteMessage()
  const { mutate: addReaction } = mutations.useAddReaction()
  const { mutate: removeReaction } = mutations.useRemoveReaction()
  const { mutate } = mutations.useStartConversation() // Use the same mutation as regular messages
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const isMe = user.id == message?.sender_id
  const { selectedChat } = useAppSelector((store) => store.chat)

  const handleEmojiReaction = (emoji: { emoji: string }) => {
    // Extract the emoji string from the object
    const emojiString = emoji.emoji;
    const reaction = message.reactions?.find((r) => r.emoji === emojiString);
    const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false;

    if (userReacted) {
      removeReaction({ message_id: Number(message.id), emoji: emojiString });
    } else {
      addReaction({ message_id: Number(message.id), emoji: { emoji: emojiString } });
    }
  };

  const forwardMessage = async (selectedUsers: string[]) => {
    if (!selectedMessage || !user?.id || !selectedChat) return

    try {
      // Forward the message to each selected user/channel
      await Promise.all(
        selectedUsers.map(async (recipientId) => {
          const payload: MessagePayload = {
            channel_id: selectedChat.type === 'Channel' ? Number(recipientId) : null, 
            recipient_id: selectedChat.type !== 'Channel' ? Number(recipientId) : null,
            content: selectedMessage.content, 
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
            // sender: data?.user,
            sender_id: user.id,
            statuses: [],
          }

          mutate(payload, {
            onSuccess: () => {
              console.log('Message forwarded successfully to', recipientId)
            },
            onError: (error) => {
              console.error('Failed to forward message to', recipientId, error)
            },
          })
        }),
      )

      // Close the modal after forwarding
      setForwardModalOpen(false)
      setSelectedMessage(null)
    } catch (error) {
      console.error('Error during forwarding:', error)
    }
  }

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
          <li onClick={() => navigator.clipboard.writeText(message.content)}>
            <SvgIcon className="common-svg-hw-btn" iconId="copy-icon" />
          </li>
        </Hint>

        {isMe && (
          <Hint label="Delete Message">
            <li onClick={() => setConfirmDeleteOpen(true)}>
              <SvgIcon className="common-svg-hw-btn" iconId="trash-icon" />
            </li> 
          </Hint> 
        )} 
        <Hint label="Forward Message">
          <li
            onClick={() => {
              setSelectedMessage(message)
              setForwardModalOpen(true)
            }}
          >
            <SvgIcon className="common-svg-hw-btn" iconId="share" />
          </li>
        </Hint>

        <DynamicPopover
          placement="left"
          trigger={
            <li> 
              <Hint label="More actions">
                <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
              </Hint>
            </li>
          }
        >
          {({ }) => (
            <div className="jump-to-popover-menu">
              <ul className="jump-to-list">
                {isMe && (
                  <li onClick={handleEdit}>
                    <button className="jump-to-option">
                      <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" /> Edit Message
                    </button>
                  </li>
                )}
                <li onClick={pinUnpinMessage}>
                  <button className="jump-to-option">
                    <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />{' '}
                    {`${message.isPinned ? 'Unpin' : 'Pin'} this Message`}
                  </button>
                </li>
                <li onClick={handleFavoriteMessage}>
                  <button className="jump-to-option">
                    <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />{' '}
                    {`${message.isFavorite ? 'Remove from' : 'Add to'} favorites`}
                  </button>
                </li>
              </ul>
            </div>
          )}
        </DynamicPopover>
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
      <UserSelectionModal
        isOpen={forwardModalOpen}
        onClose={() => setForwardModalOpen(false)}
        title="Forward to..."
        submitButtonText="Forward"
        onSubmit={forwardMessage}
        isMulti={true}
        // excludeUsers={[currentUserId]} // Exclude current user
      />
    </>
  )
}

export default MessageActions
