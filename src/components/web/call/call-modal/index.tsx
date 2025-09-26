import { useCallback, useEffect, useRef, useState, FC } from 'react'
import { Button, Modal, ModalBody } from 'reactstrap'
import { CHAT_CONSTANTS } from '../../../../constants'
import { CallParticipant, CallState, webrtcService } from '../../../../services/webrtc.service'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import CallControls from './CallControls'

interface CallModalProps {
  isOpen: boolean
  onClose: () => void
  isMinimized: boolean
  onMinimize: () => void
  onMaximize: () => void
}

const CallModal: FC<CallModalProps> = ({
  isOpen,
  onClose,
  isMinimized,
  onMinimize,
  onMaximize
}) => {
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())
  const [participants, setParticipants] = useState<Map<string, CallParticipant>>(new Map())
  const [callDuration, setCallDuration] = useState<string>('00:00')
  const [isMaximized, setIsMaximized] = useState<boolean>(false)
  const { user } = useAppSelector((store) => store.auth)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideosRef = useRef<Map<string, HTMLVideoElement>>(new Map())
  const remoteAudiosRef = useRef<Map<string, HTMLAudioElement>>(new Map())

  // Helper function to attach local video stream
  const attachLocalVideo = useCallback(() => {
    const video = localVideoRef.current
    if (video && callState.localStream && callState.callType === 'video') {
      if (video.srcObject !== callState.localStream) {
        video.srcObject = callState.localStream
        video.onloadedmetadata = () => {
          video.play().catch((error) => console.warn('Local video play error:', error))
        }
      }
    }
  }, [callState.localStream, callState.callType])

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
      if (video && callState.localStream && callState.callType === 'video') {
        video.srcObject = callState.localStream
        video.onloadedmetadata = () => {
          video.play().catch((error) => console.warn('Local video play error:', error))
        }
      } else if (callState.localStream) {
        timer = setTimeout(attachStream, 100)
      }
    }

    attachStream()
    return () => clearTimeout(timer)
  }, [callState.localStream, callState.callType, isMinimized])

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
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        attachLocalVideo()
        attachRemoteVideos()
      }, 100)
      
      return () => clearTimeout(timer)
    }
  }, [isMinimized, attachLocalVideo, attachRemoteVideos])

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

  const getCallStatusText = () => {
    switch (callState.callStatus) {
      case 'calling':
        return 'Calling...'
      case 'ringing':
        return 'Incoming call'
      case 'connected':
        return callDuration
      default:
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
            {callState.callType === 'video' && callState.localStream ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="minimized-video"
              />
            ) : (
              <div className="avatar-placeholder">
                {user?.name?.charAt(0)}
              </div>
            )}
          </div>
          <div className="call-details">
            <span className="caller-name">{getCallerName()}</span>
            <span className="call-time">{callDuration}</span>
          </div>
          <div className="minimized-controls">
            <Button
              color="link"
              size="sm"
              onClick={onMaximize}
              className="expand-btn"
            >
              <SvgIcon iconId="expand" />
            </Button>
            <Button
              color="danger"
              size="sm"
              onClick={handleEndCall}
              className="end-call-btns"
            >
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

  // Full modal view with maximize functionality
  return (
    <Modal
      isOpen={isOpen}
      toggle={() => { }}
      size="xl"
      centered
      backdrop="static"
      keyboard={false}
      className={`call-modal ${isMaximized ? 'maximize-screen' : ''}`}
    >
      <ModalBody className="p-0">
        <div className="call-container">
          {/* Call Header */}
          <div className="call-header">
            {/* <div className="call-info">
              <div className="call-status">
                {callState.callStatus === 'connected' && (
                  <span>Connected </span> 
                )}
              </div> 
            </div> */} 
            <div className="name-aligns">
              <h5>{getCallerName()}</h5>
              <span className="call-duration">{getCallStatusText()}</span>
            </div>
            <div className="call-actions">
              {isMaximized ? (
                <Button
                  color="link"
                  size="sm"
                  onClick={handleRestoreScreen}
                  className="expand-btn"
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
                    className="expand-btn"
                    title="Maximize"
                  >
                    <SvgIcon iconId="expand" />
                  </Button>
                  <Button
                    color="link"
                    size="sm"
                    onClick={onMinimize}
                    className="minimize-btn"
                    title="Minimize"
                  >
                    <SvgIcon iconId="minimize" />
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Video Area */}
          <div className="video-area">
            {callState.callType === 'video' ? (
              <div className="video-grid custom-scrollbar">
                {/* Local Video */}
                <div className="video-container local-video">
                  {callState.localStream && callState.localStream.getVideoTracks().length > 0 ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className={`video-element ${!callState.isVideoEnabled ? 'video-disabled' : ''}`}
                      onError={(e) => console.error('Local video error:', e.nativeEvent)}
                    />
                  ) : null}
                  {(!callState.isVideoEnabled || !callState.localStream?.getVideoTracks().length) && (
                    <div className="video-placeholder">
                      <div className="avatar-placeholder">{user?.name?.charAt(0)}</div>
                    </div>
                  )}
                  <div className="video-overlay">
                    <span className="participant-name">You</span>
                    {!callState.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                    {callState.callType === 'video' && !callState.isVideoEnabled && (
                      <SvgIcon iconId="video-off" className="video-off-indicator" />
                    )}
                  </div>
                </div>

                {/* Remote Videos */}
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
                        className={`video-element ${!participant.isVideoEnabled ? 'video-disabled' : ''}`}
                      />
                    ) : null}
                    {(!participant.isVideoEnabled || !participant.stream?.getVideoTracks().length) && (
                      <div className="video-placeholder">
                        <div className="avatar-placeholder">{participant.name.charAt(0)}</div>
                      </div>
                    )}
                    <div className="video-overlay">
                      <span className="participant-name">{participant.name}</span>
                      {!participant.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                      {callState.callType === 'video' && !participant.isVideoEnabled && (
                        <SvgIcon iconId="video-off" className="video-off-indicator" />
                      )}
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
  )
}

export default CallModal
