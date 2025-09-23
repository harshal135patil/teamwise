import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getToken } from '..'
import { SOCKET } from '../../constants'
import { socket } from '../../services/socket-setup'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { logout } from '../../store/slices/authSlice'
import Store from '../../store/store'
import { ID } from '../../types/common'

const useAccountSockets = () => {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((store) => store.auth)
  const { selectedChatMessages, selectedChat } = useAppSelector((store) => store.chat)
  const { team } = useAppSelector((store) => store.team)
  const queryClient = useQueryClient()
  const token = getToken()

  useEffect(() => {
    if (!user) return

    const handleAccountDeactivation = (data: { team_id: ID }) => {
      if (team.id == data?.team_id) {
        Store.dispatch(logout())
      }
    }
    const handlePasswordUpdate = (data: { token: string }) => {
      if (data?.token.split(' ')[1] != token) {
        Store.dispatch(logout())
      }
    }

    socket.on(SOCKET.Listeners.Account_Deactivated, handleAccountDeactivation)
    socket.on(SOCKET.Listeners.Password_Updated, handlePasswordUpdate)

    return () => {
      socket.on(SOCKET.Listeners.Account_Deactivated, handleAccountDeactivation)
      socket.on(SOCKET.Listeners.Password_Updated, handlePasswordUpdate)
    }
  }, [dispatch, user, selectedChatMessages, selectedChat, queryClient])
}

export default useAccountSockets
