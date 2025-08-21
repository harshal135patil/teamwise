import { format } from 'date-fns'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { mutations } from '../../../../api'
import { Channel, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { markChatAsRead } from '../../../../store/slices/chatSlice'
import { ChatAreaProps, Message, Status } from '../../../../types/common'
import { renderMessageContent, shouldGroupWithPrevious } from '../../utils/custom-functions'
import { useChatScroll, useTypingIndicator } from '../hooks'
import DateLabel from './date-label'
import EditMessageInput from './EditMessageInput'
import MessageActions from './message-actions'
import SenderName from './message-user-info/SenderName'
import UserChatAvatar from './message-user-info/UserChatAvatar'
import ReplyMessagePreview from './ReplyMessagePreview'

interface ExtendedChatAreaProps extends ChatAreaProps {
  onLoadMore: () => void
  hasMore: boolean
  isLoadingMore: boolean
  isLoading: boolean
}

const ChatArea = ({ onReply, onEdit, onLoadMore, hasMore, isLoadingMore }: ExtendedChatAreaProps) => {
  const { selectedChatMessages, selectedChat } = useAppSelector((store) => store.chat)
  const { typingUsers } = useTypingIndicator()
  const { user } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  const seenMessagesRef = useRef<Set<string>>(new Set())
  const { mutate: addReaction } = mutations.useAddReaction()
  const { mutate: removeReaction } = mutations.useRemoveReaction()
  const [editingMessage, setEditingMessage] = useState<Message | null>(null)
  const loadMoreTriggerRef = useRef<any>(null)

  const { containerRef, handleScroll, forceScrollToBottom, isUserScrolledUp, scrollToMessage, maintainScrollPosition } =
    useChatScroll(selectedChat, selectedChatMessages, typingUsers)

  // Intersection Observer for infinite scroll (load more)
  useEffect(() => {
    if (!loadMoreTriggerRef.current || !hasMore || isLoadingMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting) {
          console.log('Loading more messages...')
          onLoadMore()
        }
      },
      {
        root: containerRef.current,
        rootMargin: '20px',
        threshold: 0.1,
      },
    )

    observer.observe(loadMoreTriggerRef.current)

    return () => {
      if (loadMoreTriggerRef.current) {
        observer.unobserve(loadMoreTriggerRef.current)
      }
    }
  }, [hasMore, isLoadingMore, onLoadMore])

  // Maintain scroll position when new messages are loaded from top
  useEffect(() => {
    if (isLoadingMore) {
      maintainScrollPosition?.()
    }
  }, [selectedChatMessages, isLoadingMore, maintainScrollPosition])

  const handleEditMessage = (message: Message) => {
    setEditingMessage(message)
    onEdit(message)
  }

  const handleCancelEdit = () => {
    setEditingMessage(null)
    onEdit(null)
  }

  const findParentMessage = (parentId: string): Message | null => {
    for (const section of selectedChatMessages || []) {
      const foundMessage = section.messages.find((msg: Message) => msg.id === parentId)
      if (foundMessage) return foundMessage
    }
    return null
  }

  const markMessagesAsSeen = useCallback(() => {
    if (!selectedChat || !selectedChatMessages || !user?.id) return

    const messageIdsToMark: string[] = []

    selectedChatMessages.forEach((section) => {
      section.messages.forEach((message: Message) => {
        if (
          message.sender_id !== user.id &&
          !message.statuses?.some((s: Status) => s.user_id === user.id && s.status === 'seen') &&
          !seenMessagesRef.current.has(String(message.id))
        ) {
          messageIdsToMark.push(String(message.id))
          seenMessagesRef.current.add(String(message.id))
        }
      })
    })

    if (messageIdsToMark.length > 0) {
      const senderIds = new Set<string>()
      selectedChatMessages.forEach((section) => {
        section.messages.forEach((message: Message) => {
          if (messageIdsToMark.includes(String(message.id)) && message.sender_id) {
            senderIds.add(message.sender_id)
          }
        })
      })

      senderIds.forEach((senderId) => {
        socket.emit(SOCKET.Emitters.Message_Seen, {
          messageIds: messageIdsToMark.filter((id) => {
            const message = findMessageById(id)
            return message?.sender_id === senderId
          }),
          userId: senderId,
        })
      })
    }
  }, [selectedChat, selectedChatMessages, user?.id])

  // Helper function to find a message by ID
  const findMessageById = (messageId: string | number): Message | null => {
    const idAsString = String(messageId) // Normalize to string for comparison
    for (const section of selectedChatMessages || []) {
      const found = section.messages.find((msg: Message) => String(msg.id) === idAsString)
      if (found) return found
    }
    return null
  }

  const redirectToParentMes = (parentMessage: Message | null) => {
    if (parentMessage?.id) {
      scrollToMessage(String(parentMessage.id))
    }
  }

  const handleEmojiReaction = (messageId: string, emoji: string) => {
    // Extract the emoji string from the object
    const message = findMessageById(messageId)
    const emojiString = emoji
    const reaction = message?.reactions?.find((r) => r.emoji === emojiString)
    const userReacted = reaction?.users?.some((u) => String(u) === String(user.id)) || false

    if (userReacted) {
      removeReaction({ message_id: Number(message?.id), emoji: emojiString })
    } else {
      addReaction({ message_id: Number(message?.id), emoji: { emoji: emojiString } })
    }
  }

  useEffect(() => {
    if (!containerRef.current || !selectedChatMessages) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id')
            if (messageId) {
              seenMessagesRef.current.add(messageId)
            }
          }
        })
        markMessagesAsSeen()
      },
      {
        root: containerRef.current,
        threshold: 0.5,
      },
    )

    const messageElements = containerRef.current.querySelectorAll('[data-message-id]')
    messageElements.forEach((el) => observer.observe(el))

    return () => {
      messageElements.forEach((el) => observer.unobserve(el))
    }
  }, [selectedChatMessages, selectedChat, markMessagesAsSeen])

  useEffect(() => {
    seenMessagesRef.current.clear()
    markMessagesAsSeen()
  }, [selectedChat?.id, markMessagesAsSeen])

  useEffect(() => {
    if (!selectedChat || !user?.id) return

    dispatch(markChatAsRead({ chatId: selectedChat.id, type: selectedChat.type }))

    socket.emit('mark-messages-read', {
      chatId: selectedChat.id,
      type: selectedChat.type,
    })
  }, [selectedChat?.id, selectedChat?.type, user?.id, dispatch])

  const isMyChat = user.id == selectedChat.id && selectedChat?.type != Channel

  return (
    <div className="contact-chat">
      <div className="contact-talk-section custom-scrollbar">
        <div className="contact-chat-sub">
          <ul className="chat-list custom-scrollbar" ref={containerRef} onScroll={handleScroll}>
            {/* Load More Trigger - placed at the top */}

            {!hasMore && (
              <li className="chat-date-divider">
                <p>
                  {isMyChat
                    ? 'Store quick notes, files, and links for later and keep your personal tasks right at your fingertips'
                    : `This marks the start of your conversation ${selectedChat?.type === Channel ? 'in ' : 'with '} ${selectedChat?.name}`}
                </p>
              </li>
            )}

            {hasMore && (
              <li className="load-more-container" ref={loadMoreTriggerRef}>
                {isLoadingMore ? (
                  <span className="loader"></span>
                ) : (
                  <div className="load-more-trigger">{/* This div acts as intersection trigger */}</div>
                )}
              </li>
            )}

            {selectedChatMessages?.map((section, index) => (
              <Fragment key={`${section.label}-${index}`}>
                <li className="chat-date-divider chat-menu" data-section-id={section?.label}>
                  <DateLabel section={section} />
                </li>

                {section?.messages?.map((message: Message, msgIndex: number) => {
                  const prevMessage = section.messages[msgIndex - 1]
                  const groupWithPrevious = shouldGroupWithPrevious(prevMessage, message)
                  const parentMessage = message.parent_id ? findParentMessage(message.parent_id) : null
                  const isLastMessage = msgIndex === section.messages.length - 1
                  const isEditing = editingMessage?.id === message.id

                  return (
                    <li
                      data-message-id={message.id}
                      key={`${message.id}-${section.label}`}
                      className={`chat-item-data flex-items-end ${message.isPinned ? 'message-pinned' : ''} ${groupWithPrevious ? '' : 'chat-content-list'} `}
                    >
                      {message.isPinned && (
                        <div className="chat-content-pinned">
                          <SvgIcon iconId="pin" className="common-svg-hw-btn" />
                          <span>Pinned by you</span>
                        </div>
                      )}
                      <div
                        className={`${groupWithPrevious ? 'flex-items-start' : 'common-flex-start'} chat-item ${groupWithPrevious ? 'chat-content-list' : ''}`}
                      >
                        {!groupWithPrevious && <UserChatAvatar message={message} />}
                        {groupWithPrevious && (
                          <Hint label={format(new Date(message.created_at), "d MMMM 'at' hh.mm.ss a")}>
                            <span className={'chat-time'}>{format(new Date(message.created_at), 'HH:mm')}</span>
                          </Hint>
                        )}
                        <div className={'chat-content '}>
                          {!groupWithPrevious && <SenderName message={message} isLastMessage={isLastMessage} />}
                          <div className={`${'chat-messages'}  ${!parentMessage ? 'flex-between' : 'replied-message'}`}>
                            {isEditing ? (
                              <EditMessageInput
                                message={message}
                                onCancel={handleCancelEdit}
                                onSave={() => {
                                  handleCancelEdit()
                                }}
                              />
                            ) : (
                              <>
                                {renderMessageContent(message)}
                                {message.edited && <span className="edited-indicator">(edited)</span>}
                                {message.reactions && message.reactions.length > 0 && (
                                  <div className="message-reactions">
                                    {message.reactions.map((r) => {
                                      const latestUserId = r.users[r.users.length - 1]?.id
                                      const otherUsers = r.users.length > 1 ? r.users.slice(0, -1) : []

                                      const getUserName = (uid: string | number) => {
                                        const id = String(uid)
                                        if (message.sender && String(message.sender.id) === id)
                                          return message.sender.name
                                        if (message.recipient && String(message.recipient.id) === id)
                                          return message.recipient.name
                                        return 'Unknown User'
                                      }

                                      const latestUserName = latestUserId ? getUserName(latestUserId) : 'Unknown User'

                                      return (
                                        <div
                                          key={r.emoji}
                                          className={`reaction-item ${r.users.some((u) => String(u) === String(user.id)) ? 'my-reaction' : ''}`}
                                          onClick={() => handleEmojiReaction(String(message.id), r.emoji)}
                                        >
                                          <span className="emoji">{r.emoji}</span>
                                          {r.count > 1 && <span className="count">{r.count}</span>}
                                          <span className="reactor-badge">{latestUserName}</span>
                                          {otherUsers.length > 0 && (
                                            <span className="other-count">+{otherUsers.length}</span>
                                          )}
                                        </div>
                                      )
                                    })}
                                  </div>
                                )}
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
                            {!parentMessage && (
                              <div className="common-flex gap-2">
                                {isLastMessage && user?.id == message.sender_id && (
                                  <div className="d-flex gap-2">
                                    {message.statuses?.some((s: Status) => s.status === 'seen') ? (
                                      <div className="letter-box-light">R</div>
                                    ) : message.statuses?.some((s: Status) => s.status === 'delivered') ? (
                                      <div className="letter-box-secondary">D</div>
                                    ) : null}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        {!isEditing && (
                          <MessageActions onReply={onReply} onEdit={handleEditMessage} message={message} />
                        )}
                      </div>
                    </li>
                  )
                })}
              </Fragment>
            ))}
          </ul>

          {isUserScrolledUp && (
            <div className={`tap-bottom ${isUserScrolledUp ? 'show' : ''}`} onClick={forceScrollToBottom}>
              <SvgIcon iconId="tap-bottom-arrow" className="common-svg-md" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatArea
