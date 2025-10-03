import { useCallback, useEffect, useRef, useState, FC } from 'react'
import { Button, Modal, ModalBody } from 'reactstrap'
import { CHAT_CONSTANTS } from '../../../../constants'
import { CallParticipant, CallState, webrtcService } from '../../../../services/webrtc.service'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import CallControls from './CallControls'
import { useDispatch } from 'react-redux'
import { setCallParticipants, setCurrentCallStatus } from '../../../../store/slices/chatSlice'

interface CallModalProps {
  isOpen: boolean
  onClose: () => void
  isMinimized: boolean
  onMinimize: () => void
  onMaximize: () => void
}

const CallModal: FC<CallModalProps> = ({ isOpen, onClose, isMinimized, onMinimize, onMaximize }) => {
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())
  const [participants, setParticipants] = useState<Map<string, CallParticipant>>(new Map())
  const [callDuration, setCallDuration] = useState<string>('00:00')
  const [isMaximized, setIsMaximized] = useState<boolean>(false)
  const [showVideoModal, setShowVideoModal] = useState(false)
  const [selectedVideoStream, setSelectedVideoStream] = useState<{
    stream: MediaStream | null
    name: string
    isLocal: boolean
  } | null>(null)
  const { user } = useAppSelector((store) => store.auth)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideosRef = useRef<Map<string, HTMLVideoElement>>(new Map())
  const remoteAudiosRef = useRef<Map<string, HTMLAudioElement>>(new Map())
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null)
  const dispatch = useDispatch()

  // Helper function to attach local video or screen share stream
  const attachLocalStream = useCallback(() => {
    const video = localVideoRef.current
    if (!video) return
    video.srcObject = null

    if (callState.isScreenSharing && callState.screenShareStream) {
      video.srcObject = callState.screenShareStream
    } else if (callState.callType === 'video' && callState.localStream && callState.isVideoEnabled) {
      video.srcObject = callState.localStream
    } else {
      video.srcObject = null
    }
  }, [
    callState.isScreenSharing,
    callState.screenShareStream,
    callState.callType,
    callState.localStream,
    callState.isVideoEnabled,
  ])

  // Helper function to attach remote video streams
  const attachRemoteVideos = useCallback(() => {
    if (callState.callType === 'video') {
      participants.forEach((participant, userId) => {
        if (participant.stream && userId !== user?.id) {
          const videoElement = remoteVideosRef.current.get(userId)
          if (videoElement && videoElement.srcObject !== participant.stream) {
            videoElement.srcObject = participant.stream
            videoElement.onloadedmetadata = () => {
              videoElement.play().catch((error) => console.warn('Remote video play error:', error))
            }
          }
        }
      })
    }
  }, [participants, user?.id, callState.callType])

  // Handle video click for fullscreen
  const handleVideoClick = useCallback((stream: MediaStream | null, name: string, isLocal: boolean) => {
    if (stream && stream.getVideoTracks().length > 0) {
      setSelectedVideoStream({ stream, name, isLocal })
      setShowVideoModal(true)
    }
  }, [])

  const handleCloseVideoModal = useCallback(() => {
    setShowVideoModal(false)
    setSelectedVideoStream(null)
  }, [])

  // Attach stream to fullscreen video
  useEffect(() => {
    if (showVideoModal && selectedVideoStream?.stream && fullscreenVideoRef.current) {
      const video = fullscreenVideoRef.current
      video.srcObject = selectedVideoStream.stream
      video.onloadedmetadata = () => {
        video.play().catch((error) => console.warn('Fullscreen video play error:', error))
      }
    }
  }, [showVideoModal, selectedVideoStream])

  useEffect(() => {
    participants.forEach((participant, userId) => {
      if (participant.stream && userId !== user?.id) {
        const audioElement = remoteAudiosRef.current.get(userId)
        if (audioElement && audioElement.srcObject !== participant.stream) {
          audioElement.srcObject = participant.stream
          audioElement.onloadedmetadata = () => {
            audioElement.play().catch((error) => console.warn('Audio play error:', error))
          }
        }
      }
    })
  }, [participants, user?.id, isMinimized])

  useEffect(() => {
    const unsubscribeState = webrtcService.onStateChange(setCallState)
    const unsubscribeParticipants = webrtcService.onParticipantUpdate(setParticipants)

    return () => {
      unsubscribeState()
      unsubscribeParticipants()
    }
  }, [])

  useEffect(() => {
    dispatch(
      setCallParticipants({
        participants: Array.from(participants.values()).map((p) => p.userId),
        channelId: callState.chatId,
        chatType: callState.chatType,
      }),
    )
  }, [participants, dispatch])

  // Update call duration
  useEffect(() => {
    let interval: NodeJS.Timeout

    if (callState.callStatus === 'connected') {
      const startTime = new Date()

      interval = setInterval(() => {
        const now = new Date()
        const diff = now.getTime() - startTime.getTime()
        const minutes = Math.floor(diff / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)
        setCallDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
      }, 1000)
    } else {
      setCallDuration('00:00')
    }

    return () => clearInterval(interval)
  }, [callState.callStatus])

  // Handle local video - Updated to reattach when minimized state changes
  useEffect(() => {
    let timer: NodeJS.Timeout

    const attachStream = () => {
      const video = localVideoRef.current
      if (video && callState.callType === 'video' && (callState.localStream || callState.screenShareStream)) {
        if (callState.isScreenSharing && callState.screenShareStream) {
          video.srcObject = callState.screenShareStream
        } else {
          video.srcObject = callState.localStream
        }
        video.onloadedmetadata = () => {
          video.play().catch((error) => console.warn('Local video play error:', error))
        }
      } else if (callState.localStream || callState.screenShareStream) {
        timer = setTimeout(attachStream, 100)
      }
    }

    attachStream()
    return () => clearTimeout(timer)
  }, [callState.localStream, callState.screenShareStream, callState.callType, isMinimized, callState.isScreenSharing])

  // Handle remote videos - Updated to reattach when minimized state changes
  useEffect(() => {
    if (callState.callType === 'video') {
      participants.forEach((participant, userId) => {
        if (participant.stream && userId !== user?.id) {
          const videoElement = remoteVideosRef.current.get(userId)
          if (videoElement) {
            videoElement.srcObject = participant.stream
            videoElement.onloadedmetadata = () => {
              videoElement.play().catch((error) => console.warn('Remote video play error:', error))
            }
          }
        }
      })
    }
  }, [participants, user?.id, callState.callType, isMinimized])

  // Additional effect to ensure streams are reattached when maximizing
  useEffect(() => {
    if (!isMinimized && callState.callType === 'video') {
      const timer = setTimeout(() => {
        attachLocalStream()
        attachRemoteVideos()
      }, 100)

      return () => clearTimeout(timer)
    }
  }, [isMinimized, attachLocalStream, attachRemoteVideos])

  useEffect(() => {
    if (callState.callStatus === 'ringing' && !callState.isInitiator) {
      const timer = setTimeout(() => {
        handleDeclineCall()
      }, CHAT_CONSTANTS.AUTO_DECLINE_CALL)

      return () => clearTimeout(timer)
    }
  }, [callState.callStatus, callState.isInitiator])

  useEffect(() => {
    if (callState.callStatus === 'calling' && callState.isInitiator) {
      const timer = setTimeout(() => {
        handleEndCall()
      }, CHAT_CONSTANTS.AUTO_DECLINE_CALL)
      return () => clearTimeout(timer)
    }
  }, [callState.callStatus, callState.isInitiator])

  const handleEndCall = async () => {
    await webrtcService.endCall()
    onClose()
  }

  const handleDeclineCall = async () => {
    await webrtcService.declineCall(callState.callId!)
    onClose()
  }

  const handleMaximizeScreen = () => {
    setIsMaximized(true)
  }

  const handleRestoreScreen = () => {
    setIsMaximized(false)
  }

  useEffect(() => {
    attachLocalStream()
  }, [attachLocalStream])

  useEffect(() => {
    const video = localVideoRef.current
    if (!video) return
    if (!callState.isScreenSharing && !callState.isVideoEnabled) {
      video.srcObject = null
      video.load()
    }
  }, [callState.isScreenSharing, callState.isVideoEnabled])

  const getCallStatusText = () => {
    switch (callState.callStatus) {
      case 'calling':
        dispatch(setCurrentCallStatus('calling'))
        return 'Calling...'
      case 'ringing':
        dispatch(setCurrentCallStatus('incoming'))
        return 'Incoming call'
      case 'connected':
        dispatch(setCurrentCallStatus('Running'))
        return callDuration
      default:
        dispatch(setCurrentCallStatus(''))
        return ''
    }
  }

  const getCallerName = () => {
    if (callState.chatType === 'dm' && !callState.isInitiator && callState.callStatus === 'connected' && user?.id) {
      const caller = Array.from(participants.values()).find((participant) => participant.userId !== user.id)
      return caller?.name || 'Caller'
    }
    return callState.chatName || 'Unknown'
  }

  const remoteParticipants = Array.from(participants.values()).filter((p) => p.userId !== user?.id)

  if (!isOpen || !callState.callId) return null

  // Minimized view
  if (isMinimized) {
    return (
      <div className="call-minimized">
        <div className="minimized-call-info">
          <div className="call-avatar">
            {callState.callType === 'video' && (callState.localStream || callState.screenShareStream) ? (
              <video ref={localVideoRef} autoPlay muted playsInline className="minimized-video" />
            ) : (
              <div className="avatar-placeholder">{user?.name?.charAt(0)}</div>
            )}
          </div>
          <div className="call-details">
            <span className="caller-name">{getCallerName()}</span>
            <span className="call-time">{callDuration}</span>
          </div>
          <div className="minimized-controls">
            <Button color="link" size="sm" onClick={onMaximize} className="expand-btn btn-button-glass">
              <SvgIcon iconId="expand" />
            </Button>
            <Button color="danger" size="sm" onClick={handleEndCall} className="end-call-btns">
              <SvgIcon iconId="phone-off" />
            </Button>
          </div>
        </div>
        <div style={{ display: 'none' }}>
          {remoteParticipants.map((participant) => (
            <audio
              key={participant.userId}
              ref={(el) => {
                if (el) {
                  remoteAudiosRef.current.set(participant.userId, el)
                }
              }}
              autoPlay
              playsInline
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        toggle={() => { }}
        size="sm"
        centered
        backdrop="static"
        keyboard={false}
        className={`call-modal ${isMaximized ? 'maximize-screen' : ''}`}
      >
        <ModalBody className="p-0">
          <div className="call-container">
            {/* Call Header */}
            <div className="call-header">
              <div className="name-aligns">
                {/* <h5>{getCallerName()}</h5> */}
                <span className="call-duration">{getCallStatusText()}</span>
              </div>
              <div className="call-actions">
                {isMaximized ? (
                  <Button
                    color="link"
                    size="sm"
                    onClick={handleRestoreScreen}
                    className="expand-btn btn-button-glass"
                    title="Restore"
                  >
                    <SvgIcon iconId="minimize" />
                  </Button>
                ) : (
                  <>
                    <Button
                      color="link"
                      size="sm"
                      onClick={handleMaximizeScreen}
                      className="expand-btn btn-button-glass"
                      title="Maximize"
                    >
                      <SvgIcon iconId="expand" />
                    </Button>
                    <Button
                      color="link"
                      size="sm"
                      onClick={onMinimize}
                      className="minimize-btn btn-button-glass"
                      title="Minimize"
                    >
                      <SvgIcon iconId="minimize" />
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="video-area">
              {callState.callType === 'video' ? (
                <div className="video-grid custom-scrollbar">
                  <div className="video-container local-video">
                    {callState.isScreenSharing && callState.screenShareStream ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className="video-element"
                        onClick={() => handleVideoClick(callState.screenShareStream, 'You (Screen Sharing)', true)}
                        style={{ cursor: 'pointer' }}
                      />
                    ) : callState.localStream && callState.localStream.getVideoTracks().length > 0 ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className={`video-element ${!callState.isVideoEnabled ? 'video-disabled' : ''}`}
                        onClick={() => callState.isVideoEnabled && handleVideoClick(callState.localStream, 'You', true)}
                        style={{ cursor: callState.isVideoEnabled ? 'pointer' : 'default' }}
                      />
                    ) : null}
                    {!callState.isVideoEnabled && !callState.isScreenSharing && (
                      <div className="video-placeholder">
                        <div className="avatar-placeholder">{user?.name?.charAt(0)}</div>
                        {!callState.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                        {callState.callType === 'video' && !callState.isVideoEnabled && !callState.isScreenSharing && (
                          <SvgIcon iconId="video-off" className="video-off-indicator" />
                        )}
                      </div>
                    )}
                    <div className="video-overlay">
                      <span className="participant-name">You {callState.isScreenSharing ? 'Screen Sharing' : ''}</span>
                    </div>
                  </div>

                  {remoteParticipants.map((participant) => (
                    <div key={participant.userId} className="video-container remote-video">
                      {participant.stream && participant.stream.getVideoTracks().length > 0 ? (
                        <video
                          ref={(el) => {
                            if (el) {
                              remoteVideosRef.current.set(participant.userId, el)
                            }
                          }}
                          autoPlay
                          playsInline
                          className={`video-element${!participant.isVideoEnabled ? ' video-disabled' : ''}`}
                          onClick={() =>
                            participant.isVideoEnabled &&
                            participant.stream &&
                            handleVideoClick(participant.stream, participant.name, false)
                          }
                          style={{ cursor: participant.isVideoEnabled ? 'pointer' : 'default' }}
                        />
                      ) : null}
                      {(!participant.isVideoEnabled || !participant.stream?.getVideoTracks().length) && (
                        <div className="video-placeholder">
                          <div className="avatar-placeholder">{participant.name.charAt(0)}</div>
                          {!participant.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                          {callState.callType === 'video' && !participant.isVideoEnabled && (
                            <SvgIcon iconId="video-off" className="video-off-indicator" />
                          )}
                        </div>
                      )}
                      <div className="video-overlay">
                        <span className="participant-name">{participant.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Audio Call UI */
                <div className="audio-call-ui">
                  <div className="audio-participants custom-scrollbar-side-panel">
                    <div className="participant-avatar local">
                      <div className="avatar-circle">{user?.name?.charAt(0)}</div>
                      <span className="participant-name">You</span>
                      {!callState.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                    </div>
                    {remoteParticipants.map((participant) => (
                      <div key={participant.userId} className="participant-avatar remote">
                        <div className="avatar-circle">
                          {participant.avatar ? (
                            <img src={participant.avatar} alt={participant.name} />
                          ) : (
                            participant.name.charAt(0)
                          )}
                        </div>
                        <span className="participant-name">{participant.name}</span>
                        <audio
                          ref={(el) => {
                            if (el) {
                              remoteAudiosRef.current.set(participant.userId, el)
                            }
                          }}
                          autoPlay
                          playsInline
                          style={{ display: 'none' }}
                        />
                        {!participant.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Call Controls */}
            <CallControls callState={callState} onClose={onClose} />
          </div>
        </ModalBody>
      </Modal>

      {/* Fullscreen Video Modal */}
      {showVideoModal && selectedVideoStream && (
        <div
          className="image-modal-overlay fixed inset-0 bg-black flex items-center justify-center z-50"
          onClick={handleCloseVideoModal}
        >
          <div className="gallery-container max-w-6xl w-full h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <button
              className="image-close-button absolute top-4 right-4 text-white text-2xl font-bold bg-black bg-opacity-70 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-90 transition z-10"
              onClick={handleCloseVideoModal}
            >
              ✕
            </button>

            <div className="absolute top-4 left-4 text-white text-lg bg-black bg-opacity-70 px-3 py-1 rounded z-10">
              {selectedVideoStream.name}
            </div>

            <video
              ref={fullscreenVideoRef}
              autoPlay
              muted={selectedVideoStream.isLocal}
              playsInline
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                borderRadius: '8px',
                display: 'block',
                margin: '0 auto',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}

export default CallModal
