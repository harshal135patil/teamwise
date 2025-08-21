import { useEffect, useRef } from 'react'
import { socket } from '../../../../services/socket-setup'
import { SOCKET } from '../../../../constants'

const useAwayDetector = (userId: string | null) => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isAwayRef = useRef<boolean>(false)

  useEffect(() => {
    if (!userId) return

    const resetTimer = () => {
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // If user was away, set them back to online
      if (isAwayRef.current) {
        isAwayRef.current = false
        socket.emit(SOCKET.Emitters.Set_Online)
      }

      // Set new timeout for 5 minutes (300000 ms)
      timeoutRef.current = setTimeout(() => {
        isAwayRef.current = true
        socket.emit(SOCKET.Emitters.Set_Away)
      }, 300000) // 5 minutes
    }

    const events: Array<keyof DocumentEventMap> = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ]

    // Add event listeners
    events.forEach((event) => {
      document.addEventListener(event, resetTimer, true)
    })

    // Initialize timer
    resetTimer()

    return () => {
      // Cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      events.forEach((event) => {
        document.removeEventListener(event, resetTimer, true)
      })
    }
  }, [userId])
}

export default useAwayDetector
