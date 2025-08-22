import React, { useEffect, useRef, useState } from 'react'
import { Modal, ModalBody, Button, Badge } from 'reactstrap'
import { useAppSelector } from '../../../store/hooks'
import { CallParticipant, CallState, webrtcService } from '../../../services/webrtc.service'
import { SvgIcon } from '../../../shared/icons'

interface CallModalProps {
  isOpen: boolean
  onClose: () => void
}

const CallModal: React.FC<CallModalProps> = ({ isOpen, onClose }) => {
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())
  const [participants, setParticipants] = useState<Map<string, CallParticipant>>(new Map())
  const [callDuration, setCallDuration] = useState<string>('00:00')
  const { user } = useAppSelector((store) => store.auth)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  console.log("🚀 ~ CallModal ~ localVideoRef:", localVideoRef)
  const remoteVideosRef = useRef<Map<string, HTMLVideoElement>>(new Map())
  console.log("🚀 ~ CallModal ~ remoteVideosRef:", remoteVideosRef)

  const remoteAudiosRef = useRef<Map<string, HTMLAudioElement>>(new Map())

  // New useEffect for audio streams (in audio mode)
  useEffect(() => {
    if (callState.callType === 'audio') {
      participants.forEach((participant, userId) => {
        if (participant.stream && userId !== user?.id) {
          const audioElement = remoteAudiosRef.current.get(userId)
          if (audioElement) {
            audioElement.srcObject = participant.stream
            audioElement.onloadedmetadata = () => {
              audioElement.play().catch((error) => console.warn('Audio play error:', error))
            }
          }
        }
      })
    }
  }, [participants, user?.id, callState.callType])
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
      const startTime = new Date() // Use current time as start when connected

      interval = setInterval(() => {
        const now = new Date()

        const diff = now.getTime() - startTime.getTime()

        const minutes = Math.floor(diff / 60000)

        const seconds = Math.floor((diff % 60000) / 1000)

        setCallDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
      }, 1000)
    } else {
      setCallDuration('00:00') // Reset duration if not connected
    }

    return () => clearInterval(interval)
  }, [callState.callStatus])

  // Handle local video
useEffect(() => {
  let timer: NodeJS.Timeout

  const attachStream = () => {
    const video = localVideoRef.current
    if (video && callState.localStream) {
      video.srcObject = callState.localStream
      video.onloadedmetadata = () => {
        video.play().catch((error) => console.warn('Local video play error:', error))
      }
    } else {
      timer = setTimeout(attachStream, 100) // retry until video is mounted
    }
  }

  attachStream()

  return () => clearTimeout(timer)
}, [callState.localStream])

  // Handle remote videos
  useEffect(() => {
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
  }, [participants, user?.id])

  useEffect(() => {
    if (callState.callStatus === 'ringing' && !callState.isInitiator) {
      const timer = setTimeout(() => {
        handleDeclineCall()
      }, 20000)

      return () => clearTimeout(timer)
    }
  }, [callState.callStatus, callState.isInitiator])

  useEffect(() => {
    if (callState.callStatus === 'calling' && callState.isInitiator) {
      const timer = setTimeout(() => {
        handleEndCall() // or show a "no answer" notice to the user
      }, 20000)
      return () => clearTimeout(timer)
    }
  }, [callState.callStatus, callState.isInitiator])

  const handleEndCall = async () => {
    await webrtcService.endCall()
    onClose()
  }

  const handleAcceptCall = async () => {
    if (user) {
      await webrtcService.acceptCall(callState.callId!, user)
    }
  }

  const handleDeclineCall = async () => {
    await webrtcService.declineCall(callState.callId!)
    onClose()
  }

  const handleToggleVideo = async () => {
    await webrtcService.toggleVideo()
  }

  const handleToggleAudio = async () => {
    await webrtcService.toggleAudio()
  }

  const handleStartScreenShare = async () => {
    await webrtcService.startScreenShare()
  }

  const handleStopScreenShare = async () => {
    await webrtcService.stopScreenShare()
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

  return (
    <Modal
      isOpen={isOpen}
      toggle={onClose}
      size="xl"
      centered
      backdrop="static"
      keyboard={false}
      className="call-modal"
    >
      <ModalBody className="p-0">
        <div className="call-container">
          {/* Call Header */}
          <div className="call-header">
            <div className="call-info">
              <h5 className="mb-1">{getCallerName()}</h5>
              <div className="call-status">
                {callState.callStatus === 'connected' && (
                  <Badge color="success" className="me-2">
                    <SvgIcon iconId="phone" className="me-1" />
                    Connected
                  </Badge>
                )}
                <span className="call-duration">{getCallStatusText()}</span>
              </div>
            </div>
            {/* <div className="participants-count">
              <SvgIcon iconId="users" className="me-1" />
              {participants.size}
            </div> */}
          </div>

          {/* Video Area */}
          <div className="video-area">
            {callState.callType === 'video' ? (
              <div className="video-grid">
                {/* Local Video */}
                <div className="video-container local-video">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`video-element ${!callState.isVideoEnabled ? 'video-disabled' : ''}`}
                    onError={(e) => console.error('Local video error:', e.nativeEvent)}
                  />
                  {!callState.isVideoEnabled && (
                    <div className="video-placeholder">
                      <div className="avatar-placeholder">{user?.name?.charAt(0)}</div>
                    </div>
                  )}
                  <div className="video-overlay">
                    <span className="participant-name">You</span>
                    {!callState.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                  </div>
                </div>

                {/* Remote Videos */}
                {remoteParticipants.map((participant) => (
                  <div key={participant.userId} className="video-container remote-video">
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
                    {!participant.isVideoEnabled && (
                      <div className="video-placeholder">
                        <div className="avatar-placeholder">{participant.name.charAt(0)}</div>
                      </div>
                    )}
                    <div className="video-overlay">
                      <span className="participant-name">{participant.name}</span>
                      {!participant.isAudioEnabled && <SvgIcon iconId="mic-off" className="muted-indicator" />}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Audio Call UI */
              <div className="audio-call-ui">
                <div className="audio-participants">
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
          <div className="call-controls">
            {callState.callStatus === 'ringing' && !callState.isInitiator ? (
              /* Incoming Call Controls */
              <div className="incoming-call-controls">
                <Button color="success" size="lg" onClick={handleAcceptCall} className="control-btn accept-btn">
                  <SvgIcon iconId="phone" />
                </Button>
                <Button color="danger" size="lg" onClick={handleDeclineCall} className="control-btn decline-btn">
                  <SvgIcon iconId="phone-off" />
                </Button>
              </div>
            ) : (
              /* Active Call Controls */
              <div className="active-call-controls">
                <Button
                  color={callState.isAudioEnabled ? 'secondary' : 'danger'}
                  onClick={handleToggleAudio}
                  className="control-btn"
                  title={callState.isAudioEnabled ? 'Mute' : 'Unmute'}
                >
                  <SvgIcon iconId={callState.isAudioEnabled ? 'mic' : 'mic-off'} />
                </Button>

                {callState.callType === 'video' && (
                  <Button
                    color={callState.isVideoEnabled ? 'secondary' : 'danger'}
                    onClick={handleToggleVideo}
                    className="control-btn"
                    title={callState.isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
                  >
                    <SvgIcon iconId={callState.isVideoEnabled ? 'video' : 'video-off'} />
                  </Button>
                )}

                {callState.callStatus === 'connected' && callState.callType === 'video' && (
                  <Button
                    color="secondary"
                    onClick={callState.isScreenSharing ? handleStopScreenShare : handleStartScreenShare}
                    className="control-btn"
                    title={callState.isScreenSharing ? 'Stop sharing' : 'Share screen'}
                  >
                    <SvgIcon iconId={callState.isScreenSharing ? 'monitor-off' : 'monitor'} />
                  </Button>
                )}
                <Button color="danger" onClick={handleEndCall} className="control-btn end-call-btn" title="End call">
                  <SvgIcon iconId="phone-off" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </ModalBody>
    </Modal>
  )
}

export default CallModal
