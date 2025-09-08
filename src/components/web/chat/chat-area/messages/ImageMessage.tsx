// import { FC, useMemo, useState } from 'react'
// import { Keyboard, Navigation, Pagination } from 'swiper/modules'
// import { Swiper, SwiperSlide } from 'swiper/react'
// import { ImageBaseUrl, ImagePath, MessageType } from '../../../../../constants'
// import { SvgIcon } from '../../../../../shared/icons'
// import { BaseMessageProps } from '../../../../../types/common'
// import { downloadFile } from '../../../utils/custom-functions'
// import Renderer from '../../widgets/Renderer'
// import MessageWrapper from './MessageWrapper'
// import { Image } from '../../../../../shared/image'

// interface ImageMessageProps extends BaseMessageProps {
//   allChatMessages?: any[]
// }

// const ImageMessage: FC<ImageMessageProps> = (props) => {
//   const { message, allChatMessages } = props
//   const [showModal, setShowModal] = useState(false)
//   const [showDownload, setShowDownload] = useState(false)

//   // const src = ImageBaseUrl + message?.file_url || `${ImagePath}/user/placeholder.png`
//   const fileName = message.file_name || 'image'
//   const galleryImages = useMemo(() => {
//     if (!allChatMessages) return []

//     const images: Array<{
//       src: string
//       alt: string
//       messageId: string
//       fileName?: string
//     }> = []

//     allChatMessages.forEach((section: any) => {
//       section.messages?.forEach((msg: any) => {
//         if (msg.message_type === MessageType.Image && msg.file_url) {
//           const imageSrc = ImageBaseUrl + msg.file_url
//           images.push({
//             src: msg.file_url,
//             alt: msg.file_name || 'image',
//             messageId: msg.id,
//             fileName: msg.file_name,
//           })
//         }
//       })
//     })

//     return images
//   }, [allChatMessages])

//   const initialImageIndex = useMemo(() => {
//     return galleryImages.findIndex((img) => img.messageId === message.id)
//   }, [galleryImages, message.id])

//   const [activeIndex, setActiveIndex] = useState(initialImageIndex >= 0 ? initialImageIndex : 0)

//   const handleImageClick = () => {
//     setShowModal(true)
//   }

//   const handleCloseModal = () => {
//     setShowModal(false)
//   }

//   const handleDownload = async (e: React.MouseEvent) => {
//     e.preventDefault()
//     await downloadFile(message.file_url, fileName, message.file_type)
//   }

//   return (
//     <MessageWrapper {...props}>
//       <div
//         className="message-image"
//         style={{ position: 'relative', display: 'inline-block' }}
//         onMouseEnter={() => setShowDownload(true)}
//         onMouseLeave={() => setShowDownload(false)}
//       >
//         <Image
//           src={message.file_url}
//           alt={message.file_name || 'image'}
//           className="chat-media-image"
//           onClick={handleImageClick}
//           onError={(e) => {
//             const target = e.target as HTMLImageElement
//             target.src = `${ImagePath}/user/placeholder.png`
//           }}
//         />
//         {showDownload && <SvgIcon iconId="download" onClick={handleDownload} className="image-download-icon" />}
//         {message.content && <Renderer value={message.content} />}
//       </div>

//       {showModal && (
//         <div className="image-modal-overlay" onClick={handleCloseModal}>
//           <div className="gallery-container" onClick={(e) => e.stopPropagation()}>
//             <button className="image-close-button" onClick={handleCloseModal}>
//               ✕
//             </button>

//             {galleryImages.length > 1 && (
//               <div className="gallery-images">
//                 {activeIndex + 1} of {galleryImages.length}
//               </div>
//             )}

//             {galleryImages.length > 0 && (
//               <Swiper
//                 modules={[Navigation, Pagination, Keyboard]}
//                 initialSlide={initialImageIndex >= 0 ? initialImageIndex : 0}
//                 navigation={{
//                   prevEl: '.custom-swiper-button-prev',
//                   nextEl: '.custom-swiper-button-next',
//                 }}
//                 pagination={{
//                   clickable: true,
//                   dynamicBullets: true,
//                 }}
//                 keyboard={{
//                   enabled: true,
//                 }}
//                 loop={galleryImages.length > 1}
//                 spaceBetween={20}
//                 onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
//                 style={{
//                   width: '100%',
//                   height: '100%',
//                 }}
//               >
//                 {galleryImages.map((img) => (
//                   <SwiperSlide
//                     key={img.messageId}
//                     style={{
//                       display: 'flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                     }}
//                   >
//                     <Image
//                       src={img.src}
//                       alt={img.alt}
//                       style={{
//                         maxWidth: '100%',
//                         maxHeight: '100%',
//                         objectFit: 'contain',
//                         borderRadius: '8px',
//                       }}
//                       onError={(e) => {
//                         const target = e.target as HTMLImageElement
//                         target.src = `${ImagePath}/user/placeholder.png`
//                       }}
//                     />
//                   </SwiperSlide>
//                 ))}
//               </Swiper>
//             )}

//             {galleryImages.length > 1 && (
//               <>
//                 <button
//                   className="custom-swiper-button-prev"
//                   onMouseEnter={(e) => {
//                     e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'
//                     e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'
//                   }}
//                   onMouseLeave={(e) => {
//                     e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'
//                     e.currentTarget.style.transform = 'translateY(-50%) scale(1)'
//                   }}
//                 >
//                   ‹
//                 </button>

//                 <button
//                   className="custom-swiper-button-next"
//                   onMouseEnter={(e) => {
//                     e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'
//                     e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'
//                   }}
//                   onMouseLeave={(e) => {
//                     e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'
//                     e.currentTarget.style.transform = 'translateY(-50%) scale(1)'
//                   }}
//                 >
//                   ›
//                 </button>
//               </>
//             )}

//             {/* Single image fallback */}
//             {galleryImages.length === 0 && (
//               <Image
//                 src={message.file_url}
//                 alt={message.file_name || 'image'}
//                 style={{
//                   maxWidth: '90%',
//                   maxHeight: '90%',
//                   objectFit: 'contain',
//                   borderRadius: '8px',
//                 }}
//                 onError={(e) => {
//                   const target = e.target as HTMLImageElement
//                   target.src = `${ImagePath}/user/placeholder.png`
//                 }}
//               />
//             )}
//           </div>
//         </div>
//       )}
//     </MessageWrapper>
//   )
// }

// export default ImageMessage

import { FC, useMemo, useState } from 'react'
import { ImageBaseUrl, ImagePath, MessageType } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { BaseMessageProps } from '../../../../../types/common'
import { downloadFile } from '../../../utils/custom-functions'
import Renderer from '../../widgets/Renderer'
import MessageWrapper from './MessageWrapper'
import { Image } from '../../../../../shared/image'
import { ImageGallery } from '../../../../../shared/swiper'

interface ImageMessageProps extends BaseMessageProps {
  allChatMessages?: any[]
}

const ImageMessage: FC<ImageMessageProps> = (props) => {
  const { message, allChatMessages } = props
  const [showModal, setShowModal] = useState(false)
  const [showDownload, setShowDownload] = useState(false)

  const fileName = message.file_name || 'image'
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
            src: imageSrc, // Use the full URL with ImageBaseUrl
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

  const handleImageClick = () => {
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
  }

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault()
    await downloadFile(message.file_url, fileName, message.file_type)
  }

  return (
    <MessageWrapper {...props}>
      <div
        className="message-image"
        style={{ position: 'relative', display: 'inline-block' }}
        onMouseEnter={() => setShowDownload(true)}
        onMouseLeave={() => setShowDownload(false)}
      >
        <Image
          src={ImageBaseUrl + message.file_url} // Ensure full URL
          alt={message.file_name || 'image'}
          className="chat-media-image"
          onClick={handleImageClick}
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = `${ImagePath}/user/placeholder.png`
          }}
        />
        {showDownload && <SvgIcon iconId="download" onClick={handleDownload} className="image-download-icon" />}
        {message.content && <Renderer value={message.content} />}
      </div>

      {showModal && (
        <ImageGallery
          images={galleryImages}
          initialIndex={initialImageIndex}
          onClose={handleCloseModal}
          onSlideChange={(index) => console.log('Active slide index:', index)} // Optional: handle slide change if needed
          className="image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
        />
      )}
    </MessageWrapper>
  )
}

export default ImageMessage