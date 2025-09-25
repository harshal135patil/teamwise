import { FC, ReactNode } from 'react'
import { ExtendedChatItem } from '../../types'
import { SvgIcon } from '../icons'

interface ThreadPreviewProps {
  onClick?: () => void
  children: ReactNode
  showHeaderIcon?: boolean
  headerText?: string
  headerIconId?: string
  className?: string
  // Optional props for message status and favorite functionality
  message?: {
    isFavorite?: boolean
    statuses?: ExtendedChatItem[]
    sender_id?: string
    isPinned?: boolean
  }
  isLastMessage?: boolean
  currentUserId?: string
}

const ThreadPreview: FC<ThreadPreviewProps> = ({
  onClick,
  children,
  showHeaderIcon = true,
  headerText,
  headerIconId = 'replay-msg',
  className = '',
  message,
  isLastMessage = false,
  currentUserId,
}) => {
  const showStatus = isLastMessage && currentUserId && message?.sender_id === currentUserId

  return (
    <div className={`reply-preview ${className}`} onClick={onClick}>
      <div className="reply-content">
        {showHeaderIcon && (
          <div className="reply-content-box">
            <SvgIcon iconId={headerIconId} className="common-svg-md reply-icon" />
            {headerText && <span className="reply-sender">{headerText}</span>}
          </div>
        )}
        <div className="flex-between">
          <div className="common-flex">{children}</div>
          {(message?.isFavorite || showStatus) && (
            <div className="common-flex gap-2">
              {message?.isPinned && (
                <div className="chat-content-pinned">
                  <SvgIcon iconId="pin" className="common-svg-hw-btn" />
                </div>
              )}
              {message?.isFavorite && (
                <SvgIcon className={`common-svg-hw-btn ${message.isFavorite ? 'star-svg' : ''}`} iconId="star" />
              )}
              {/* {showStatus && (
                <div className="d-flex gap-2">
                  {message?.statuses?.some((s: ExtendedChatItem) => s.status === 'seen') ? (
                    <div className="letter-box-light">R</div>
                  ) : message?.statuses?.some((s: ExtendedChatItem) => s.status === 'delivered') ? (
                    <div className="letter-box-secondary">D</div>
                  ) : null}
                </div>
              )} */}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ThreadPreview
