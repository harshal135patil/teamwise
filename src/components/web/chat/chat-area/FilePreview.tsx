import { FC, useCallback, useMemo, useState } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import { ImageGallery } from '../../../../shared/swiper'
import { FilePreviewProps } from '../../../../types'
import { formatFileSize, getFileIcon } from '../../utils/custom-functions'

// Check if file is an image for preview
const isImage = (file: File): boolean => {
  return file.type.startsWith('image/')
}

const FilePreview: FC<FilePreviewProps> = ({ files, onRemoveFile, setFiles }) => {
  const [showModal, setShowModal] = useState(false)
  const [activeMediaIndex, setActiveMediaIndex] = useState(0)

  const galleryImages = useMemo(() => {
    if (!files) return []

    const images: Array<{
      src: string
      alt: string
      fileName?: string
      type: 'image' | 'video'
    }> = []

    files.forEach((file: any) => {
      images.push({
        src: URL.createObjectURL(file),
        alt: 'image',
        fileName: file.name,
        type: file.type.split('/')[0],
      })
    })

    return images.filter((file) => file.type == 'image' || file.type == 'video')
  }, [files])

  const handleImageClick = useCallback((index: number) => {
    setActiveMediaIndex(index)
    setShowModal(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setShowModal(false)
  }, [])

  if (files.length === 0) return null

  return (
    <div
      className="file-preview-container"
      style={{
        padding: '12px',
        // borderTop: '1px solid #e1e5e9',
        backgroundColor: '#f8f9fa',
      }}
    >
      <div
        className="file-preview-header"
        style={{
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '8px',
          color: '#1d1c1d',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {files.length} file{files.length > 1 ? 's' : ''} selected
        <SvgIcon iconId="close" className="common-svg-hw" onClick={() => setFiles([])} />
      </div>

      <div
        className="file-preview-list custom-scrollbar"
        style={{
          display: 'flex',
          gap: '8px',
          overflow: 'auto',
        }}
      >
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
              gap: '12px',
              maxWidth: '450px',
              width: '450px',
              minWidth: '250px',
            }}
          >
            {/* File icon or image preview */}
            <div
              className="file-preview-container"
              onClick={() => handleImageClick(index)}
              style={{
                minWidth: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                overflow: 'hidden',
              }}
            >
              {isImage(file) ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                  onLoad={(e) => {
                    // Clean up object URL after image loads
                    setTimeout(() => {
                      URL.revokeObjectURL((e.target as HTMLImageElement).src)
                    }, 1000)
                  }}
                />
              ) : (
                <span style={{ fontSize: '20px' }}>{getFileIcon(file.type, file.name)}</span>
              )}
            </div>

            {/* File info */}
            <div className="file-info" style={{ flex: 1 }}>
              <div
                className="file-name"
                style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#1d1c1d',
                  marginBottom: '2px',
                  wordBreak: 'break-word',
                  WebkitLineClamp: '1',
                  WebkitBoxOrient: 'vertical',
                  display: '-webkit-box',
                  overflow: 'hidden',
                }}
              >
                {file.name}
              </div>
              <div
                className="file-details"
                style={{
                  fontSize: '12px',
                  color: '#616061',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span style={{
                  flexWrap: 'nowrap',
                  whiteSpace: 'nowrap'
                }}>{formatFileSize(file.size)}</span>
                <span>•</span>
                <span>{file.type || 'Unknown type'}</span>
              </div>
            </div>

            {/* Remove button */}
            <button
              onClick={() => onRemoveFile(index)}
              className="remove-file-btn"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f1f2f3'
                e.currentTarget.style.color = '#d93025'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent'
                e.currentTarget.style.color = '#616061'
              }}
              title="Remove file"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      {showModal && (
        <ImageGallery
          images={galleryImages}
          initialIndex={activeMediaIndex}
          onClose={handleCloseModal}
          onSlideChange={(index: number) => setActiveMediaIndex(index)}
          className="image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
        />
      )}
    </div>
  )
}

export default FilePreview
