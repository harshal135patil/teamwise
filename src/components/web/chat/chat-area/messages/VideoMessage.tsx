import { FC } from 'react'
import { ImageBaseUrl } from '../../../../../constants'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'
import { format } from 'date-fns'
import { SvgIcon } from '../../../../../shared/icons'
import MessageReactions from '../message-reactions'

const VideoMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon, findMessageById } = props

  return (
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
          <Renderer value={message?.content} message={message} hideIcon={hideIcon} findMessageById={findMessageById} />
        ) : (
          !hideIcon && (
            <>
              <div className="chat-pinned-box">
                {message?.isPinned && (
                  <div className="chat-content-pinned">
                    <SvgIcon iconId="pin-1" className="common-svg-hw-btn" />
                  </div>
                )}
                {message?.isFavorite && (
                  <SvgIcon className={`common-svg-hw-btn ${message?.isFavorite ? 'star-svg' : ''}`} iconId="star" />
                )}
                <span className="visible-chat-time">
                  {message?.created_at && format(new Date(message.created_at), 'hh:mm a')}
                </span>
              </div>
              {message?.reactions?.length > 0 && (
                <MessageReactions message={message} findMessageById={findMessageById} />
              )}
            </>
          )
        )}
      </div>
    </>
  )
}

export default VideoMessage
