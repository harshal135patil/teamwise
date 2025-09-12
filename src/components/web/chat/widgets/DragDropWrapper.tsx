import React, { useCallback, useEffect, useState } from 'react'
import { useAppSelector } from '../../../../store/hooks'

interface DragDropWrapperProps {
  onFilesSelected: (files: File[]) => void
}

const DragDropWrapper: React.FC<DragDropWrapperProps> = ({ onFilesSelected }) => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)
  const [isDragOver, setIsDragOver] = useState(false)

  // Check if a chat is selected and user can send messages
  const canAcceptFiles = selectedChat?.id && user?.id

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!canAcceptFiles) return
    
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true)
    }
  }, [canAcceptFiles])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!canAcceptFiles) return
    
    // Only hide overlay if leaving the document
    if (e.target === document) {
      setIsDragOver(false)
    }
  }, [canAcceptFiles])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!canAcceptFiles) return
    
    // Set drop effect to copy
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy'
    }
  }, [canAcceptFiles])

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!canAcceptFiles) return
    
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer?.files || [])
    
    if (files.length > 0) {
      const maxSize = 50 * 1024 * 1024 // 50MB
      const allowedTypes = [
        'image/',
        'video/',
        'audio/',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/',
        'application/json',
        'application/zip',
        'application/x-rar-compressed',
        'application/x-7z-compressed'
      ]
      
      // Validate files
      const validFiles: File[] = []
      const invalidFiles: { file: File; reason: string }[] = []
      
      files.forEach(file => {
        // Check file size
        if (file.size > maxSize) {
          invalidFiles.push({
            file,
            reason: `File is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum size is 50MB.`
          })
          return
        }
        
        // Check file type
        const isValidType = allowedTypes.some(type => file.type.startsWith(type))
        if (!isValidType) {
          invalidFiles.push({
            file,
            reason: `File type ${file.type} is not supported.`
          })
          return
        }
        
        validFiles.push(file)
      })
      
      // Log warnings for invalid files
      if (invalidFiles.length > 0) {
        console.warn('Some files were rejected:', invalidFiles.map(f => `${f.file.name}: ${f.reason}`).join(', '))
      }
      
      // Process valid files
      if (validFiles.length > 0) {
        onFilesSelected(validFiles)
      } else if (files.length > 0) {
        console.warn('No valid files to upload. Please check file types and sizes.')
      }
    }
  }, [canAcceptFiles, onFilesSelected])

  useEffect(() => {
    if (!canAcceptFiles) return

    // Add event listeners to the document
    document.addEventListener('dragenter', handleDragEnter)
    document.addEventListener('dragleave', handleDragLeave)
    document.addEventListener('dragover', handleDragOver)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('dragenter', handleDragEnter)
      document.removeEventListener('dragleave', handleDragLeave)
      document.removeEventListener('dragover', handleDragOver)
      document.removeEventListener('drop', handleDrop)
    }
  }, [handleDragEnter, handleDragLeave, handleDragOver, handleDrop, canAcceptFiles])

  // Don't render anything if no chat is selected
  if (!canAcceptFiles) {
    return null
  }

  return (
    <>
      {/* Drag overlay */}
      {isDragOver && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            borderRadius: '8px',
            pointerEvents: 'none',
          }}
        >
          <div 
            style={{
              textAlign: 'center',
              color: 'white',
              padding: '2rem',
              pointerEvents: 'auto',
            }}
          >
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
              📁
            </div>
            <div>
              <h3 style={{
                margin: '0 0 0.5rem 0',
                fontSize: '1.5rem',
                fontWeight: 600,
              }}>
                Drop files here to upload
              </h3>
              <p style={{
                margin: 0,
                fontSize: '1rem',
                opacity: 0.8,
              }}>
                Files will be sent to {selectedChat?.name}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default DragDropWrapper
