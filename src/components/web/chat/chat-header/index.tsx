import { formatDistanceToNow } from 'date-fns' // Import date-fns for formatting
import { useState } from 'react'
import { queries } from '../../../../api'
import { Channel, DM } from '../../../../constants'
import { webrtcService } from '../../../../services/webrtc.service'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import DynamicPopover from '../../../../shared/popover'
import { useAppSelector } from '../../../../store/hooks'
import ChannelDetailsModal from '../modals/ChannelDetailsModal'

const ChatHeader = () => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { userStatus } = useAppSelector((store) => store.userStatus) // Access userStatus slice
  const { user } = useAppSelector((store) => store.auth)

  const userStatusData = selectedChat?.id ? userStatus[selectedChat.id] : { status: 'offline', lastSeen: null }
  const status = userStatusData?.status || 'offline'
  const lastSeen = userStatusData?.lastSeen

  const [detailModal, setDetailModal] = useState(false)
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const isInCall = webrtcService.isInCall()
  const [isOpen, setIsOpen] = useState(false)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )

  const handleStartVideoCall = async () => {
    if (!selectedChat || !user || isInCall) return
    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat?.id, selectedChat?.name, chatType, 'video', user)
  }

  const handleStartAudioCall = async () => {
    if (!selectedChat || !user || isInCall) return
    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat?.id, selectedChat?.name, chatType, 'audio', user)
  }

  const handleOpenDetailsModal = () => {
    if (selectedChat?.type === DM) return
    setDetailModal(true)
  }

  const getStatusDisplay = () => {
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
      return null // No popover for channels or self chat
    }

    return (
      <div className="user-profile-popover">
        <div className="popover-header">
          <ChatAvatar data={selectedChat} name={selectedChat} customClass="popover-avatar" />
          <div className="popover-user-info">
            <h3 className="popover-username">{selectedChat?.name}</h3>
            <div className="popover-status">
              {/* <span className={`status-indicator ${status}`}></span> */}
              <span className="status-text">{getStatusDisplay()}</span>
            </div>
          </div>
        </div>

        <div className="popover-details">
          {selectedChat?.email && (
            <div className="detail-item">
              <SvgIcon iconId="mail" className="detail-icon" />
              <span className="detail-text">{selectedChat.email}</span>
            </div>
          )}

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

        <div className="popover-actions">
          <button
            className={`action-btn call-btn ${isInCall ? 'disabled' : ''}`}
            onClick={handleStartAudioCall}
            disabled={isInCall}
          >
            <SvgIcon iconId="call" className="btn-icon" />
            Call
          </button>

          <button
            className={`action-btn video-btn ${isInCall ? 'disabled' : ''}`}
            onClick={handleStartVideoCall}
            disabled={isInCall}
          >
            <SvgIcon iconId="video-call" className="btn-icon" />
            Video
          </button>
        </div>
      </div>
    )
  }

  const shouldShowPopover = selectedChat?.type !== Channel && !isMyChat

  return (
    <>
      <div className="user-profile-header">
        {shouldShowPopover ? (
          <DynamicPopover
            triggerType="click"
            placement="bottom"
            trigger={
              <div className="user-info avatar-container clickable">
                <div className="user-profile">
                  <ChatAvatar
                    data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
                    name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
                    customClass="avatar"
                  />
                  {!isMyChat && selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}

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
              <ChatAvatar
                data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
                name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
                customClass="avatar"
              />
              {!isMyChat && selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}

              <div className="text-group" onClick={handleOpenDetailsModal}>
                <div className="name">
                  {`${selectedChat?.name} ${isMyChat ? '(ME)' : ''}`}
                  {selectedChat?.type !== DM && <SvgIcon iconId="dropdown-arrow" className="dropdown-icon" />}
                </div>
                <div className="status">{getStatusDisplay()}</div>
              </div>
            </div>
          </div>
        )}

        <div className="common-flex header-utilities">
          <div className="header-right-wrapper">
            <div className={`search-full ${isOpen ? 'active' : ''}`}>
              <div className="form-group w-100">
                <div className="Typeahead">
                  <div className="u-posRelative">
                    <input
                      className="search-input form-control-plaintext w-100"
                      type="text"
                      placeholder="Search anything .."
                      name="q"
                      autoFocus={isOpen}
                    />
                    {isOpen && (
                      <button type="button" className="close-search" onClick={() => setIsOpen(false)}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <span className="header-search" onClick={() => setIsOpen(true)}>
              <SvgIcon iconId="search" className="search-bar" />
            </span>
          </div>
          {!isMyChat && (
            <button
              className={`settings ${isInCall ? 'disabled' : ''}`}
              onClick={handleStartVideoCall}
              disabled={isInCall}
              title="Start video call"
            >
              <SvgIcon iconId="video-call" />
            </button>
          )}
          {!isMyChat && (
            <button
              className={`settings ${isInCall ? 'disabled' : ''}`}
              onClick={handleStartAudioCall}
              disabled={isInCall}
              title="Start audio call"
            >
              <SvgIcon iconId="call" />
            </button>
          )}
        </div>
        <ChannelDetailsModal detailsModal={detailModal} setDetailModal={setDetailModal} />
      </div>
    </>
  )
}

export default ChatHeader
