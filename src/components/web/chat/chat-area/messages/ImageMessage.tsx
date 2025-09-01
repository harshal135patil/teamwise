import { FC } from 'react'
import MessageWrapper from './MessageWrapper'
import { BaseMessageProps } from '../../../../../types/common'
import { ImageBaseUrl } from '../../../../../constants'
import Renderer from '../../widgets/Renderer'

const ImageMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <div className="message-image">
        <img
          src={ImageBaseUrl+message.file_url}
          alt={message.file_name || 'image'}
          className="chat-media-image"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = '/placeholder-image.png'
          }}
        />
        {/* {message.content && <p className="image-caption">{message.content}</p>} */}
        {message.content && <Renderer value={message.content} />}
      </div>
    </MessageWrapper>
  )
}

export default ImageMessage