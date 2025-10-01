import { useEffect, useState, FC } from 'react'
import { Button, Toast, ToastBody } from 'reactstrap'
import { CallState, webrtcService } from '../../../services/webrtc.service'
import { SvgIcon } from '../../../shared/icons'

interface CallNotificationProps {
  onAccept: () => void
  onDecline: () => void
  onEndAndAccept?: () => void  // New prop for ending current call and accepting new one
  isVisible: boolean
}

const CallNotification: FC<CallNotificationProps> = ({
  isVisible,
  onAccept,
  onDecline,
  onEndAndAccept
}) => {
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())

  // Determine if user is busy (in a call) and has a waiting incoming call
  const isBusyWithIncomingCall = callState.isInCall && callState.waitingIncoming

  // Get the display name for the incoming call
  let displayedName = 'Caller'
  let callType = 'voice'

  if (isBusyWithIncomingCall && callState.waitingIncoming) {
    // Use waiting incoming call data
    displayedName = callState.waitingIncoming.initiator.name
    callType = callState.waitingIncoming.callType
  } else if (callState.chatType === 'dm' && callState.participants && callState.participants.size > 0) {
    displayedName = Array.from(callState.participants.values())[0].name || 'Caller'
    callType = callState.callType
  } else if (callState.chatType === 'channel') {
    displayedName = callState.chatName || 'Channel'
    callType = callState.callType
  }

  // Get avatar initial
  let avatarInitial = 'U'
  if (isBusyWithIncomingCall && callState.waitingIncoming) {
    avatarInitial = callState.waitingIncoming.initiator.name?.charAt(0) || 'U'
  } else if (callState.participants.size > 0 && callState.chatType === 'dm') {
    avatarInitial = Array.from(callState.participants.values())[0].name?.charAt(0) || 'U'
  } else if (callState.chatType === 'channel') {
    avatarInitial = callState.chatName?.charAt(0) || 'C'
  }

  useEffect(() => {
    const unsubscribe = webrtcService.onStateChange(setCallState)
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      }
    }
  }, [])

  // useEffect(() => {
  //   if (callState.callStatus === 'ringing' && !callState.isInitiator) {
  //     setIsVisible(true)
  //     // NotificationService.playCallSound();
  //   } else {
  //     setIsVisible(false)
  //     // NotificationService.stopCallSound(); // Stop the sound when no longer ringing
  //   }
  // }, [callState.callStatus, callState.isInitiator])

  if (!isVisible) return null

  return (
    <div className="call-notification-overlay">
      <Toast isOpen={isVisible} className="call-notification-toast">
        <ToastBody>
          <div className="incoming-call-notification">
            <div className="call-info">
              <div className="caller-avatar">
                {avatarInitial}
              </div>
              <div className="call-details">
                <h6>{displayedName}</h6>
                <span className="call-description">
                  {isBusyWithIncomingCall ? 'Incoming call while busy' : `Incoming ${callType} call`}
                </span>
              </div>
            </div>
            <div className="call-actions">
              {isBusyWithIncomingCall ? (
                // Show "End & Accept" and "Decline" when user is busy
                <>
                  <div className=''>
                    <Button
                      color="success"
                      size="sm"
                      onClick={onEndAndAccept}
                      className=""
                      title="End current call and accept new call"
                    >
                      <SvgIcon iconId="phone" />
                      {/* <span className="ms-1">End & Accept</span> */}
                    </Button>
                    <Button
                      color="success"
                      size="sm"
                      onClick={onEndAndAccept}
                      className=""
                      title="End current call and accept new call"
                    >
                      <SvgIcon iconId="phone" />
                      <span className="ms-1">End & Accept</span>
                    </Button>
                  </div>
                  <Button
                    color="danger"
                    size="sm"
                    onClick={onDecline}
                    title="Decline incoming call"
                  >
                    <SvgIcon iconId="phone-off" />
                    {/* <span className="ms-1">Decline</span> */}
                  </Button>

                </>
              ) : (
                // Show normal "Accept" and "Decline" when user is not busy
                <>
                  <Button color="success" size="sm" onClick={onAccept} className="">
                    <SvgIcon iconId="phone" />
                  </Button>
                  <Button color="danger" size="sm" onClick={onDecline}>
                    <SvgIcon iconId="phone-off" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </ToastBody>
      </Toast>
    </div>
  )
}

export default CallNotification
