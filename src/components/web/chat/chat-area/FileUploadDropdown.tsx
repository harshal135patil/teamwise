import { ChangeEvent, FC, useEffect, useRef, useState, MouseEvent } from 'react';
import { SvgIcon } from '../../../../shared/icons';

interface FileUploadDropdownProps {
    onFilesSelected: (files: File[]) => void;
    disabled?: boolean;
}

const FileUploadDropdown: FC<FileUploadDropdownProps> = ({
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

    const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);
        if (files.length > 0) {
            onFilesSelected(files);
        }
        // Reset input so same file can be selected again
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    useEffect(() => {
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
                    cursor: disabled ? 'not-allowed' : 'pointer', 
                }}
            >
                <SvgIcon className="editor-svg-hw" iconId="plus-icon" />
            </button>

            {isOpen && (
                <div className="file-upload-dropdown" >
                    <div className="dropdown-content">
                        <button
                            type="button"
                            onClick={handleUploadFromComputer}
                            className="dropdown-item"
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }} >
                            📁 Upload from your computer  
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