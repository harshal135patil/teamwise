import { useCallback, useEffect, useRef, useState } from 'react'
import { Channel, DM } from '../../../../constants'
import { ChatItem, ScrollMessageSection, ScrollTypingUser, UseScrollManagerReturn } from '../../../../types'

const useChatScroll = (
  selectedChat: ChatItem | null,
  messages: ScrollMessageSection[] | null,
  typingUsers: ScrollTypingUser[],
): UseScrollManagerReturn & { maintainScrollPosition: () => void } => {
  const containerRef = useRef<any>(null)
  const scrollPositions = useRef<Map<string, number>>(new Map())
  const [isUserScrolledUp, setIsUserScrolledUp] = useState<boolean>(false)
  const [shouldAutoScroll, setShouldAutoScroll] = useState<boolean>(true)
  const lastMessageCount = useRef<number>(0)
  const previousScrollHeight = useRef<number>(0)
  const isLoadingOlderMessages = useRef<boolean>(false)

  const getChatId = useCallback((chat: ChatItem | null): string | null => {
    if (!chat) return null
    return chat.type === Channel ? `${Channel}_${chat.id}` : `${DM}_${chat.id}`
  }, [])

  const isNearBottom = useCallback((container: HTMLElement | null, threshold: number = 100): boolean => {
    if (!container) return true
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold
  }, [])

  const isNearTop = useCallback((container: HTMLElement | null, threshold: number = 100): boolean => {
    if (!container) return false
    return container.scrollTop < threshold
  }, [])

  const maintainScrollPosition = useCallback(() => {
    if (!containerRef.current || !isLoadingOlderMessages.current) return

    const container = containerRef.current
    const currentScrollHeight = container.scrollHeight
    const heightDifference = currentScrollHeight - previousScrollHeight.current

    if (heightDifference > 0) {
      // Adjust scroll position to maintain visual position when older messages are loaded
      const newScrollTop = container.scrollTop + heightDifference
      container.scrollTop = newScrollTop
      console.log(`📍 Maintained scroll position: ${container.scrollTop} (added ${heightDifference}px)`)
    }

    previousScrollHeight.current = currentScrollHeight
    isLoadingOlderMessages.current = false
  }, [])

  const scrollToMessage = useCallback((messageId: string) => {
    if (!containerRef.current) return

    const messageElement = containerRef.current.querySelector(`[data-message-id="${messageId}"]`)
    if (messageElement) {
      const scrollPosition = messageElement.offsetTop - 100

      containerRef.current.scrollTo({
        top: scrollPosition,
        behavior: 'smooth',
      })

      const chatContent = messageElement.querySelector('.chat-messages')
      if (chatContent) {
        chatContent.classList.add('highlight-message')
        setTimeout(() => {
          chatContent.classList.remove('highlight-message')
        }, 1000)
      }
    }
  }, [])

  const saveScrollPosition = useCallback((): void => {
    const chatId = getChatId(selectedChat)
    if (chatId && containerRef.current) {
      scrollPositions.current.set(chatId, containerRef.current.scrollTop)
    }
  }, [selectedChat, getChatId])

  const scrollToBottom = useCallback((): void => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
      setIsUserScrolledUp(false)
      setShouldAutoScroll(true)
    }
  }, [])

  const restoreScrollPosition = useCallback((): void => {
    const chatId = getChatId(selectedChat)
    if (chatId && containerRef.current) {
      const savedPosition = scrollPositions.current.get(chatId)
      if (savedPosition !== undefined) {
        requestAnimationFrame(() => {
          if (containerRef.current) {
            containerRef.current.scrollTop = savedPosition
            setIsUserScrolledUp(!isNearBottom(containerRef.current))
            setShouldAutoScroll(isNearBottom(containerRef.current))
          }
        })
      } else {
        requestAnimationFrame(() => {
          scrollToBottom()
        })
      }
    }
  }, [selectedChat, getChatId, isNearBottom, scrollToBottom])

  const handleScroll = useCallback((): void => {
    if (!containerRef.current) return

    const container = containerRef.current
    const nearBottom = isNearBottom(container)
    const nearTop = isNearTop(container)

    setIsUserScrolledUp(!nearBottom)
    setShouldAutoScroll(nearBottom)
    saveScrollPosition()

    // Update scroll height reference
    previousScrollHeight.current = container.scrollHeight

    // Detect when user is near top for loading older messages
    if (nearTop && !isLoadingOlderMessages.current) {
      isLoadingOlderMessages.current = true
    }
  }, [isNearBottom, isNearTop, saveScrollPosition])

  const forceScrollToBottom = useCallback((): void => {
    setShouldAutoScroll(true)
    requestAnimationFrame(() => {
      scrollToBottom()
    })
  }, [scrollToBottom])

  // Mark that we're about to load older messages
  const prepareForOlderMessages = useCallback(() => {
    if (containerRef.current) {
      isLoadingOlderMessages.current = true
      previousScrollHeight.current = containerRef.current.scrollHeight
    }
  }, [])

  useEffect(() => {
    if (selectedChat) {
      restoreScrollPosition()
      lastMessageCount.current = messages?.reduce((total, section) => total + section.messages.length, 0) || 0
      previousScrollHeight.current = containerRef.current?.scrollHeight || 0
    }
  }, [selectedChat?.id, restoreScrollPosition, messages])

  useEffect(() => {
    if (!messages) return

    const currentMessageCount = messages.reduce((total, section) => total + section.messages.length, 0)
    const hasNewMessages = currentMessageCount > lastMessageCount.current

    // Only auto-scroll if we're at the bottom and there are truly new messages (not older ones)
    if (hasNewMessages && shouldAutoScroll && !isLoadingOlderMessages.current) {
      requestAnimationFrame(() => {
        scrollToBottom()
      })
    } else if (hasNewMessages && isLoadingOlderMessages.current) {
      // Older messages loaded, maintain position
      requestAnimationFrame(() => {
        maintainScrollPosition()
      })
    }

    lastMessageCount.current = currentMessageCount
  }, [messages, shouldAutoScroll, scrollToBottom, maintainScrollPosition])

  useEffect(() => {
    if (typingUsers?.length > 0 && shouldAutoScroll) {
      requestAnimationFrame(() => {
        scrollToBottom()
      })
    }
  }, [typingUsers, shouldAutoScroll, scrollToBottom])

  useEffect(() => {
    return () => {
      saveScrollPosition()
    }
  }, [saveScrollPosition])

  return {
    containerRef,
    isUserScrolledUp,
    shouldAutoScroll,
    handleScroll,
    scrollToBottom,
    forceScrollToBottom,
    saveScrollPosition,
    restoreScrollPosition,
    scrollToMessage,
    maintainScrollPosition,
    prepareForOlderMessages, // New method to prepare for loading older messages
  }
}

export default useChatScroll
