import { FC, useState, useMemo } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Keyboard } from 'swiper/modules'
import MessageWrapper from './MessageWrapper'
import { BaseMessageProps } from '../../../../../types/common'
import { ImageBaseUrl, ImagePath, MessageType } from '../../../../../constants'
import Renderer from '../../widgets/Renderer'
import { SvgIcon } from '../../../../../shared/icons'

interface ImageMessageProps extends BaseMessageProps {
  allChatMessages?: any[]
}

const ImageMessage: FC<ImageMessageProps> = (props) => {
  const { message, allChatMessages } = props
  const [showModal, setShowModal] = useState(false)
  const [showDownload, setShowDownload] = useState(false)

  const src = (ImageBaseUrl + message.file_url) || `${ImagePath}/user/placeholder.png`

  const galleryImages = useMemo(() => {
    if (!allChatMessages) return []

    const images: Array<{
      src: string
      alt: string
      messageId: string
      fileName?: string
    }> = []

    // Flatten all messages from all sections
    allChatMessages.forEach((section: any) => {
      section.messages?.forEach((msg: any) => {
        if (msg.message_type === MessageType.Image && msg.file_url) {
          const imageSrc = ImageBaseUrl + msg.file_url
          images.push({
            src: imageSrc,
            alt: msg.file_name || 'image',
            messageId: msg.id,
            fileName: msg.file_name
          })
        }
      })
    })

    return images
  }, [allChatMessages])

  // Find current image index in gallery
  const initialImageIndex = useMemo(() => {
    return galleryImages.findIndex(img => img.messageId === message.id)
  }, [galleryImages, message.id])

  const [activeIndex, setActiveIndex] = useState(initialImageIndex >= 0 ? initialImageIndex : 0)

  const handleImageClick = () => {
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
  }

  const handleDownload = async () => {
    try {
      const response = await fetch(src, { mode: 'cors' })
      if (!response.ok) {
        throw new Error('Failed to fetch image')
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = message.file_name || 'image'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download failed:', error)
      window.open(src, '_blank')
    }
  }

  return (
    <MessageWrapper {...props}>
      <div
        className="message-image"
        style={{ position: 'relative', display: 'inline-block' }}
        onMouseEnter={() => setShowDownload(true)}
        onMouseLeave={() => setShowDownload(false)}
      >
        <img
          src={src}
          alt={message.file_name || 'image'}
          className="chat-media-image"
          onClick={handleImageClick}
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = `${ImagePath}/user/placeholder.png`
          }}
          style={{ cursor: 'pointer' }}
        />
        {showDownload && (
          <SvgIcon
            iconId='download'
            onClick={handleDownload}
            className='image-download-icon'
          />
        )}
        {message.content && <Renderer value={message.content} />}
      </div>

      {showModal && (
        <div
          className="image-modal-overlay"
          onClick={handleCloseModal}>

          <div
            className="gallery-container"
            onClick={(e) => e.stopPropagation()}
          >
            <button
            className='image-close-button'
              onClick={handleCloseModal}
            >
              ✕
            </button>

            {galleryImages.length > 1 && (
              <div className='gallery-images'>
                {activeIndex + 1} of {galleryImages.length}
              </div>
            )}

            {galleryImages.length > 0 && (
              <Swiper
                modules={[Navigation, Pagination, Keyboard]}
                initialSlide={initialImageIndex >= 0 ? initialImageIndex : 0}
                navigation={{
                  prevEl: '.custom-swiper-button-prev',
                  nextEl: '.custom-swiper-button-next',
                }}
                pagination={{
                  clickable: true,
                  dynamicBullets: true,
                }}
                keyboard={{
                  enabled: true,
                }}
                loop={galleryImages.length > 1}
                spaceBetween={20}
                onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                style={{
                  width: '100%',
                  height: '100%',
                }}
              >
                {galleryImages.map((img) => (
                  <SwiperSlide
                    key={img.messageId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        borderRadius: '8px',
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = `${ImagePath}/user/placeholder.png`
                      }}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            )}

            {galleryImages.length > 1 && (
              <>
                <button
                  className="custom-swiper-button-prev"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'
                    e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'
                    e.currentTarget.style.transform = 'translateY(-50%) scale(1)'
                  }}
                >
                  ‹
                </button>

                <button
                  className="custom-swiper-button-next"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'
                    e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'
                    e.currentTarget.style.transform = 'translateY(-50%) scale(1)'
                  }}
                >
                  ›
                </button>
              </>
            )}

            {/* Single image fallback */}
            {galleryImages.length === 0 && (
              <img
                src={src}
                alt={message.file_name || 'image'}
                style={{
                  maxWidth: '90%',
                  maxHeight: '90%',
                  objectFit: 'contain',
                  borderRadius: '8px',
                }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = `${ImagePath}/user/placeholder.png`
                }}
              />
            )}
          </div>
        </div>
      )}
    </MessageWrapper>
  )
}

export default ImageMessage