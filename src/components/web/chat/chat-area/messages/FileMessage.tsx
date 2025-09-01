import React from 'react'
import MessageWrapper from './MessageWrapper'
import { BaseMessageProps } from '../../../../../types/common'
import { formatFileSize, getFileIcon } from '../../../utils/custom-functions'
import { ImageBaseUrl } from '../../../../../constants'

const FileMessage: React.FC<BaseMessageProps> = (props) => {
    const { message } = props

    const fileIcon = getFileIcon(message.file_type, message.file_name)
    const fileName = message.file_name || message.content || 'Download file'
    const fileSize = message.file_size ? ` (${formatFileSize(message.file_size)})` : ''

    return (
        <MessageWrapper {...props}>
            <div className="message-file">
                <a
                    href={ImageBaseUrl+message.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chat-file-link"
                    onClick={(e) => {
                        if (!message.file_url) {
                            e.preventDefault()
                            console.warn('File URL not available')
                        }
                    }}
                >
                    <span className="file-icon">{fileIcon}</span>
                    <span className="file-info">
                        <span className="file-name">{fileName}</span>
                        {fileSize && <span className="file-size">{fileSize}</span>}
                    </span>
                </a>
            </div>
        </MessageWrapper>
    )
}

export default FileMessage