import React, { FC } from 'react'
import MessageWrapper from './MessageWrapper'
import { BaseMessageProps } from '../../../../../types/common'
import { formatFileSize, getFileIcon, getFileColor, safeJsonParse } from '../../../utils/custom-functions'
import { ImageBaseUrl } from '../../../../../constants'

const FileMessage: FC<BaseMessageProps> = (props) => {
    const { message } = props
    let fileName = message.file_name || message.content || 'Download file';

    if (message.metadata) {
        try {
            const metadataObj = safeJsonParse(message.metadata);
            if (metadataObj.original_filename) {
                fileName = metadataObj.original_filename;
            } else if (metadataObj.forwarded && metadataObj.original_filename) {
                fileName = metadataObj.original_filename;
            }
        } catch (error) {
            console.warn('Error parsing metadata:', error);
        }
    }

    const fileIcon = getFileIcon(message.file_type, fileName)
    const fileSize = message.file_size ? formatFileSize(message.file_size) : ''
    const fileColor = getFileColor(message.file_type, fileName)

    const handleFileClick = async (e: React.MouseEvent) => {
        if (!message.file_url) {
            e.preventDefault()
            console.warn('File URL not available')
            return
        }

        const fileUrl = ImageBaseUrl + message.file_url;
        try {
            const response = await fetch(fileUrl);
            if (!response.ok) {
                throw new Error('Failed to fetch file');
            }
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading file:', error);
            window.open(fileUrl, '_blank');
        }
    }

    return (
        <MessageWrapper {...props}>
            <div className="file-message-container">
                <div
                    className="slack-file-attachment"
                    onClick={handleFileClick}
                    style={{ cursor: message.file_url ? 'pointer' : 'default' }}
                >
                    <div
                        className="file-icon-container"
                        style={{
                            backgroundColor: `${fileColor}15`,
                            border: `1px solid ${fileColor}30`
                        }}
                    >
                        <span className="file-icon-emoji">{fileIcon}</span>
                    </div>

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