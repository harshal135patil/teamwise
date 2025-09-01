import { FC } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import { ExtendedChatItem } from '../../../../types'
import { extractTextWithMentions, getPlainTextFromMessage } from '../../../../utils'
import { CHAT_CONSTANTS } from '../../../../constants'

const ReplyMessagePreview: FC<{ parentMessage: any; onClick: () => void; message: any; isLastMessage: boolean }> = ({
  parentMessage,
  onClick,
  message,
  isLastMessage,
}) => {
  const { user } = useAppSelector((store) => store.auth)
  const isMe = user.id == parentMessage.sender_id

  // Use the proper function to extract text with mentions
  const getPreviewText = (content: string): string => {
    try {
      // First try to extract as Quill Delta with mentions
      const textWithMentions = extractTextWithMentions(content)
      if (textWithMentions && textWithMentions !== content) {
        return textWithMentions
      }

      // Fallback to plain text extraction
      return getPlainTextFromMessage(content)
    } catch (error) {
      console.error('Error extracting preview text:', error)
      // Final fallback - strip HTML tags
      return content.replace(/<[^>]*>/g, '').trim()
    }
  }

  const previewText = getPreviewText(parentMessage.content)
  const truncatedText = previewText.length > CHAT_CONSTANTS.Trim_Reply_Length
    ? `${previewText.substring(0, CHAT_CONSTANTS.Trim_Reply_Length)}...`
    : previewText

  return (
    <div className="reply-preview" onClick={onClick}>
      <div className="reply-line"></div>
      <div className="reply-content">
        <div className="reply-content-box">
          <SvgIcon iconId="replay-msg" className="common-svg-md reply-icon" />
          <span className="reply-sender">In reply to {isMe ? 'Yourself' : parentMessage.sender?.name}</span>
        </div>
        <div className="flex-between">
          <div className="common-flex">
            <span className="reply-text">{truncatedText}</span>
            {/* <span className='edit-text'>
              (Edited)
            </span> */}
          </div>
          <div className="common-flex gap-2">
            {/* <Hint label={format(new Date(message.created_at), "d MMMM 'at' hh.mm.ss a")}>
              <span className={isLastMessage ? 'visible-chat-time' : 'chat-time'}>
                {format(new Date(message.created_at), 'hh:mm a')}
              </span>
            </Hint> */}
            {message.isFavorite && <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="star" />}{' '}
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
