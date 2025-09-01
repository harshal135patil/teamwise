import React, { useState, useRef } from 'react';
import { SvgIcon } from '../../../../shared/icons';

interface FileUploadDropdownProps {
    onFilesSelected: (files: File[]) => void;
    disabled?: boolean;
}

const FileUploadDropdown: React.FC<FileUploadDropdownProps> = ({
    onFilesSelected,
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadFromComputer = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
        setIsOpen(false);
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);
        if (files.length > 0) {
            onFilesSelected(files);
        }
        // Reset input so same file can be selected again
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = () => {
            setIsOpen(false);
        };

        if (isOpen) {
            document.addEventListener('click', handleClickOutside);
        }

        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="file-upload-dropdown-container" style={{ position: 'relative' }}>
            <button
                type="button"
                disabled={disabled}
                onClick={handleToggle}
                className="file-upload-button"
                style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.5 : 1
                }}
            >
                <SvgIcon className="editor-svg-hw" iconId="plus-icon" />
            </button>

            {isOpen && (
                <div
                    className="file-upload-dropdown"
                    style={{
                        position: 'absolute',
                        bottom: '100%',
                        left: 0,
                        zIndex: 1000,
                        backgroundColor: 'white',
                        border: '1px solid #ccc',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        minWidth: '200px',
                        marginTop: '4px'
                    }}
                >
                    <div className="dropdown-content" style={{ padding: '8px' }}>
                        <button
                            type="button"
                            onClick={handleUploadFromComputer}
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                        >
                            📁 Upload from your computer
                            <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#666' }}>
                                Ctrl+U
                            </span>
                        </button>

                        {/* Future options can be added here */}
                        <button
                            type="button"
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                opacity: 0.5
                            }}
                            disabled
                        >
                            🎨 Canvas
                        </button>

                        <button
                            type="button"
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                opacity: 0.5
                            }}
                            disabled
                        >
                            📝 List
                        </button>

                        <button
                            type="button"
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                opacity: 0.5
                            }}
                            disabled
                        >
                            📎 Recent file
                            <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#666' }}>
                                →
                            </span>
                        </button>

                        <button
                            type="button"
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                opacity: 0.5
                            }}
                            disabled
                        >
                            ✂️ Text snippet
                            <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#666' }}>
                                Ctrl+Shift+Enter
                            </span>
                        </button>

                        <button
                            type="button"
                            className="dropdown-item"
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                opacity: 0.5
                            }}
                            disabled
                        >
                            🔄 Workflow
                        </button>
                    </div>
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileSelect}
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json,.zip,.rar,.7z"
            />
        </div>
    );
};

export default FileUploadDropdown;