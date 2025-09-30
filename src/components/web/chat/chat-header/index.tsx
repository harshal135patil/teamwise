import { formatDistanceToNow } from 'date-fns' // Import date-fns for formatting
import { useEffect, useRef, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { Channel, DM, RoleType } from '../../../../constants'
import { webrtcService } from '../../../../services/webrtc.service'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import DynamicPopover from '../../../../shared/popover'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { unmuteChat } from '../../../../store/slices/chatSlice'
import { Message } from '../../../../types/common'
import { getPlainTextFromMessage } from '../../../../utils'
import { useGlobalRedirect } from '../../../../utils/hooks/useGlobalRedirect'
import { isChatMuted } from '../../../../utils/mute-utils'
import ChannelDetailsModal from '../modals/ChannelDetailsModal'
import MuteChatModal from '../modals/MuteChatModal'
import { setSearchInput } from '../../../../store/slices/shortCutKeySlice'
import { setSidebarToggle } from '../../../../store/slices/admin/layoutSlice'

const ChatHeader = () => {
  const { selectedChat, mutedChats } = useAppSelector((store) => store.chat)
  const { userStatus } = useAppSelector((store) => store.userStatus)
  const { user } = useAppSelector((store) => store.auth)
  const { team } = useAppSelector((store) => store.team)
  const dispatch = useAppDispatch()
  const { searchInput } = useAppSelector((state) => state.shortCutKey)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [addMembersModal, setAddMembersModal] = useState(false)
  const { sidebarToggle } = useAppSelector((store) => store.admin_layout)

  const userStatusData = selectedChat?.id ? userStatus[selectedChat.id] : { status: 'offline', lastSeen: null }
  const status = userStatusData?.status || 'offline'
  const lastSeen = userStatusData?.lastSeen

  const [detailModal, setDetailModal] = useState(false)
  const [muteModal, setMuteModal] = useState(false)
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const isInCall = webrtcService.isInCall()
  const { currentUserRole } = useAppSelector((store) => store.channel)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )

  const { mutate: unmuteChatMutate } = mutations.useUnmuteChat()

  const isMuted = selectedChat ? isChatMuted(mutedChats, selectedChat.id, selectedChat.type) : false
  const chatKey = selectedChat ? `${selectedChat.type}_${selectedChat.id}` : ''
  const muteInfo = mutedChats[chatKey]

  const handleStartVideoCall = async () => {
    if (!selectedChat || !user || isInCall) return
    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat?.id, selectedChat?.name, chatType, 'video', user, team?.id)
  }

  const handleStartAudioCall = async () => {
    if (!selectedChat || !user || isInCall) return
    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat?.id, selectedChat?.name, chatType, 'audio', user, team?.id)
  }

  const handleOpenDetailsModal = () => {
    if (selectedChat?.type === DM) return
    setDetailModal(true)
  }

  const handleMuteClick = () => {
    setMuteModal(true)
  }

  const handleUnmuteClick = () => {
    if (!selectedChat) return

    unmuteChatMutate(
      {
        target_id: selectedChat.id,
        target_type: selectedChat.type,
      },
      {
        onSuccess: () => {
          dispatch(unmuteChat({ target_id: selectedChat.id, target_type: selectedChat.type }))
        },
      },
    )
  }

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

  useEffect(() => {
    if (searchInput && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [searchInput])

  const renderPopoverContent = () => {
    if (selectedChat?.type === Channel || isMyChat) {
      return null
    }

    return (
      <div className="user-profile-popover">
        <div className="popover-header">
          <ChatAvatar data={selectedChat} name={selectedChat} customClass="popover-avatar" />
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

  // New search implementation
  const [searchTerm, setSearchTerm] = useState('')
  const { redirectToMessage } = useGlobalRedirect()

  useEffect(() => {
    dispatch(setSearchInput(false))
  }, [selectedChat])

  // Determine search params based on selected chat
  const getSearchParams = () => {
    if (!selectedChat) return null // Skip for self-chat if not applicable

    const params: any = {
      query: searchTerm,
      scope: selectedChat.type === Channel ? 'channel' : 'dm',
      limit: 5,
      offset: 0,
    }

    if (selectedChat.type === Channel) {
      params.channel_id = selectedChat.id
    } else {
      params.recipient_id = selectedChat.id
    }

    return params
  }

  const searchParams = getSearchParams()
  const { data: searchResults, isLoading: isSearchLoading } = queries.useSearchMessages(
    { ...searchParams },
    { enabled: !!searchTerm && searchTerm.length >= 1 && searchInput && !!searchParams },
  )

  // Highlight function from reference
  const highlightSearchTerm = (text: string) => {
    if (!searchTerm || !text) return text

    const regex = new RegExp(`(${searchTerm})`, 'gi')
    const parts = text.split(regex)

    return parts.map((part, index) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <mark key={index} className="search-highlight">
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  // Format date from reference
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  // Handle click on result
  const handleResultClick = (message: Message) => {
    redirectToMessage(String(message.id), selectedChat)
    dispatch(setSearchInput()) // Close search after click
    setSearchTerm('') // Clear search
  }

  // Clear search when closing
  useEffect(() => {
    if (!searchInput) {
      setSearchTerm('')
    }
  }, [searchInput])

  const onToggle = () => {
    dispatch(setSidebarToggle(!sidebarToggle))
  }

  return (
    <>
      <div className="user-profile-header">
        <div className={`apps-toggle ${!sidebarToggle ? 'close-toggle' : 'open-toggle'}`}>
          <div className="apps-toggle-icon" onClick={onToggle}>
            <SvgIcon iconId="arrow-right" className="apps-menu-icon" />
          </div>
        </div>
        {shouldShowPopover ? (
          <DynamicPopover
            triggerType="click"
            placement="bottom"
            trigger={
              <div className="user-info avatar-container clickable">
                <div className="user-profile">
                  <div className="position-relative">
                    <ChatAvatar
                      data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
                      name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
                      customClass="avatar"
                    />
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
              <ChatAvatar
                data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
                name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
                customClass="avatar"
              />
              {!isMyChat && selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}

              <div className="text-group" onClick={handleOpenDetailsModal}>
                <div className="name">{`${selectedChat?.name} ${isMyChat ? '(ME)' : ''}`}</div>
                <div className="status">{getStatusDisplay()}</div>
              </div>
            </div>
          </div>
        )}

        <div className="common-flex header-utilities">
          <div className="header-right-wrapper">
            <div className={`search-full ${searchInput ? 'active' : ''}`}>
              <div className="form-group w-100">
                <div className="Typeahead">
                  <div className="u-posRelative">
                    <input
                      ref={searchInputRef}
                      className="search-input form-control-plaintext w-100"
                      type="text"
                      placeholder="Search anything .."
                      name="q"
                      autoFocus={searchInput}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchInput && (
                      <button type="button" className="close-search" onClick={() => dispatch(setSearchInput())}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Search Results Dropdown */}
              {searchInput && searchTerm.length > 0 && (
                <div className="search-results-dropdown">
                  {isSearchLoading ? (
                    <div className="loading">Searching...</div>
                  ) : searchResults && searchResults?.messages?.length > 0 ? (
                    searchResults.messages.map((message: Message) => (
                      <div key={message.id} className="message-result" onClick={() => handleResultClick(message)}>
                        <div className="message-header">
                          <span className="sender-name">{message.sender?.name || 'You'}</span>
                          <span className="message-time">{formatDate(message.created_at)}</span>
                        </div>
                        <div className="message-content">
                          {highlightSearchTerm(getPlainTextFromMessage(message.content))}
                        </div>
                      </div>
                    ))
                  ) : searchResults ? (
                    <div className="no-results">No messages found.</div>
                  ) : null}
                  {searchResults && searchResults.pagination.hasMore && (
                    <button className="border-1 rounded-2 fs-7" onClick={() => ''}>
                      Load More
                    </button>
                  )}
                </div>
              )}
            </div>
            <span className="header-search" onClick={() => dispatch(setSearchInput())}>
              <SvgIcon iconId="search-sidebar" className="search-bar" />
            </span>
          </div>
          {!isMyChat && (
            <button
              className={`settings ${isInCall ? 'disabled' : ''}`}
              onClick={handleStartVideoCall}
              disabled={isInCall}
              title="Start video call"
            >
              <SvgIcon className="call-icon" iconId="video-call" />
            </button>
          )}
          {!isMyChat && (
            <button
              className={`settings ${isInCall ? 'disabled' : ''}`}
              onClick={handleStartAudioCall}
              disabled={isInCall}
              title="Start audio call"
            >
              <SvgIcon className="call-icon" iconId="call" />
            </button>
          )}
          {!isMyChat && (
            <button
              className="settings mute-chat "
              onClick={isMuted ? handleUnmuteClick : handleMuteClick}
              title={isMuted ? 'Unmute chat' : 'Mute chat'}
            >
              <SvgIcon className="fill-none" iconId={isMuted ? 'unmute' : 'mute-chat'} />
            </button>
          )}
          {selectedChat?.type === Channel && currentUserRole === RoleType.Admin && (
            <button className="settings" onClick={() => setAddMembersModal(true)}>
              <SvgIcon iconId="user-add" className="common-svg-hw user-add" />
            </button>
          )}
        </div>
        <ChannelDetailsModal
          detailsModal={detailModal}
          setDetailModal={setDetailModal}
          addMembersModal={addMembersModal}
          setAddMembersModal={setAddMembersModal}
        />
        <MuteChatModal
          isOpen={muteModal}
          toggle={() => setMuteModal(false)}
          targetId={selectedChat?.id || ''}
          targetType={
            selectedChat?.type === Channel ? 'channel' : selectedChat?.type === DM ? 'dm' : selectedChat?.type || ''
          }
          onMuteSuccess={() => setMuteModal(false)}
        />
      </div>
    </>
  )
}

export default ChatHeader
