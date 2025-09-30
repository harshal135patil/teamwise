import { ChangeEvent, FC, useRef, MouseEvent } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import { useTeamPermissions } from '../../../../utils/hooks'
import { useAppDispatch } from '../../../../store/hooks'
import { showPermissionModal } from '../../../../store/slices/teamSettingSlice'
import { FileUploadDropdownProps } from '../../../../types'

const FileUploadDropdown: FC<FileUploadDropdownProps> = ({ onFilesSelected, disabled = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { hasPermission, checkPermission, checkFileSizeLimit } = useTeamPermissions()
  const dispatch = useAppDispatch()

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (!hasPermission('upload_file_with_limit')) return
    const files = Array.from(event.target.files || [])
    if (files.length > 0) {
      // Check file size limits
      const { validFiles, invalidFiles } = checkFileSizeLimit(files)

      // Show modal for invalid files
      if (invalidFiles.length > 0) {
        dispatch(
          showPermissionModal({
            title: 'File Size Limit Exceeded',
            content: `${invalidFiles[0].reason} Please reduce the number of files or their sizes.`,
            variant: 'warning',
          }),
        )
      }

      // Process valid files
      if (validFiles.length > 0) {
        onFilesSelected(validFiles)
      }
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handlePlusIconClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    // Check permission before opening file dialog
    const canUpload = checkPermission('upload_file_with_limit', {
      title: 'Permission Required',
      content:
        "You don't have permission to upload files or have reached your file limit. Contact your team admin for access.",
      variant: 'warning',
    })

    if (!canUpload) {
      return
    }

    // Directly open file selection dialog
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <div className="file-upload-dropdown-container" style={{ position: 'relative' }}>
      <button
        type="button"
        disabled={disabled}
        onClick={handlePlusIconClick}
        className="file-upload-button"
        style={{
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        <SvgIcon className="editor-svg-hw" iconId="plus-icon" />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json,.zip,.rar,.7z"
      />
    </div>
  )
}

export default FileUploadDropdown
