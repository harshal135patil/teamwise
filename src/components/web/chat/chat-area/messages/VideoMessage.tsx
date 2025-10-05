import { FC } from 'react'
import { ImageBaseUrl } from '../../../../../constants'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'
import { format } from 'date-fns'

const VideoMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon } = props

  return (
    // <MessageWrapper {...props}>
    <>
      <div className="message-video">
        <video
          controls
          className="chat-media-video"
          onError={() => console.warn('Video failed to load:', message.file_url)}
        >
          <source src={ImageBaseUrl + message?.file_url} type="video/mp4" />
          <source src={ImageBaseUrl + message?.file_url} type="video/webm" />
          <source src={ImageBaseUrl + message?.file_url} type="video/ogg" />
          Your browser does not support the video tag.
        </video>
        {message?.content ? (
          <Renderer value={message?.content} message={message} hideIcon={hideIcon} />
        ) : (
          !hideIcon && (
            <span className="visible-chat-time">
              {message?.created_at && format(new Date(message.created_at), 'hh:mm a')}
            </span>
          )
        )}
      </div>
      {/* </MessageWrapper> */}
    </>
  )
}

export default VideoMessage
