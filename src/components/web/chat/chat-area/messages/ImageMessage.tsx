import { FC, memo, MouseEvent, SyntheticEvent, useCallback, useMemo, useState } from 'react'
import { ImageBaseUrl, ImagePath, MessageType } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { Image } from '../../../../../shared/image'
import { ImageGallery } from '../../../../../shared/swiper'
import { MessageTypeProps } from '../../../../../types/common'
import { downloadFile } from '../../../utils/custom-functions'
import Renderer from '../../widgets/Renderer'
import { format } from 'date-fns'

const ImageMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, allChatMessages, hideIcon } = props
  const [showModal, setShowModal] = useState(false)
  const [showDownload, setShowDownload] = useState(false)

  const fileName = useMemo(() => message.file_name || 'image', [message.file_name])
  const galleryImages = useMemo(() => {
    if (!allChatMessages) return []

    const images: Array<{
      src: string
      alt: string
      messageId: string
      fileName?: string
    }> = []

    allChatMessages.forEach((section: any) => {
      section.messages?.forEach((msg: any) => {
        if (msg.message_type === MessageType.Image && msg.file_url) {
          const imageSrc = ImageBaseUrl + msg.file_url
          images.push({
            src: imageSrc,
            alt: msg.file_name || 'image',
            messageId: msg.id,
            fileName: msg.file_name,
          })
        }
      })
    })

    return images
  }, [allChatMessages])

  const initialImageIndex = useMemo(() => {
    return galleryImages.findIndex((img) => img.messageId === message.id)
  }, [galleryImages, message.id])

  const handleImageClick = useCallback(() => {
    setShowModal(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setShowModal(false)
  }, [])

  const handleDownload = useCallback(
    async (e: MouseEvent) => {
      e.preventDefault()
      await downloadFile(message.file_url, fileName, message.file_type)
    },
    [message.file_url, fileName, message.file_type],
  )

  const handleImageLoad = useCallback(() => {
    // Image loaded successfully
  }, [])

  const handleImageError = useCallback((e: SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement
    target.src = `${ImagePath}/user/placeholder.png`
  }, [])

  return (
    // <MessageWrapper {...props}>
    <>
      <div
        className="message-image"
        style={{
          position: 'relative',
          display: 'inline-block',
          maxWidth: '100%',
        }}
        onMouseEnter={() => setShowDownload(true)}
        onMouseLeave={() => setShowDownload(false)}
      >
        <Image
          src={ImageBaseUrl + message.file_url}
          alt={message.file_name || 'image'}
          className="chat-media-image"
          onClick={handleImageClick}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading="lazy"
          style={{
            maxWidth: '400px',
            maxHeight: '300px',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
        {showDownload && <SvgIcon iconId="download-icon" onClick={handleDownload} className="image-download-icon" />}
        {message.content ? (
          <Renderer value={message.content} message={message} hideIcon={hideIcon} />
        ) : (
          !hideIcon && (
            <span className="visible-chat-time">
              {message?.created_at && format(new Date(message.created_at), 'hh:mm a')}
            </span>
          )
        )}
      </div>

      {showModal && (
        <ImageGallery
          images={galleryImages}
          initialIndex={initialImageIndex}
          onClose={handleCloseModal}
          onSlideChange={(index) => console.log('Active slide index:', index)}
          className="image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
        />
      )}
    </>
    // </MessageWrapper>
  )
})

export default ImageMessage
