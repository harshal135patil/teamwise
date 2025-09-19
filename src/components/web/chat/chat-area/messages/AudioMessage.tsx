import { FC, memo, useCallback } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import MessageWrapper from './MessageWrapper'
import { ImageBaseUrl } from '../../../../../constants'
import Renderer from '../../widgets/Renderer'

const AudioMessage: FC<BaseMessageProps> = memo((props) => {
  const { message } = props

  const handleAudioError = useCallback(() => {
    console.warn('Audio failed to load:', message.file_url)
  }, [message.file_url])

  return (
    <MessageWrapper {...props}>
      <div className="message-audio">
        <audio
          controls
          className="chat-media-audio"
          onError={handleAudioError}
        >
          <source src={ImageBaseUrl + message.file_url} type="audio/mpeg" />
          <source src={ImageBaseUrl + message.file_url} type="audio/wav" />
          <source src={ImageBaseUrl + message.file_url} type="audio/ogg" />
          Your browser does not support the audio element.
        </audio>
        {message.content && <Renderer value={message.content} message={message} />}
      </div>
    </MessageWrapper>
  )
})

export default AudioMessage
