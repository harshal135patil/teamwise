import { format } from 'date-fns'
import { FC, memo } from 'react'
import { ImageBaseUrl } from '../../../../../constants'
import { MessageTypeProps } from '../../../../../types/common'

const AudioMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideIcon } = props

  return (
    <>
      <div className="message-audio">
        <audio controls className="chat-media-audio">
          <source src={ImageBaseUrl + message.file_url} type="audio/mpeg" />
          <source src={ImageBaseUrl + message.file_url} type="audio/wav" />
          <source src={ImageBaseUrl + message.file_url} type="audio/ogg" />
          Your browser does not support the audio element.
        </audio>
        {!hideIcon && (
          <span className="visible-chat-time">
            {message?.created_at && format(new Date(message.created_at), 'hh:mm a')}
          </span>
        )}
      </div>
    </>
  )
})

export default AudioMessage
