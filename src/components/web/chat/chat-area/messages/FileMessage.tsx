import { format } from 'date-fns'
import { FC, MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { SvgIcon } from '../../../../../shared/icons'
import { MessageTypeProps } from '../../../../../types/common'
import { downloadFile, formatFileSize, getFileIcon, getMetadata } from '../../../utils/custom-functions'
import MessageReactions from '../message-reactions'

const FileMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon, findMessageById } = props
  const { t } = useTranslation()
  let fileName:any = message?.file_name || message?.content || 'Download file'

  if (message.metadata) {
    try {
      const metadataObj = getMetadata(message)
      if (metadataObj && metadataObj.original_filename) {
        fileName = metadataObj?.original_filename
      } else if (metadataObj && metadataObj.forwarded && metadataObj.original_filename) {
        fileName = metadataObj.original_filename
      }
    } catch (error) {
      console.warn('Error parsing metadata:', error)
    }
  }

  const fileIcon = message.file_type ? getFileIcon(message.file_type, fileName) : null
  const fileSize = message.file_size ? formatFileSize(message.file_size) : ''

  const handleFileClick = async (e: MouseEvent) => {
    e.preventDefault()
    if (message.file_url && message.file_type) await downloadFile(message.file_url, fileName, message.file_type)
  }

  return (
    <div className="file-aligns">
      <div className="file-message-container">
        <div className={`file-attachment ${message.file_url ? 'pointer' : 'default'}`} onClick={handleFileClick}>
          <div className="file-icon-container">
            <span className="file-icon-emoji">{fileIcon}</span>
          </div>

          <div className="file-info-section">
            <div className="file-name-row">
              <span className="file-name-text">{fileName}</span>
            </div>
            {fileSize && <div className="file-size-text">{fileSize}</div>}
            <div className="file-download-hint">{t('click_to_download')}</div>
          </div>

          <div className="download-indicator">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7,10 12,15 17,10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </div>
        </div>
      </div>
      {!hideIcon && (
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
          {message?.reactions?.length > 0 && <MessageReactions message={message} findMessageById={findMessageById} />}
        </>
      )}
    </div>
  )
}

export default FileMessage
