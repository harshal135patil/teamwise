// components/web/chat/call/CallManager.tsx - FIXED VERSION
import React, { useEffect, useState } from 'react'
import CallModal from './CallModal'
import CallNotification from './CallNotification'
import { webrtcService } from '../../../services/webrtc.service'
import { useAppSelector } from '../../../store/hooks'

const CallManager: React.FC = () => {
  const [showCallModal, setShowCallModal] = useState(false)
  const [showNotification, setShowNotification] = useState(false)
  const { user } = useAppSelector((store) => store.auth)

  useEffect(() => {
    const unsubscribe = webrtcService.onStateChange((callState) => {
      console.log('CallManager - Call state changed:', callState.callStatus, callState.isInitiator)

      // Show call modal when in call or calling
      if (callState.isInCall || callState.callStatus === 'calling') {
        setShowCallModal(true)
        setShowNotification(false)
      }
      // Show notification for incoming calls
      else if (callState.callStatus === 'ringing' && !callState.isInitiator) {
        setShowNotification(true)
        setShowCallModal(false)
      }
      // Hide both when call ends or is declined
      else {
        setShowCallModal(false)
        setShowNotification(false)
      }
    })

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      }
    }
  }, [])

  const handleAcceptCall = async () => {
    if (user) {
      const callState = webrtcService.getCallState()
      const success = await webrtcService.acceptCall(callState.callId!, user)
      if (success) {
        setShowNotification(false)
        setShowCallModal(true)
      }
    }
  }

  const handleDeclineCall = async () => {
    const callState = webrtcService.getCallState()
    await webrtcService.declineCall(callState.callId!)
    setShowNotification(false)
  }

  const handleCloseModal = () => {
    setShowCallModal(false)
  }

  return (
    <>
      <CallNotification isVisible={showNotification} onAccept={handleAcceptCall} onDecline={handleDeclineCall} />
      <CallModal isOpen={showCallModal} onClose={handleCloseModal} />
    </>
  )
}

export default CallManager
