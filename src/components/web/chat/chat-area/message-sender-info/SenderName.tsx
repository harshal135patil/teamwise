import { DM } from '../../../../../constants'
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks'
import { addNewChat, selectChat } from '../../../../../store/slices/chatSlice'
import { Message } from '../../../../../types/common'

import { ExtendedChatItem } from '../../../../../types'

interface SenderNameProps {
  message: Message
  isLastMessage?: boolean
  customSenderName?: string // optional if not always passed
}

const SenderName = ({ message, customSenderName }: SenderNameProps) => {
  const dispatch = useAppDispatch()
  const { allChats, selectedChat } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)

  const redirectToChat = (message: Message) => {
    const sender = message.sender
    if (!message.channel_id) return
    const foundChat = allChats.find((chat) => chat.id == sender.id)
    if (foundChat) {
      dispatch(selectChat(foundChat))
    } else {
      const newChat: ExtendedChatItem = {
        type: DM,
        id: sender.id,
        name: sender.name,
        email: sender.email,
        avatar: sender.avatar,
        profile_color: sender.profile_color,
        latest_message_at: null,
        pinned: false,
        last_message: null,
      }
      dispatch(addNewChat(newChat))
      dispatch(selectChat(newChat))
    }
  }

  const senderName = message?.sender_id === user?.id ? 'Me' : message?.sender?.name
  return (
    <>
      {selectedChat?.type !== DM && message?.sender_id !== user?.id && (
        <span className="message-title" onClick={() => redirectToChat(message)}>
          {customSenderName || senderName}
        </span>
      )}
      {/* // <Hint label={format(new Date(message.created_at), "d MMMM 'at' hh.mm.ss a")}> */}
      {/* <span className="visible-chat-time">{format(new Date(message.created_at), 'HH:mm')}</span> */}
      {/* // </Hint> */}
    </>
  )
}

export default SenderName
