import { format } from 'date-fns'
import { FC } from 'react'
import { mutations } from '../../../../api'
import { SvgIcon } from '../../../../shared/icons'
import { Message } from '../../../../types/common'
import { SenderName } from '../../chat/chat-area/message-sender-info'
import PinFavRenderer from '../../chat/chat-area/messages/PinFavRenderer'
import ChatAvatar from '../../../../shared/image/ChatAvatar'

interface PinMessageProps {
  message: Message
}

const PinMessage: FC<PinMessageProps> = ({ message }) => {
  const { mutate: pinMessage, } = mutations.usePinMessage()
  const { mutate: unpinMessage, } = mutations.useUnpinMessage()

  const pinUnpinMessage = () => {
    if (!message?.id) return
    if (message.isPinned) {
      unpinMessage({ message_id: message?.id })
    } else {
      pinMessage({ message_id: message?.id })
    }
  }

  // const pinUnpinMessage = () => {
  //   if (!message?.id || isPinning || isUnpinning) return

  //   if (message.isPinned) {
  //     unpinMessage(
  //       { message_id: message?.id },
  //       {
  //         onSuccess: () => {
  //           onPinUpdate(message.id, false)
  //         },
  //         onError: (error) => {
  //           console.error('Failed to unpin message:', error)
  //         },
  //       },
  //     )
  //   } else {
  //     pinMessage(
  //       { message_id: message?.id },
  //       {
  //         onSuccess: () => {
  //           onPinUpdate(message.id, true)
  //         },
  //         onError: (error) => {
  //           console.error('Failed to pin message:', error)
  //         },
  //       },
  //     )
  //   }
  // }

  return (
    <div className="pin-message">
      <div className='pin-message-img'>
        <div>
          <ChatAvatar data={message?.sender} name={message?.sender} customClass="avtar-md" />
        </div>
        <div className=''>
          <SenderName message={message} />
          <span className="chat-time">{format(new Date(message?.created_at), 'HH:mm')}</span>
        </div>
      </div>
      <div className='pin-message-icon'>
        <SvgIcon iconId="pin" className="common-svg-hw-btn" onClick={pinUnpinMessage} />
      </div>
      <div>
        <PinFavRenderer message={message} />
      </div>
    </div>
  )
}

export default PinMessage
