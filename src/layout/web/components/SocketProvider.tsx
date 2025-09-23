import { ReactNode, useEffect } from 'react'
import { CHAT_CONSTANTS, SOCKET, STORAGE_KEYS } from '../../../constants'
import { socket } from '../../../services/socket-setup'
import { useAppSelector } from '../../../store/hooks'
import { getStorage } from '../../../utils'

interface SocketProviderProps {
  children: ReactNode
}

const SocketProvider = ({ children }: SocketProviderProps) => {
  const { user, token } = useAppSelector((store) => store.auth)
  const storage = getStorage()

  useEffect(() => {
    let heartbeatInterval: NodeJS.Timeout | null = null

    if (user && token) {
      if (!socket.connected) {
        socket.connect()
      }

      const handleConnect = () => {
        socket.emit(SOCKET.Emitters.Join_Room, user.id)
      }

      socket.on('connect', handleConnect)
      if (socket.connected) {
        handleConnect()
      }

      // Set up heartbeat for status updates
      if (socket.connected && user?.id) {
        heartbeatInterval = setInterval(() => {
          socket.emit(SOCKET.Emitters.Request_Status_Update)
        }, CHAT_CONSTANTS.USER_STATUS_HEARTBEAT) // Every 5 minutes
      }

      return () => {
        socket.off('connect', handleConnect)
        if (heartbeatInterval) {
          clearInterval(heartbeatInterval)
        }
      }
    }
    storage.removeItem(STORAGE_KEYS.ADDING_TEAM)
  }, [user, token, socket, storage])

  return <>{children}</>
}

export default SocketProvider
