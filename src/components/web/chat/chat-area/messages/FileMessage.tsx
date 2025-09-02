import React from 'react'
import MessageWrapper from './MessageWrapper'
import { BaseMessageProps } from '../../../../../types/common'
import { formatFileSize, getFileIcon, getFileColor } from '../../../utils/custom-functions'
import { ImageBaseUrl } from '../../../../../constants'

const FileMessage: React.FC<BaseMessageProps> = (props) => {
    const { message } = props

    const fileIcon = getFileIcon(message.file_type, message.file_name)
    const fileName = message.file_name || message.content || 'Download file'
    const fileSize = message.file_size ? formatFileSize(message.file_size) : ''
    const fileColor = getFileColor(message.file_type, message.file_name)

    const handleFileClick = (e: React.MouseEvent) => {
        if (!message.file_url) {
            e.preventDefault()
            console.warn('File URL not available')
            return
        }
        // Open file in new tab
        window.open(ImageBaseUrl + message.file_url, '_blank')
    }

    return (
        <MessageWrapper {...props}>
            <div className="file-message-container">
                <div
                    className="slack-file-attachment"
                    onClick={handleFileClick}
                    style={{ cursor: message.file_url ? 'pointer' : 'default' }}
                >
                    {/* File icon with colored background */}
                    <div
                        className="file-icon-container"
                        style={{
                            backgroundColor: `${fileColor}15`,
                            border: `1px solid ${fileColor}30`
                        }}
                    >
                        <span className="file-icon-emoji">{fileIcon}</span>
                    </div>

                    {/* File info */}
                    <div className="file-info-section">
                        <div className="file-name-row">
                            <span className="file-name-text">{fileName}</span>
                        </div>
                        {fileSize && (
                            <div className="file-size-text">
                                {fileSize}
                            </div>
                        )}
                        <div className="file-download-hint">
                            Click to download
                        </div>
                    </div>

                    {/* Download indicator */}
                    <div className="download-indicator">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7,10 12,15 17,10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                    </div>
                </div>
            </div>
        </MessageWrapper>
    )
}

export default FileMessage