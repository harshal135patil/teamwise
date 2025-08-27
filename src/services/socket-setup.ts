import { io } from 'socket.io-client'

export const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false,
  // transports: ['websocket', 'polling'], // Explicitly set transports
  transports: ['polling'],
  reconnectionAttempts: 5, // Limit reconnection attempts
  reconnectionDelay: 1000, // Delay between reconnections
  // withCredentials: true,

  reconnectionDelayMax: 5000,
  timeout: 20000,
  //For production
  forceNew: true,
  upgrade: true,
  rememberUpgrade: false,
})
