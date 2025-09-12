import React, { useState, useEffect, useMemo, JSX } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import { SvgIcon } from '../../../../../shared/icons'
import { useAppSelector } from '../../../../../store/hooks'
import MessageWrapper from './MessageWrapper'
import { socket } from '../../../../../services/socket-setup'
import { CallState, webrtcService } from '../../../../../services/webrtc.service'

interface CallMessageProps extends BaseMessageProps { }

const CallMessage: React.FC<CallMessageProps> = (props) => {
  const { message } = props;
  const { user } = useAppSelector((store) => store.auth)
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())

  const callMetadata = message.metadata || {}
  const callKind = callMetadata.call_kind || 'audio'
  const callStatus = callMetadata.call_status || 'ended'
  const durationSec = callMetadata.duration_sec || null
  const recipientView = callMetadata.recipient_view || null
  const isChannelCall = !!message.channel_id
  const callId = callMetadata.call_id
  const participantCount = callMetadata.participant_count || 1
  const callAcceptedTime = callMetadata.call_accepted_time // When call was actually accepted

  // Track if current user is in this specific call
  const isCurrentUserInCall = useMemo(() => {
    return callState?.callId === callId && callState?.isInCall
  }, [callState, callId])

  // Track if current user has ever joined this call
  const hasUserEverJoinedThisCall = webrtcService.wasInCall(callId)

  // Track individual duration for current user
  const [individualDuration, setIndividualDuration] = useState<number | null>(null)
  const [callDuration, setCallDuration] = useState<number | null>(null)
  const [isCallActive, setIsCallActive] = useState<boolean>(callStatus === 'ongoing')

  useEffect(() => {
    const unsubscribe = webrtcService.onStateChange((newState) => {
      setCallState(newState)
    })
    return () => {
      unsubscribe()
    }
  }, [])

  // Calculate individual duration while in call (from user's join time)
  useEffect(() => {
    if (isCurrentUserInCall && callState?.individualJoinTime) {
      const updateIndividualDuration = () => {
        const now = new Date()

        // For initiators, use call accepted time instead of their join time
        let startTime: Date
        if (callState.isInitiator && callAcceptedTime) {
          // Initiator's time should start from when call was accepted, not initiated
          startTime = new Date(callAcceptedTime)
        } else if (callState.individualJoinTime) {
          // For non-initiators, use their actual join time
          startTime = new Date(callState.individualJoinTime)
        } else {
          setIndividualDuration(null)
          return
        }

        const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000)
        setIndividualDuration(Math.max(0, duration))
      }

      updateIndividualDuration()
      const interval = setInterval(updateIndividualDuration, 1000)
      return () => clearInterval(interval)
    } else if (!isCurrentUserInCall) {
      setIndividualDuration(null)
    }
  }, [isCurrentUserInCall, callState?.individualJoinTime, callState?.isInitiator, callAcceptedTime])

  // Calculate overall call duration for ongoing calls (from acceptance time)
  useEffect(() => {
    if (callStatus === 'ongoing' && callAcceptedTime) {
      const updateCallDuration = () => {
        const now = new Date()
        const acceptedTime = new Date(callAcceptedTime)
        const duration = Math.floor((now.getTime() - acceptedTime.getTime()) / 1000)
        setCallDuration(duration)
      }

      updateCallDuration()
      const interval = setInterval(updateCallDuration, 1000)
      return () => clearInterval(interval)
    } else {
      setCallDuration(null)
    }
  }, [callStatus, callAcceptedTime])

  // Listen for call updates
  useEffect(() => {
    const handleCallUpdate = (updatedMessage: any) => {
      if (updatedMessage.id === message.id) {
        // Update local state based on message metadata
        setIsCallActive(updatedMessage.metadata?.call_status === 'ongoing')
      }
    }

    socket.on('message-updated', handleCallUpdate)
    return () => {
      socket.off('message-updated', handleCallUpdate)
    }
  }, [message.id])

  useEffect(() => {
    const handleCallEnded = (data: { callId: string }) => {
      if (data.callId === callId) {
        setIsCallActive(false);
        setCallDuration(null);
        setIndividualDuration(null);
        webrtcService.endCall();
      }
    };

    socket.on('call-ended', handleCallEnded);
    return () => {
      socket.off('call-ended', handleCallEnded);
    };
  }, [callId]);

  const isCurrentUserSender = message.sender_id === user?.id

  const formatDuration = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getCallStatusText = (): string | JSX.Element => {
    // Handle ongoing calls
    if (callStatus === 'ongoing') {
      if (isCurrentUserInCall) {
        // User is in the call - show individual duration
        if (individualDuration !== null && individualDuration > 0) {
          return (
            <>
              In Call • {formatDuration(individualDuration)}
            </>
          )
        }
        return 'In Call'
      } else if (isChannelCall) {
        // Channel call - user not in call
        if (participantCount >= 2) {
          return 'Join Now' // This will be handled as a button
        }
        return `In Call (${participantCount} participant${participantCount !== 1 ? 's' : ''})`
      } else {
        // DM call - show overall call duration for non-participants
        if (callDuration !== null && callDuration > 0) {
          return (
            <>
              In Call • {formatDuration(callDuration)}
            </>
          )
        }
        return 'In Call'
      }
    }

    // Handle calling status (before acceptance)
    if (callStatus === 'calling') {
      if (isCurrentUserSender) {
        return 'Calling...'
      } else {
        return 'Incoming call'
      }
    }

    // Handle ended calls with duration
    if (callStatus === 'ended' && durationSec && durationSec > 1 && hasUserEverJoinedThisCall) {
      return formatDuration(durationSec)
    }

    // Handle ended calls without duration (no answer/missed)
    if (callStatus === 'ended' && (!durationSec || durationSec <= 1 || !hasUserEverJoinedThisCall)) {
      if (isCurrentUserSender) {
        return 'No answer'
      } else {
        return 'Missed call'
      }
    }

    // Handle explicit missed call states
    if (recipientView === 'missed' || callStatus === 'missed') {
      if (isCurrentUserSender) {
        return 'No answer'
      } else {
        return 'Missed call'
      }
    }

    if (callStatus === 'no_answer') {
      return isCurrentUserSender ? 'No answer' : 'Missed call'
    }

    return 'Call ended'
  }

  const getCallIcon = (): string => {
    if (callStatus === 'ongoing') {
      if (isCurrentUserInCall) {
        return callKind === 'video' ? 'video-call-active' : 'voice-call-active'
      }
      return callKind === 'video' ? 'video-call' : 'voice-call'
    }

    if (callStatus === 'calling') {
      return callKind === 'video' ? 'video-call' : 'voice-call'
    }

    const isMissedCall = recipientView === 'missed' ||
      callStatus === 'missed' ||
      (callStatus === 'ended' && (!durationSec || durationSec <= 1)) ||
      (callStatus === 'ended' && !hasUserEverJoinedThisCall)

    if (isMissedCall) return 'missed-call'

    return callKind === 'video' ? 'video-call' : 'voice-call'
  }

  const getCallStatusClass = (): string => {
    if (callStatus === 'ongoing') {
      if (isCurrentUserInCall) {
        return 'ongoing-call'
      }
      return 'joinable-call'
    }

    if (callStatus === 'calling') {
      return 'calling-status'
    }

    const isMissedCall = recipientView === 'missed' ||
      callStatus === 'missed' ||
      (callStatus === 'ended' && (!durationSec || durationSec <= 1)) ||
      (callStatus === 'ended' && !hasUserEverJoinedThisCall)

    if (isMissedCall) return 'missed-call'
    if (callStatus === 'ended' && durationSec && durationSec > 1) return 'answered-call'
    return 'no-answer-call'
  }

  const getCallTypeText = (): string => {
    return callKind === 'video' ? 'Video call' : 'Voice call'
  }

  const handleJoinCall = () => {
    if (isChannelCall && callStatus === 'ongoing' && !isCurrentUserInCall) {
      // Emit rejoin call event
      socket.emit('rejoin-call', {
        callId: callId,
        channelId: message.channel_id,
        user: {
          userId: user?.id,
          name: user?.name,
          avatar: user?.avatar,
          callType: callKind
        }
      })
    }
  }

  const shouldShowJoinButton = isChannelCall &&
    callStatus === 'ongoing' &&
    !isCurrentUserInCall &&
    participantCount >= 1

  const callStatusContent = shouldShowJoinButton ? (
    <button
      className="join-now-button"
      onClick={handleJoinCall}
      style={{
        marginLeft: '10px',
        padding: '4px 8px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '12px'
      }}
    >
      Join Now ({participantCount} in call)
    </button>
  ) : (
    typeof getCallStatusText() === 'string' ? getCallStatusText() : getCallStatusText()
  )

  return (
    <MessageWrapper {...props}>
      <div
        className={`call-message ${getCallStatusClass()} ${shouldShowJoinButton ? 'clickable' : ''}`}
        onClick={shouldShowJoinButton ? handleJoinCall : undefined}
        style={shouldShowJoinButton ? { cursor: 'pointer' } : undefined}
      >
        <div className="call-message-content">
          <div className="call-icon-wrapper">
            <SvgIcon iconId={getCallIcon()} className="call-icon" />
          </div>
          <div className="call-details">
            <div className="call-type">
              {getCallTypeText()}
            </div>
            <div className="call-status">
              {callStatusContent}
            </div>
          </div>
        </div>
      </div>
    </MessageWrapper>
  )
}

export default CallMessage