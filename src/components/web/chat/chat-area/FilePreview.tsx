import React from 'react';
import { formatFileSize, getFileIcon } from '../../utils/custom-functions';

interface FilePreviewProps {
    files: File[];
    onRemoveFile: (index: number) => void;
}

// Check if file is an image for preview
const isImage = (file: File): boolean => {
    return file.type.startsWith('image/');
};

const FilePreview: React.FC<FilePreviewProps> = ({ files, onRemoveFile }) => {
    if (files.length === 0) return null;

    return (
        <div className="file-preview-container" style={{
            padding: '12px',
            borderTop: '1px solid #e1e5e9',
            backgroundColor: '#f8f9fa'
        }}>
            <div className="file-preview-header" style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '8px',
                color: '#1d1c1d'
            }}>
                {files.length} file{files.length > 1 ? 's' : ''} selected
            </div>

            <div className="file-preview-list" style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
            }}>
                {files.map((file, index) => (
                    <div
                        key={`${file.name}-${index}`}
                        className="file-preview-item"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '8px 12px',
                            backgroundColor: 'white',
                            border: '1px solid #e1e5e9',
                            borderRadius: '6px',
                            gap: '12px'
                        }}
                    >
                        {/* File icon or image preview */}
                        <div className="file-icon-container" style={{
                            minWidth: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '4px',
                            overflow: 'hidden'
                        }}>
                            {isImage(file) ? (
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt={file.name}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                    onLoad={(e) => {
                                        // Clean up object URL after image loads
                                        setTimeout(() => {
                                            URL.revokeObjectURL((e.target as HTMLImageElement).src);
                                        }, 1000);
                                    }}
                                />
                            ) : (
                                <span style={{ fontSize: '20px' }}>
                                    {getFileIcon(file.type, file.name)}
                                </span>
                            )}
                        </div>

                        {/* File info */}
                        <div className="file-info" style={{ flex: 1 }}>
                            <div className="file-name" style={{
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#1d1c1d',
                                marginBottom: '2px',
                                wordBreak: 'break-word'
                            }}>
                                {file.name}
                            </div>
                            <div className="file-details" style={{
                                fontSize: '12px',
                                color: '#616061',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <span>{formatFileSize(file.size)}</span>
                                <span>•</span>
                                <span>{file.type || 'Unknown type'}</span>
                            </div>
                        </div>

                        {/* Remove button */}
                        <button
                            onClick={() => onRemoveFile(index)}
                            className="remove-file-btn"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#616061',
                                fontSize: '16px'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f1f2f3';
                                e.currentTarget.style.color = '#d93025';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#616061';
                            }}
                            title="Remove file"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FilePreview;