import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mutations } from '../../../../../api'
import { ChannelRole, ChatType, MessageType } from '../../../../../constants'
import { useAppSelector } from '../../../../../store/hooks'
import { toaster } from '../../../../../utils/custom-functions'
import { extractAsHTML, extractFormattedText } from '../../../utils/custom-functions'
import { Message, } from '../../../../../types/common'
import { MessagePayload } from '../../../../../types'

export const useMessageActions = (message: Message) => {
  const { t } = useTranslation()
  const { user } = useAppSelector((store) => store.auth)
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentUserRole } = useAppSelector((store) => store.channel)

  // local states
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [forwardModalOpen, setForwardModalOpen] = useState(false)
  const [infoModalOpen, setInfoModalOpen] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)

  // mutations
  const { mutate: deleteMutate, isPending } = mutations.useDeleteMessage()
  const { mutate: pinMessage } = mutations.usePinMessage()
  const { mutate: unpinMessage } = mutations.useUnpinMessage()
  const { mutate: favoriteMessage } = mutations.useFavoriteMessage()
  const { mutate: unfavoriteMessage } = mutations.useUnfavoriteMessage()
  const { mutate: addReaction } = mutations.useAddReaction()
  const { mutate: removeReaction } = mutations.useRemoveReaction()
  const { mutate } = mutations.useStartConversation()

  const isMyMessage = message.sender_id === user.id
  const isMe = user.id === message?.sender_id

  /** -------------------
   *  Permission Handlers
   *  ------------------- */
  const canEdit = useCallback(() => {
    if (!isMyMessage) return false
    if (
      [MessageType.File, MessageType.Image, MessageType.System, MessageType.Video, MessageType.Call, MessageType.Audio, MessageType.Reminder].includes(message.message_type)
    )
      return false
    return true
  }, [isMyMessage, message.message_type])

  const canDelete = useCallback(() => {
    if ([MessageType.System, MessageType.Reminder].includes(message.message_type)) return false
    if (isMyMessage) return true
    if (selectedChat.type === ChatType.Channel && currentUserRole === ChannelRole.Admin) return true
    return false
  }, [message.message_type, isMyMessage, selectedChat.type, currentUserRole])

  const canCopy = useCallback(() => {
    if ([MessageType.File, MessageType.Image, MessageType.Audio, MessageType.Video, MessageType.Sticker, MessageType.Call].includes(message.message_type))
      return false
    return true
  }, [message.message_type])

  const canForward = useCallback(() => {
    return message.message_type !== MessageType.Call
  }, [message.message_type])

  const canReact = useCallback(() => {
    return ![MessageType.Call, MessageType.Reminder].includes(message.message_type)
  }, [message.message_type])

  const canSeeReadBy = useCallback(() => selectedChat?.type === ChatType.Channel && isMe, [selectedChat?.type, isMe])

  const permissions = useMemo(
    () => ({
      canEdit: canEdit(),
      canDelete: canDelete(),
      canCopy: canCopy(),
      canForward: canForward(),
      canReact: canReact(),
      canSeeReadBy: canSeeReadBy(),
    }),
    [canEdit, canDelete, canCopy, canForward, canReact, canSeeReadBy],
  )

  /** -------------------
   *  Action Handlers
   *  ------------------- */
  const handleCopy = async () => {
    try {
      const plainText = extractFormattedText(message.content)
      const htmlContent = extractAsHTML(message.content)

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
    } catch {
      toaster('error', t('copy_failed'))
    }
  }

  const handleReaction = (emoji: { emoji: string }) => {
    const emojiString = emoji.emoji
    const reaction = message.reactions?.find((r) => r.emoji === emojiString)
    const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false
    userReacted
      ? removeReaction({ message_id: Number(message.id), emoji: emojiString })
      : addReaction({ message_id: Number(message.id), emoji: { emoji: emojiString } })
  }

  const handlePinToggle = () => {
    if (!message?.id) return
    message.isPinned
      ? unpinMessage({ message_id: message.id })
      : pinMessage({ message_id: message.id })
  }

  const handleFavoriteToggle = () => {
    if (!message?.id) return
    message.isFavorite
      ? unfavoriteMessage({ message_id: message.id })
      : favoriteMessage({ message_id: message.id })
  }

  const handleDelete = () => {
    if (!message?.id) return
    deleteMutate(
      { id: message.id },
      {
        onSuccess: () => setConfirmDeleteOpen(false),
        onError: () => toaster('error', t('message_cannot_be_deleted')),
      },
    )
  }

  const handleForward = async (selectedItems: { id: string; type: ChatType.DM | ChatType.Channel }[]) => {
    if (!selectedMessage || !user?.id) return

    try {
      await Promise.all(
        selectedItems.map(async (item) => {
          const payload: MessagePayload = {
            channel_id: item.type === ChatType.Channel ? Number(item.id) : null,
            recipient_id: item.type === ChatType.DM ? Number(item.id) : null,
            content: selectedMessage.content?.trim() || '',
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
          mutate(payload)
        }),
      )

      setForwardModalOpen(false)
      setSelectedMessage(null)
    } catch (error) {
      console.error('Error forwarding message:', error)
    }
  }

  return {
   
    permissions,
    copyStatus,
    isPending,
    confirmDeleteOpen,
    forwardModalOpen,
    infoModalOpen,
    selectedMessage,
    setSelectedMessage,
    setConfirmDeleteOpen,
    setForwardModalOpen,
    setInfoModalOpen,
    handleCopy,
    handleReaction,
    handlePinToggle,
    handleFavoriteToggle,
    handleDelete,
    handleForward,
  }
}
