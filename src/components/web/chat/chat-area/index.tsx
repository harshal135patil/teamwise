import { format } from 'date-fns'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Channel, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { markAllAsSeenBy, markChatAsRead, updateMessageStatus } from '../../../../store/slices/chatSlice'
import Store from '../../../../store/store'
import { ExtendedChatAreaProps, Message, Status } from '../../../../types/common'
import { useScrollActive } from '../../../../utils/hooks'
import { renderMessageContent, shouldGroupWithPrevious } from '../../utils/custom-functions'
import { useChatScroll, useTypingIndicator } from '../hooks'
import DateLabel from './date-label'
import EditMessageInput from './EditMessageInput'
import MessageActions from './message-actions'
import MessageReactions from './message-reactions'
import MessageStatus from './message-status'
import SenderName from './message-user-info/SenderName'
import UserChatAvatar from './message-user-info/UserChatAvatar'
import ReplyMessagePreview from './ReplyMessagePreview'

const ChatArea = ({ onReply, onEdit, onLoadMore, hasMore, isLoadingMore }: ExtendedChatAreaProps) => {
  const { selectedChatMessages, selectedChat } = useAppSelector((store) => store.chat)
  const { typingUsers } = useTypingIndicator()
  const { user } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  const seenMessagesRef = useRef<Set<string>>(new Set())
  const [editingMessage, setEditingMessage] = useState<Message | null>(null)
  const [seenMessagesCount, setSeenMessagesCount] = useState(0)
  const loadMoreTriggerRef = useRef<any>(null)

  // State for tracking if user is actively scrolling
  const [isScrolling, setIsScrolling] = useState<boolean>(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const {
    containerRef,
    handleScroll: originalHandleScroll,
    forceScrollToBottom,
    isUserScrolledUp,
    scrollToMessage,
    maintainScrollPosition,
  } = useChatScroll(selectedChat, selectedChatMessages, typingUsers)

  // Enhanced handleScroll function with scrolling detection
  const handleScroll = useCallback(() => {
    // Call the original scroll handler
    originalHandleScroll()

    // // Set scrolling state to true
    // setIsScrolling(true)

    // // Clear existing timeout
    // if (scrollTimeoutRef.current) {
    //   clearTimeout(scrollTimeoutRef.current)
    // }

    // // Set timeout to remove scrolling state after user stops scrolling
    // scrollTimeoutRef.current = setTimeout(() => {
    //   setIsScrolling(false)
    // }, 150) // Adjust delay as needed (150ms seems good for UX)
  }, [originalHandleScroll])

  // Intersection Observer for infinite scroll (load more)
  useEffect(() => {
    if (!loadMoreTriggerRef.current || !hasMore || isLoadingMore) return

    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onLoadMore(), {
      root: containerRef.current,
      rootMargin: '20px',
      threshold: 0.1,
    })

    observer.observe(loadMoreTriggerRef.current)
    return () => observer.disconnect()
  }, [hasMore, isLoadingMore, onLoadMore])

  // Maintain scroll position on load more
  useEffect(() => {
    isLoadingMore && maintainScrollPosition?.()
  }, [selectedChatMessages, isLoadingMore, maintainScrollPosition])

  useEffect(() => {
    const handleMessageStatusUpdated = (data: { messageId: string; userId: string; status: string }) => {
      dispatch(updateMessageStatus(data))
      // Force recalculation of unread count when status updates
      setSeenMessagesCount((prev) => prev + 1)
    }

    const handleMessagesRead = (data: { readerId: string; channelId?: string }) => {
      if (data.channelId && selectedChat?.type === 'channel' && selectedChat.id === data.channelId) {
        dispatch(markAllAsSeenBy({ readerId: data.readerId }))
        dispatch(markChatAsRead({ chatId: data.channelId, type: 'channel' }))
      } else if (!data.channelId && selectedChat?.type === 'dm') {
        dispatch(markAllAsSeenBy({ readerId: data.readerId }))
        dispatch(markChatAsRead({ chatId: selectedChat.id, type: 'dm' }))
      }
      // Force recalculation when messages are read
      setSeenMessagesCount((prev) => prev + 1)
    }

    socket.on('message-status-updated', handleMessageStatusUpdated)
    socket.on('messages-read', handleMessagesRead)

    return () => {
      socket.off('message-status-updated', handleMessageStatusUpdated)
      socket.off('messages-read', handleMessagesRead)
    }
  }, [selectedChat, dispatch])

  useEffect(() => {
    if (!selectedChatMessages || !user?.id) return

    // Find the latest message
    const lastSection = selectedChatMessages[selectedChatMessages.length - 1]
    const lastMessage = lastSection?.messages[lastSection.messages.length - 1]

    // Check if the latest message is from the current user
    if (lastMessage && lastMessage.sender_id === user.id) {
      forceScrollToBottom()
    }
  }, [selectedChatMessages, user?.id, forceScrollToBottom])

  // Intersection Observer for message visibility and read status
  useEffect(() => {
    if (!containerRef.current || !selectedChatMessages) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleMessageIds = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target.getAttribute('data-message-id'))
          .filter(Boolean) as string[]

        if (!visibleMessageIds.length) return

        const { messageIdsToMark, senderIds } = visibleMessageIds.reduce(
          (acc, messageId) => {
            const message = findMessageById(messageId)
            if (
              message &&
              message.sender_id !== user?.id &&
              !message.statuses?.some((s: Status) => s.user_id === user.id && s.status === 'seen') &&
              !seenMessagesRef.current.has(messageId)
            ) {
              acc.messageIdsToMark.push(messageId)
              seenMessagesRef.current.add(messageId)
              message.sender_id && acc.senderIds.add(message.sender_id)
            }
            return acc
          },
          { messageIdsToMark: [] as string[], senderIds: new Set<string>() },
        )

        if (messageIdsToMark.length > 0) {
          // Emit seen status
          senderIds.forEach((senderId) => {
            const senderMessageIds = messageIdsToMark.filter((id) => findMessageById(id)?.sender_id === senderId)
            if (senderMessageIds.length > 0) {
              socket.emit(SOCKET.Emitters.Message_Seen, {
                messageIds: senderMessageIds,
                userId: senderId,
              })
            }
          })

          // Update unread count
          if (selectedChat) {
            const chatKey = `${selectedChat.type}_${selectedChat.id}`
            const currentUnreadCount = Store.getState().chat.unreadCounts[chatKey] || 0
            if (currentUnreadCount > 0) {
              dispatch(
                markChatAsRead({
                  chatId: selectedChat.id,
                  type: selectedChat.type,
                }),
              )
            }
          }

          setSeenMessagesCount((prev) => prev + messageIdsToMark.length)
        }
      },
      { root: containerRef.current, threshold: 0.5, rootMargin: '0px' },
    )

    const messageElements = containerRef.current.querySelectorAll('[data-message-id]')
    messageElements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [selectedChatMessages, selectedChat?.id, user?.id])

  // Clear seen messages on chat change
  useEffect(() => {
    seenMessagesRef.current.clear()
    setSeenMessagesCount(0)
    setIsScrolling(false) 
  }, [selectedChat?.id])

  // Cleanup timeout on component unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  // Helper functions
  const findMessageById = useCallback(
    (messageId: string | number): Message | null => {
      const idAsString = String(messageId)
      for (const section of selectedChatMessages || []) {
        const found = section.messages.find((msg: Message) => String(msg.id) === idAsString)
        if (found) return found
      }
      return null
    },
    [selectedChatMessages],
  )

  const findParentMessage = useCallback(
    (parentId: string): Message | null => {
      for (const section of selectedChatMessages || []) {
        const foundMessage = section.messages.find((msg: Message) => msg.id === parentId)
        if (foundMessage) return foundMessage
      }
      return null
    },
    [selectedChatMessages],
  )

  const handleEditMessage = useCallback(
    (message: Message) => {
      setEditingMessage(message)
      onEdit(message)
    },
    [onEdit],
  )

  const handleCancelEdit = useCallback(() => {
    setEditingMessage(null)
    onEdit(null)
  }, [onEdit])

  const redirectToParentMes = useCallback(
    (parentMessage: Message | null) => {
      parentMessage?.id && scrollToMessage(String(parentMessage.id))
    },
    [scrollToMessage],
  )


  const sentMessagesCount = useMemo(() => {
    if (!user?.id || !selectedChatMessages) return 0
    return selectedChatMessages.reduce(
      (count, section) =>
        count +
        section.messages.filter(
          (message: Message) =>
            message.sender_id !== user.id && // Message is from someone else
            !seenMessagesRef.current.has(String(message.id)) && // Not in seen messages ref
            !message.statuses?.some((status) => status.user_id === user.id && status.status === 'seen'), // AND not marked as seen in status
        ).length,
      0,
    )
  }, [selectedChatMessages, user?.id, seenMessagesCount]) 

  const isMyChat = user.id == selectedChat.id && selectedChat?.type != Channel
  const isScrollActive = useScrollActive(containerRef, [selectedChatMessages])

  return (
    <div className="contact-chat">
      <div className="contact-talk-section custom-scrollbar">
        <div className={`${!isScrollActive ? 'contact-chat-end' : ''} contact-chat-sub`}>
          <ul className="chat-list custom-scrollbar" ref={containerRef} onScroll={handleScroll}>
            {!hasMore && (
              <li className="chat-date-description">
                <p>
                  {isMyChat
                    ? 'Store quick notes, files, and links for later and keep your personal tasks right at your fingertips'
                    : `This marks the start of your conversation ${selectedChat?.type === Channel ? 'in ' : 'with '} ${selectedChat?.name}`}
                </p>
              </li>
            )}

            {hasMore && (
              <li className="load-more-container" ref={loadMoreTriggerRef}>
                {isLoadingMore ? <span className="loader"></span> : <div className="load-more-trigger"></div>}
              </li>
            )}

            {selectedChatMessages?.map((section, index) => (
              <Fragment key={`section-${section.label}-${index}`}>
                <li
                  className={`chat-date-divider chat-menu position-sticky z-100 ${isScrolling ? '' : ''}`}
                  data-section-id={section?.label}
                >
                  <DateLabel
                    section={section}
                    containerRef={containerRef} 
                    forceScrollToBottom={forceScrollToBottom} 
                  />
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
                      key={`message-${message.id}-${section.label}-${msgIndex}`}
                      className={`chat-item-data flex-items-end ${message.isPinned ? 'message-pinned' : ''} ${groupWithPrevious ? '' : 'chat-content-list'}`}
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
                            <span className="chat-time">{format(new Date(message.created_at), 'HH:mm')}</span>
                          </Hint>
                        )}

                        <div className="chat-content">
                          {!groupWithPrevious && <SenderName message={message} isLastMessage={isLastMessage} />}

                          <div className={`chat-messages ${!parentMessage ? 'flex-between' : 'replied-message'}`}>
                            {isEditing ? (
                              <EditMessageInput
                                message={message}
                                onCancel={handleCancelEdit}
                                onSave={handleCancelEdit}
                              />
                            ) : (
                              <>
                                {renderMessageContent(message, user)}
                                {message.edited && <span className="edited-indicator">(edited)</span>}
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
                                {user?.id == message.sender_id && (
                                  <MessageStatus message={message} isLastMessage={isLastMessage} />
                                )}
                              </div>
                            )}
                          </div>
                          {message.reactions && message.reactions.length > 0 && (
                            <MessageReactions message={message} findMessageById={findMessageById} />
                          )}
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
              {sentMessagesCount > 0 && (
                <div className="unread-badge">
                  <span className="badge-btn" aria-label={`${sentMessagesCount} unread messages`}>
                    {sentMessagesCount > 9 ? '9+' : sentMessagesCount}
                  </span>
                </div>
              )}
              <SvgIcon iconId="tap-bottom-arrow" className="common-svg-md" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatArea
