import { FC, memo, useCallback } from 'react'
import { ImageBaseUrl } from '../../../../../constants'
import { MessageTypeProps } from '../../../../../types/common'
import { format } from 'date-fns'

const AudioMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideIcon } = props

  const handleAudioError = useCallback(() => {
    console.warn('Audio failed to load:', message.file_url)
  }, [message.file_url])

  return (
    // <MessageWrapper {...props}>
    <>
      <div className="message-audio">
        <audio controls className="chat-media-audio" onError={handleAudioError}>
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
        {/* {message.content && <Renderer value={message.content} message={message} />} */}
      </div>
    </>
    // </MessageWrapper>
  )
})

export default AudioMessage
