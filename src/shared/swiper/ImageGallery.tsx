  import { FC } from 'react';
  import { Swiper, SwiperSlide } from 'swiper/react';
  import { Navigation, Pagination, Keyboard } from 'swiper/modules';
  import { Image } from '../image';
  import { ImagePath } from '../../constants';


  interface GalleryImage {
    src: string;
    alt: string;
    messageId?: string;
    fileName?: string;
  }

  interface ImageGalleryProps {
    images: GalleryImage[];
    initialIndex?: number;
    onClose: () => void;
    onSlideChange?: (index: number) => void;
    className?: string;
  }

  const ImageGallery: FC<ImageGalleryProps> = ({
    images,
    initialIndex = 0,
    onClose,
    onSlideChange,
    className = '',
  }) => {
    return (
      <div className={`image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 ${className}`} onClick={onClose}>
        <div className="gallery-container max-w-4xl w-full h-[80vh] relative" onClick={(e) => e.stopPropagation()}>
          <button
            className="image-close-button absolute top-4 right-4 text-white text-2xl font-bold bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 transition"
            onClick={onClose}
          >
            ✕
          </button>

          {images.length > 1 && (
            <div className="gallery-images absolute top-4 left-4 text-white text-lg bg-black bg-opacity-70 px-3 py-1 rounded">
              {`${(initialIndex + 1)} of ${images.length}`}
            </div>
          )}

          {images.length > 0 ? (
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
              loop={images.length > 1}
              spaceBetween={20}
              onSlideChange={(swiper) => onSlideChange?.(swiper.realIndex)}
              style={{
                width: '100%',
                height: '100%',
              }}
            >
              {images.map((img) => (
                <SwiperSlide
                  key={img.messageId || img.src}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      borderRadius: '8px',
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `${ImagePath}/user/placeholder.png`;
                    }}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <Image
              src={images[0]?.src || `${ImagePath}/user/placeholder.png`}
              alt={images[0]?.alt || 'image'}
              style={{
                maxWidth: '90%',
                maxHeight: '90%',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `${ImagePath}/user/placeholder.png`;
              }}
            />
          )}

          {images.length > 1 && (
            <>
              <button
                className="custom-swiper-button-prev absolute left-4 top-1/2 transform -translate-y-1/2 text-white text-3xl bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 hover:scale-110 transition"
              >
                ‹
              </button>
              <button
                className="custom-swiper-button-next absolute right-4 top-1/2 transform -translate-y-1/2 text-white text-3xl bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 hover:scale-110 transition"
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  export default ImageGallery;