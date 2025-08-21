import React, { useEffect, useState } from 'react'
import { Button, Toast, ToastBody } from 'reactstrap'
import { CallState, webrtcService } from '../../../services/webrtc.service'
import { SvgIcon } from '../../../shared/icons'

interface CallNotificationProps {
  onAccept: () => void
  onDecline: () => void,
  isVisible:boolean
}

const CallNotification: React.FC<CallNotificationProps> = ({ isVisible, onAccept, onDecline }) => {
  const [callState, setCallState] = useState<CallState>(webrtcService.getCallState())
  // const [isVisible, setIsVisible] = useState(false)

  let displayedName = 'Caller'
  if (callState.chatType === 'dm' && callState.participants && callState.participants.size > 0) {
    displayedName = Array.from(callState.participants.values())[0].name || 'Caller'
  } else if (callState.chatType === 'channel') {
    displayedName = callState.chatName || 'Channel'
  }

  useEffect(() => {
    const unsubscribe = webrtcService.onStateChange(setCallState)
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe() // Call the unsubscribe function, ignoring its return value
      }
    }
  }, [])

  console.log('callState.callStatus', callState.callStatus)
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
                {callState.participants.size > 0 && callState.chatType === 'dm'
                  ? Array.from(callState.participants.values())[0].name?.charAt(0) || 'U'
                  : callState.chatType === 'channel'
                    ? callState.chatName?.charAt(0) || 'C'
                    : 'U'}
              </div>
              <div className="call-details">
                <h6 className="mb-1">{displayedName}</h6>

                <small className="text-muted">Incoming {callState.callType} call</small>
              </div>
            </div>
            <div className="call-actions">
              <Button color="success" size="sm" onClick={onAccept} className="me-2">
                <SvgIcon iconId="phone" />
              </Button>
              <Button color="danger" size="sm" onClick={onDecline}>
                <SvgIcon iconId="phone-off" />
              </Button>
            </div>
          </div>
        </ToastBody>
      </Toast>
    </div>
  )
}

export default CallNotification
