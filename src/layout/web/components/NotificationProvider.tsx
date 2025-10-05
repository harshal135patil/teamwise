import { useEffect, ReactNode } from 'react'
import { queries } from '../../../api'
import { NotificationService } from '../../../services/notification.service'
import { useAppDispatch } from '../../../store/hooks'
import { selectChat, setMutedChats } from '../../../store/slices/chatSlice'
import { ExtendedChatItem } from '../../../types'
import { useTabVisibility } from '../hooks/useTabVisibility'

interface NotificationProviderProps {
  children: ReactNode
}

const NotificationProvider = ({ children }: NotificationProviderProps) => {
  const dispatch = useAppDispatch()
  const { data: mutedChatsData } = queries.useGetMutedChats()

  useTabVisibility()

  // Initialize notification service
  useEffect(() => {
    if (typeof window !== 'undefined') {
      NotificationService.loadPreferences()
      NotificationService.initialize().catch((e) => console.error('Notification init error:', e))
    }
  }, [])

  // Initialize muted chats
  useEffect(() => {
    if (mutedChatsData) {
      dispatch(setMutedChats(mutedChatsData))
    }
  }, [mutedChatsData, dispatch])

  useEffect(() => {
    const handleSelectChat = (event: Event) => {
      const customEvent = event as CustomEvent<{ currentSelectedChat: ExtendedChatItem }>
      const chat = customEvent.detail.currentSelectedChat
      if (chat) {
        console.log('Received selectChat event with chat:', chat) // Debug log
        dispatch(selectChat(chat))
        // Stop highlighting when user selects a chat
        NotificationService.stopTabHighlight()
      } else {
        console.warn('No chat provided in selectChat event') // Debug log
      }
    }

    window.addEventListener('selectChat', handleSelectChat)
    return () => {
      window.removeEventListener('selectChat', handleSelectChat)
    }
  }, [dispatch])

  return <>{children}</>
}

export default NotificationProvider
