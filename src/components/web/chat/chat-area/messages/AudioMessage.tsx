import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import MessageWrapper from './MessageWrapper'

const AudioMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <div className="message-audio">
        <audio
          controls
          className="chat-media-audio"
          onError={() => console.warn('Audio failed to load:', message.file_url)}
        >
          <source src={message.file_url} type="audio/mpeg" />
          <source src={message.file_url} type="audio/wav" />
          <source src={message.file_url} type="audio/ogg" />
          Your browser does not support the audio element.
        </audio>
        {message.content && <p className="audio-caption">{message.content}</p>}
      </div>
    </MessageWrapper>
  )
}

export default AudioMessage
