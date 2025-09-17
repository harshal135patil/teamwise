import { ChangeEvent, FC, useEffect, useRef, useState, MouseEvent } from 'react';
import { SvgIcon } from '../../../../shared/icons';
import { useTeamPermissions } from '../../../../utils/hooks';
import { useAppDispatch } from '../../../../store/hooks';
import { showPermissionModal } from '../../../../store/slices/teamSettingSlice';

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
    const { hasPermission, checkPermission, checkFileSizeLimit } = useTeamPermissions();
    const dispatch = useAppDispatch();

    const handleUploadFromComputer = () => {
        const canUpload = checkPermission('upload_file_with_limit', {
            title: 'Permission Required',
            content: 'You don\'t have permission to upload files or have reached your file limit. Contact your team admin for access.',
            variant: 'warning',
        });
        if (!canUpload) {
            setIsOpen(false);
            return;
        }
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
        setIsOpen(false);
    };

    const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
        if (!hasPermission('upload_file_with_limit')) return;
        const files = Array.from(event.target.files || []);
        if (files.length > 0) {
            // Check file size limits
            const { validFiles, invalidFiles } = checkFileSizeLimit(files);
            
            // Show modal for invalid files
            if (invalidFiles.length > 0) {
                dispatch(showPermissionModal({
                    title: 'File Size Limit Exceeded',
                    content: `${invalidFiles[0].reason} Please reduce the number of files or their sizes.`,
                    variant: 'warning',
                }));
            }
            
            // Process valid files
            if (validFiles.length > 0) {
                onFilesSelected(validFiles);
            }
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