import { FC } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Keyboard } from 'swiper/modules'
import { Image } from '../image'
import { ImagePath } from '../../constants'

export interface GalleryMedia {
  src: string
  alt: string
  messageId?: string
  fileName?: string
  type?: 'image' | 'video'
  fileType?: string
  originalFile?: any
}

export interface MediaGalleryProps {
  media: GalleryMedia[]
  initialIndex?: number
  onClose: () => void
  onSlideChange?: (index: number) => void
  className?: string
}

const MediaGallery: FC<MediaGalleryProps> = ({ media, initialIndex = 0, onClose, onSlideChange, className = '' }) => {
  return (
    <div
      className={`image-modal-overlay fixed inset-0 bg-black flex items-center justify-center z-50 ${className}`}
      onClick={onClose}
    >
      <div className="gallery-container max-w-6xl w-full h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
        <button
          className="image-close-button absolute top-4 right-4 text-white text-2xl font-bold bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 transition"
          onClick={onClose}
        >
          ✕
        </button>

        {media.length > 1 && (
          <div className="gallery-images absolute top-4 left-4 text-white text-lg bg-black bg-opacity-70 px-3 py-1 rounded">
            {`${initialIndex + 1} of ${media.length}`}
          </div>
        )}

        {media.length > 0 ? (
          <Swiper
            modules={[Navigation, Pagination, Keyboard]}
            initialSlide={initialIndex >= 0 ? initialIndex : 0}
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
            loop={media.length > 1}
            spaceBetween={20}
            onSlideChange={(swiper) => onSlideChange?.(swiper.realIndex)}
            style={{
              width: '100%',
              height: '100%',
            }}
          >
            {media.map((item) => (
              <SwiperSlide
                key={item.messageId || item.src}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {item.type === 'video' ? (
                  <video
                    controls
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      display: 'block',
                      margin: '0 auto',
                    }}
                    onError={() => console.warn('Video failed to load:', item.src)}
                  >
                    <source src={item.src} type={item.fileType || 'video/mp4'} />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <Image
                    src={item.src}
                    alt={item.alt}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      display: 'block',
                      margin: '0 auto',
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = `${ImagePath}/user/placeholder.png`
                    }}
                  />
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        ) : media[0]?.type === 'video' ? (
          <video
            controls
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: '8px',
              display: 'block',
              margin: '0 auto',
            }}
            onError={() => console.warn('Video failed to load:', media[0]?.src)}
          >
            <source src={media[0]?.src} type={media[0]?.fileType || 'video/mp4'} />
            Your browser does not support the video tag.
          </video>
        ) : (
          <Image
            src={media[0]?.src || `${ImagePath}/user/placeholder.png`}
            alt={media[0]?.alt || 'image'}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: '8px',
              display: 'block',
              margin: '0 auto',
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = `${ImagePath}/user/placeholder.png`
            }}
          />
        )}

        {media.length > 1 && (
          <>
            <button className="custom-swiper-button-prev absolute left-4 top-1/2 transform -translate-y-1/2 text-white text-3xl bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 hover:scale-110 transition">
              ‹
            </button>
            <button className="custom-swiper-button-next absolute right-4 top-1/2 transform -translate-y-1/2 text-white text-3xl bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 hover:scale-110 transition">
              ›
            </button>
          </>
        )}
      </div>
    </div>
  )
}

interface ImageGalleryProps {
  images: GalleryMedia[]
  initialIndex?: number
  onClose: () => void
  onSlideChange?: (index: number) => void
  className?: string
}

const ImageGallery: FC<ImageGalleryProps> = (props) => {
  return <MediaGallery {...props} media={props.images} />
}

export default ImageGallery
export { MediaGallery }
