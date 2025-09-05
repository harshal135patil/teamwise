import { FC } from 'react'
import { MessageType } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import { useAppSelector } from '../../../../store/hooks'
import { ExtendedChatItem } from '../../../../types'
import { extractTextWithMentions, getPlainTextFromMessage } from '../../../../utils'
import { getFileName } from '../../utils/custom-functions'

interface ReplyMessagePreviewProps {
  parentMessage: any
  onClick: () => void
  message: any
  isLastMessage: boolean
}

const ReplyMessagePreview: FC<ReplyMessagePreviewProps> = ({ parentMessage, onClick, message, isLastMessage }) => {
  const { user } = useAppSelector((store) => store.auth)
  const isMe = user.id == parentMessage.sender_id

  // Get the appropriate preview based on message type
  const renderPreviewContent = () => {
    const messageType = parentMessage.message_type as MessageType
    const fileName = getFileName(parentMessage)

    // Handle messages without content (files, media, etc.)
    if (!parentMessage.content) {
      switch (messageType) {
        case MessageType.File:
        case MessageType.Document:
          return (
            <div className="media-preview file-preview">
              <div className="file-name-header">{fileName || 'File'}</div>
              <div className="file-preview-content">
                <SvgIcon iconId="file" className="common-svg-md file-icon" />
              </div>
            </div>
          )

        case MessageType.Image:
          return (
            <div className="media-preview image-preview">
              {fileName && <div className="file-name-header">{fileName}</div>}
              <div className="image-preview-content">
                <Image
                  height={50}
                  src={parentMessage.file_url}
                  alt="Image preview"
                  className="thumbnail-img"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    target.nextElementSibling?.classList.remove('hidden')
                  }}
                />
                <div className="fallback-icon hidden">
                  <SvgIcon iconId="image" className="common-svg-md" />
                </div>
              </div>
            </div>
          )

        case MessageType.Video:
          return (
            <div className="media-preview video-preview">
              {fileName && <div className="file-name-header">{fileName}</div>}
              <div className="video-preview-content">
                <div className="video-thumbnail">
                  <SvgIcon iconId="play" className="common-svg-md play-icon" />
                  {parentMessage.file_url && (
                    <Image
                      src={parentMessage.file_url}
                      alt="Video preview"
                      className="thumbnail-img"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )

        case MessageType.Audio:
        case MessageType.Voice:
          return (
            <div className="media-preview audio-preview">
              {fileName && <div className="file-name-header">{fileName}</div>}
            </div>
          )

        case MessageType.Location:
          return (
            <div className="media-preview location-preview">
              <div className="location-preview-content">
                <span className="media-caption">Location shared</span>
              </div>
            </div>
          )

        case MessageType.Contact:
          return (
            <div className="media-preview contact-preview">
              <div className="contact-preview-content">
                <span className="media-caption">Contact shared</span>
              </div>
            </div>
          )

        case MessageType.Sticker:
          return (
            <div className="media-preview sticker-preview">
              <div className="sticker-preview-content">
                {parentMessage.file_url ? (
                  <Image height={50} src={parentMessage.file_url} alt="Sticker" className="sticker-img" />
                ) : (
                  <SvgIcon iconId="sticker" className="common-svg-md sticker-icon" />
                )}
                <span className="media-caption">Sticker</span>
              </div>
            </div>
          )

        case MessageType.Gif:
          return (
            <div className="media-preview gif-preview">
              {fileName && <div className="file-name-header">{fileName}</div>}
              <div className="gif-preview-content">
                {parentMessage.file_url ? (
                  <Image height={50} src={parentMessage.file_url} alt="GIF" className="gif-img" />
                ) : (
                  <SvgIcon iconId="gif" className="common-svg-md gif-icon" />
                )}
              </div>
            </div>
          )

        case MessageType.Poll:
          return (
            <div className="media-preview poll-preview">
              <div className="poll-preview-content">
                <SvgIcon iconId="poll" className="common-svg-md poll-icon" />
              </div>
            </div>
          )

        case MessageType.Form:
          return (
            <div className="media-preview form-preview">
              <div className="form-preview-content">
                <SvgIcon iconId="form" className="common-svg-md form-icon" />
              </div>
            </div>
          )

        case MessageType.System:
          return (
            <div className="media-preview system-preview">
              <div className="system-preview-content">
                <SvgIcon iconId="system" className="common-svg-md system-icon" />
              </div>
            </div>
          )

        case MessageType.Call:
          return (
            <div className="media-preview call-preview">
              <div className="call-preview-content">
                <SvgIcon iconId="call" className="common-svg-md call-icon" />
              </div>
            </div>
          )

        case MessageType.Link:
          return (
            <div className="media-preview link-preview">
              <div className="link-preview-content">
                <SvgIcon iconId="link" className="common-svg-md link-icon" />
              </div>
            </div>
          )

        case MessageType.Reminder:
          return (
            <div className="media-preview reminder-preview">
              <div className="reminder-preview-content">
                <SvgIcon iconId="reminder" className="common-svg-md reminder-icon" />
              </div>
            </div>
          )

        default:
          return (
            <div className="media-preview default-preview">
              {fileName && <div className="file-name-header">{fileName}</div>}
              <div className="default-preview-content">
                <SvgIcon iconId="file" className="common-svg-md default-icon" />
              </div>
            </div>
          )
      }
    }

    // For text messages
    try {
      const textWithMentions = extractTextWithMentions(parentMessage.content)
      if (textWithMentions && textWithMentions !== parentMessage.content) {
        return <span className="reply-text">{textWithMentions}</span>
      }

      const plainText = getPlainTextFromMessage(parentMessage.content)
      return <span className="reply-text">{plainText}</span>
    } catch (error) {
      console.error('Error extracting preview text:', error)
      return <span className="reply-text">Message</span>
    }
  }

  return (
    <div className="reply-preview" onClick={onClick}>
      <div className="reply-line"></div>
      <div className="reply-content">
        <div className="reply-content-box">
          <SvgIcon iconId="replay-msg" className="common-svg-md reply-icon" />
          <span className="reply-sender">In reply to {isMe ? 'Yourself' : parentMessage.sender?.name}</span>
        </div>
        <div className="flex-between">
          <div className="common-flex">{renderPreviewContent()}</div>
          <div className="common-flex gap-2">
            {message.isFavorite && (
              <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="star" />
            )}{' '}
            {isLastMessage && user?.id == message.sender_id && (
              <div className="d-flex gap-2">
                {message.statuses?.some((s: ExtendedChatItem) => s.status === 'seen') ? (
                  <div className="letter-box-light">R</div>
                ) : message.statuses?.some((s: ExtendedChatItem) => s.status === 'delivered') ? (
                  <div className="letter-box-secondary">D</div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReplyMessagePreview
