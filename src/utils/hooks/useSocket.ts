import { useEffect } from 'react'

export const useSocket = (socket: any, eventName: any, callback: any) => {
  useEffect(() => {
    if (!socket) return

    socket.on(eventName, callback)

    return () => {
      socket.off(eventName, callback) // clean up
    }
  }, [socket, eventName, callback])
}
