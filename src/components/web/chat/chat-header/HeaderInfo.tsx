import { formatDistanceToNow } from 'date-fns'
import { queries } from '../../../../api'
import { Channel, DM } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import DynamicPopover from '../../../../shared/popover'
import { useAppSelector } from '../../../../store/hooks'
import { isChatMuted } from '../../../../utils/mute-utils'
import { useCallback, useMemo, useState } from 'react'
import { ImageGallery } from '../../../../shared/swiper'
import { safeJsonParse } from '../../utils/custom-functions'

const HeaderInfo = ({ setDetailModal }: any) => {
  const { selectedChat, mutedChats } = useAppSelector((store) => store.chat)
  const customFields = safeJsonParse(selectedChat.custom_field)
  console.log('🚀 ~ HeaderInfo ~ customFields:', customFields)
  const { userStatus } = useAppSelector((store) => store.userStatus)
  const { user } = useAppSelector((store) => store.auth)
  const userStatusData = selectedChat?.id ? userStatus[selectedChat.id] : { status: 'offline', lastSeen: null }
  const status = userStatusData?.status || 'offline'
  const lastSeen = userStatusData?.lastSeen
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  const isMuted = selectedChat ? isChatMuted(mutedChats, selectedChat.id, selectedChat.type) : false
  const chatKey = selectedChat ? `${selectedChat.type}_${selectedChat.id}` : ''
  const muteInfo = mutedChats[chatKey]
  const [showModal, setShowModal] = useState(false)

  const handleOpenDetailsModal = () => {
    if (selectedChat?.type === DM) return
    setDetailModal(true)
  }

  const handleImageClick = useCallback(() => {
    setShowModal(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setShowModal(false)
  }, [])

  const galleryImages = useMemo(() => {
    if (!selectedChat) return []

    const images: Array<{
      src: string
      alt: string
    }> = []

    images.push({
      src: selectedChat.avatar,
      alt: 'image',
    })

    return images
  }, [selectedChat])

  const getStatusDisplay = () => {
    if (isMuted && muteInfo) {
      // const durationText = getMuteDurationText(muteInfo.duration)
      // const remainingTime = getRemainingMuteTime(muteInfo.muted_until)
      return `Muted `
      // return `Muted (${durationText}${remainingTime ? ` - ${remainingTime} left` : ''})`
    }

    if (selectedChat?.type === Channel) {
      return channelData?.channel?.description || `${channelData?.channel?.type} Channel`
    }
    if (isMyChat) {
      return null
    }

    switch (status) {
      case 'online':
        return 'Online'
      case 'away':
        return lastSeen ? `Away since ${formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}` : 'Away'
      case 'offline':
        return lastSeen ? `Last seen ${formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}` : 'Offline'
      default:
        return 'Offline'
    }
  }

  const renderPopoverContent = () => {
    if (selectedChat?.type === Channel || isMyChat) {
      return null
    }

    return (
      <div className="user-profile-popover">
        <div className="popover-header">
          <div onClick={() => (selectedChat.avatar ? handleImageClick() : '')}>
            <ChatAvatar data={selectedChat} name={selectedChat} customClass="popover-avatar" />
          </div>
          <div className="popover-user-info">
            <h3 className="popover-username">{selectedChat?.name}</h3>
            <div className="popover-status">
              <span className="status-text">{getStatusDisplay()}</span>
            </div>
          </div>
        </div>

        <div className="popover-details">
          {selectedChat?.email && (
            <div className="detail-item">
              <SvgIcon iconId="mail-icon" className="detail-icon" />
              <span className="detail-text">{selectedChat.email}</span>
            </div>
          )}

          {customFields &&
            Object.entries(customFields)
              .filter(([_, value]) => value !== '')
              .map(([key, value]) => (
                <div className="detail-item" key={key}>
                  <div className="text-dark">{key} : </div>
                  <span className="text-secondary">{String(value)}</span>
                </div>
              ))}

          {selectedChat?.phone && (
            <div className="detail-item">
              <SvgIcon iconId="phone" className="detail-icon" />
              <span className="detail-text">{selectedChat.phone}</span>
            </div>
          )}

          {selectedChat?.title && (
            <div className="detail-item">
              <SvgIcon iconId="user" className="detail-icon" />
              <span className="detail-text">{selectedChat.title}</span>
            </div>
          )}

          {selectedChat?.department && (
            <div className="detail-item">
              <SvgIcon iconId="building" className="detail-icon" />
              <span className="detail-text">{selectedChat.department}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  const shouldShowPopover = selectedChat?.type !== Channel && !isMyChat

  return (
    <>
      {shouldShowPopover ? (
        <DynamicPopover
          triggerType="click"
          placement="bottom"
          trigger={
            <div className="user-info avatar-container clickable">
              <div className="user-profile">
                <div className="position-relative">
                  <ChatAvatar data={selectedChat} name={selectedChat} customClass="avatar" />
                  {!isMyChat && selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}
                </div>
                <div className="text-group">
                  <div className="name">
                    {`${selectedChat?.name} ${isMyChat ? '(ME)' : ''}`}
                    <SvgIcon iconId="dropdown-arrow" className="dropdown-icon" />
                  </div>
                  <div className="status">{getStatusDisplay()}</div>
                </div>
              </div>
            </div>
          }
        >
          {renderPopoverContent()}
        </DynamicPopover>
      ) : (
        <div className="user-info avatar-container">
          <div className="user-profile">
            <div onClick={() => (selectedChat.avatar ? handleImageClick() : '')}>
              <ChatAvatar data={selectedChat} name={selectedChat} customClass="avatar" />
            </div>
            {!isMyChat && selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}

            <div className="text-group" onClick={handleOpenDetailsModal}>
              <div className="name">{`${selectedChat?.name} ${isMyChat ? '(ME)' : ''}`}</div>
              <div className="status">{getStatusDisplay()}</div>
            </div>
          </div>
        </div>
      )}
      {showModal && (
        <ImageGallery
          images={galleryImages}
          onClose={handleCloseModal}
          className="image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
        />
      )}
    </>
  )
}

export default HeaderInfo
