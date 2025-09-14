import { useEffect, ReactNode } from 'react'
import { queries } from '../../../api'
import { NotificationService } from '../../../services/notification.service'
import { useAppDispatch } from '../../../store/hooks'
import { setMutedChats } from '../../../store/slices/chatSlice'

interface NotificationProviderProps {
  children: ReactNode
}

const NotificationProvider = ({ children }: NotificationProviderProps) => {
  const dispatch = useAppDispatch()
  const { data: mutedChatsData } = queries.useGetMutedChats()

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

  return <>{children}</>
}

export default NotificationProvider
