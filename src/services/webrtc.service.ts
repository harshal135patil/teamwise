import { toast } from 'react-toastify'
import { toaster } from '../utils/custom-functions'
import { socket } from './socket-setup'

export interface CallParticipant {
  userId: string
  socketId: string
  name: string
  avatar?: string
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  stream?: MediaStream
}

export interface CallState {
  callId: string | null
  isInCall: boolean
  isInitiator: boolean
  callType: 'audio' | 'video'
  chatType: 'dm' | 'channel'
  chatId: string | null
  chatName: string | null
  participants: Map<string, CallParticipant>
  localStream: MediaStream | null
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  isScreenSharing: boolean
  callStartTime: Date | null
  callStatus: 'idle' | 'calling' | 'ringing' | 'connected' | 'ended'
  targetBusy: boolean
  waitingIncoming: {
    callId: string
    chatId: string
    chatType: 'dm' | 'channel'
    callType: 'audio' | 'video'
    chatName: string
    initiator: {
      userId: string
      name: string
      avatar?: string
    }
  } | null
}

const initialCallState: CallState = {
  callId: null,
  isInCall: false,
  isInitiator: false,
  callType: 'audio',
  chatType: 'dm',
  chatId: null,
  chatName: null,
  participants: new Map(),
  localStream: null,
  isVideoEnabled: false,
  isAudioEnabled: true,
  isScreenSharing: false,
  callStartTime: null,
  callStatus: 'idle',
  targetBusy: false,
  waitingIncoming: null,
}

class WebRTCService {
  private callState: CallState = { ...initialCallState }
  private peerConnections: Map<string, RTCPeerConnection> = new Map()
  private localStream: MediaStream | null = null

  // Queue for ICE candidates received before remote description is set
  private pendingIceCandidates: Map<string, RTCIceCandidate[]> = new Map()

  private stateChangeCallbacks: Set<(state: CallState) => void> = new Set()
  private participantUpdateCallbacks: Set<(participants: Map<string, CallParticipant>) => void> = new Set()

  private rtcConfiguration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
    ],
    iceCandidatePoolSize: 10,
  }

  constructor() {
    this.setupSocketListeners()
  }

  // Public API
  onStateChange(callback: (state: CallState) => void) {
    this.stateChangeCallbacks.add(callback)
    return () => this.stateChangeCallbacks.delete(callback)
  }

  onParticipantUpdate(callback: (participants: Map<string, CallParticipant>) => void) {
    this.participantUpdateCallbacks.add(callback)
    return () => this.participantUpdateCallbacks.delete(callback)
  }

  getCallState(): CallState {
    return { ...this.callState }
  }

  isInCall(): boolean {
    return this.callState.isInCall
  }

  async initiateCall(
    chatId: string,
    chatName: string,
    chatType: 'dm' | 'channel',
    callType: 'audio' | 'video',
    currentUser: any,
  ): Promise<boolean> {
    // ✅ More comprehensive busy check
    if (this.callState.isInCall || this.callState.callStatus !== 'idle') {
      console.warn('Already in a call or call in progress')
      toast.warn('You are already in a call')
      return false
    }

    try {
      const stream = await this.getUserMedia(callType === 'video')
      if (!stream) return false

      const callId = this.generateCallId()

      // Set both local stream references
      this.localStream = stream

      // Use initial as base for clean state
      this.callState = {
        ...initialCallState,
        callId,
        isInCall: true,
        isInitiator: true,
        callType,
        chatType,
        chatId,
        chatName,
        localStream: stream,
        isVideoEnabled: callType === 'video',
        isAudioEnabled: true,
        callStartTime: new Date(),
        callStatus: 'calling',
        participants: new Map(),
        targetBusy: false,
      }

      // Add self as participant
      this.callState.participants.set(currentUser.id, {
        userId: currentUser.id,
        socketId: socket.id!,
        name: currentUser.name,
        avatar: currentUser.avatar,
        isVideoEnabled: this.callState.isVideoEnabled,
        isAudioEnabled: this.callState.isAudioEnabled,
        stream,
      })

      // Emit call initiation
      socket.emit('initiate-call', {
        callId,
        chatId,
        chatType,
        callType,
        chatName,
        initiator: {
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          isAudioEnabled: this.callState.isAudioEnabled,
          isVideoEnabled: this.callState.isVideoEnabled,
        },
      })

      this.notifyStateChange()
      return true
    } catch (error) {
      console.error('Error initiating call:', error)
      await this.endCall()
      return false
    }
  }

  async acceptCall(callId: string, currentUser: any): Promise<boolean> {
    if (this.callState.isInCall && this.callState.callStatus !== 'ringing') {
      console.warn('Already in a call')
      return false
    }

    try {
      const stream = await this.getUserMedia(this.callState.callType === 'video')
      if (!stream) return false

      // Set both local stream references
      this.localStream = stream

      // Preserve incoming call data and update with accepted call state
      this.callState = {
        ...this.callState, // Keep existing callId, chatId, etc.
        isInCall: true,
        isInitiator: false,
        localStream: stream, // Keep in sync with this.localStream
        isVideoEnabled: this.callState.callType === 'video',
        isAudioEnabled: true,
        callStartTime: new Date(),
        callStatus: 'connected',
      }

      // Add self as participant
      this.callState.participants.set(currentUser.id, {
        userId: currentUser.id,
        socketId: socket.id!,
        name: currentUser.name,
        avatar: currentUser.avatar,
        isVideoEnabled: this.callState.isVideoEnabled,
        isAudioEnabled: this.callState.isAudioEnabled,
        stream,
      })

      socket.emit('accept-call', {
        callId,
        user: {
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          isAudioEnabled: this.callState.isAudioEnabled,
          isVideoEnabled: this.callState.isVideoEnabled,
        },
      })

      this.notifyStateChange()
      return true
    } catch (error) {
      console.error('Error accepting call:', error)
      await this.declineCall(callId)
      return false
    }
  }

  async acceptWaitingCall(currentUser: any): Promise<boolean> {
    if (!this.callState.waitingIncoming) return false

    const incoming = this.callState.waitingIncoming
    this.callState.waitingIncoming = null
    this.notifyStateChange()
console.log('callState:::::', this.callState)

    // End current call
    await this.endCall()

    // Set new call state for the waiting call
    this.callState = {
      ...initialCallState,
      callId: incoming.callId,
      chatId: incoming.chatId,
      chatType: incoming.chatType,
      callType: incoming.callType,
      chatName: incoming.chatName,
      callStatus: 'ringing',
      isVideoEnabled: incoming.callType === 'video',
      participants: new Map(),
      targetBusy: false,
      waitingIncoming: null,
    }

    // Add initiator as participant
    this.callState.participants.set(incoming.initiator.userId, {
      userId: incoming.initiator.userId,
      socketId: '',
      name: incoming.initiator.name,
      avatar: incoming.initiator.avatar,
      isVideoEnabled: incoming.callType === 'video',
      isAudioEnabled: true,
    })

    this.notifyParticipantUpdate()

    // Now accept the call
    return await this.acceptCall(incoming.callId, currentUser)
  }

  declineWaitingCall() {
    if (this.callState.waitingIncoming) {
      socket.emit('decline-call', { callId: this.callState.waitingIncoming.callId })
      this.callState.waitingIncoming = null
      this.notifyStateChange()
    }
  }

  async endCall(): Promise<void> {
    if (this.callState.callId) {
      socket.emit('end-call', { callId: this.callState.callId })
    }

    // Clean up streams
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop())
      this.localStream = null
    }

    // Clean up peer connections
    this.peerConnections.forEach((pc) => pc.close())
    this.peerConnections.clear()

    // Clear pending ICE candidates
    this.pendingIceCandidates.clear()

    // Reset to initial state
    this.callState = { ...initialCallState }

    this.notifyStateChange()
    this.notifyParticipantUpdate()
  }

  async declineCall(callId: string): Promise<void> {
    socket.emit('decline-call', { callId })
    await this.endCall()
  }

  async toggleVideo(): Promise<boolean> {
    if (!this.localStream || !this.callState.isInCall) return false

    const videoTrack = this.localStream.getVideoTracks()[0]
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled
      this.callState.isVideoEnabled = videoTrack.enabled

      // Update self in participants
      this.callState.participants.forEach((p, userId) => {
        if (p.socketId === socket.id) {
          p.isVideoEnabled = videoTrack.enabled
          this.callState.participants.set(userId, p)
        }
      })

      // Notify other participants
      socket.emit('toggle-video', {
        callId: this.callState.callId,
        isVideoEnabled: videoTrack.enabled,
      })

      this.notifyStateChange()
      this.notifyParticipantUpdate()
      return videoTrack.enabled
    }
    return false
  }

  async toggleAudio(): Promise<boolean> {
    if (!this.localStream || !this.callState.isInCall) return false

    const audioTrack = this.localStream.getAudioTracks()[0]
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled
      this.callState.isAudioEnabled = audioTrack.enabled

      // Update self in participants
      this.callState.participants.forEach((p, userId) => {
        if (p.socketId === socket.id) {
          p.isAudioEnabled = audioTrack.enabled
          this.callState.participants.set(userId, p)
        }
      })

      // Notify other participants
      socket.emit('toggle-audio', {
        callId: this.callState.callId,
        isAudioEnabled: audioTrack.enabled,
      })

      this.notifyStateChange()
      this.notifyParticipantUpdate()
      return audioTrack.enabled
    }
    return false
  }

  async startScreenShare(): Promise<boolean> {
    if (!this.callState.isInCall || this.callState.isScreenSharing) return false

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      })

      // Store original camera stream
      const originalStream = this.localStream

      // Replace video track in all peer connections
      const videoTrack = screenStream.getVideoTracks()[0]
      if (videoTrack) {
        this.peerConnections.forEach(async (pc) => {
          const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video')
          if (sender) {
            await sender.replaceTrack(videoTrack)
          }
        })

        // Handle screen share end
        videoTrack.onended = () => {
          this.stopScreenShare(originalStream)
        }

        this.callState.isScreenSharing = true
        this.notifyStateChange()
        return true
      }
    } catch (error) {
      console.error('Error starting screen share:', error)
    }
    return false
  }

  async stopScreenShare(originalStream?: MediaStream | null): Promise<void> {
    if (!this.callState.isScreenSharing) return

    try {
      // Get camera stream again if not provided
      const cameraStream = originalStream || (await this.getUserMedia(this.callState.callType === 'video'))
      if (!cameraStream) return

      const videoTrack = cameraStream.getVideoTracks()[0]
      if (videoTrack) {
        // Replace screen share track with camera track
        this.peerConnections.forEach(async (pc) => {
          const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video')
          if (sender) {
            await sender.replaceTrack(videoTrack)
          }
        })

        // Update local stream reference if we created a new one
        if (!originalStream) {
          this.localStream = cameraStream
          this.callState.localStream = cameraStream
        }

        this.callState.isScreenSharing = false
        this.notifyStateChange()
      }
    } catch (error) {
      console.error('Error stopping screen share:', error)
    }
  }

  // Private methods
  private async getUserMedia(includeVideo: boolean): Promise<MediaStream | null> {
    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: includeVideo
          ? {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            }
          : false,
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      return stream
    } catch (error: any) {
      console.error('Error getting user media:', error)
      toaster('error',error.message)

      // Try with lower constraints
      try {
        const fallbackConstraints: MediaStreamConstraints = {
          audio: true,
          video: includeVideo ? true : false,
        }
        return await navigator.mediaDevices.getUserMedia(fallbackConstraints)
      } catch (fallbackError) {
        console.error('Fallback getUserMedia also failed:', fallbackError)
        return null
      }
    }
  }

  private generateCallId(): string {
    return `call_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  private async createPeerConnection(userId: string): Promise<RTCPeerConnection> {
    const pc = new RTCPeerConnection(this.rtcConfiguration)
console.log("pc::::::::", pc);

    // IMPORTANT: Add local stream to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        if (this.localStream) {
          pc.addTrack(track, this.localStream)
        }
      })
    } else {
      console.error('No local stream available when creating peer connection')
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams
      const participant = this.callState.participants.get(userId)
      if (participant) {
        participant.stream = remoteStream
        this.callState.participants.set(userId, participant)
        this.notifyParticipantUpdate()
        this.notifyStateChange()
      }
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', {
          callId: this.callState.callId,
          targetUserId: userId,
          candidate: event.candidate,
        })
      }
    }

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        this.handleParticipantDisconnected(userId)
      } else if (pc.connectionState === 'connected') {
        console.log(`Successfully connected to ${userId}`)
      }
    }

    this.peerConnections.set(userId, pc)
    this.syncCurrentStateWithNewParticipant(userId)
    return pc
  }

  // Helper method to process pending ICE candidates after remote description is set
  private async processPendingIceCandidates(userId: string): Promise<void> {
    const pendingCandidates = this.pendingIceCandidates.get(userId)
    if (pendingCandidates && pendingCandidates.length > 0) {
      const pc = this.peerConnections.get(userId)
      if (pc && pc.remoteDescription) {
        for (const candidate of pendingCandidates) {
          try {
            await pc.addIceCandidate(candidate)
          } catch (error) {
            console.error(`Error adding pending ICE candidate for ${userId}:`, error)
          }
        }
        
        // Clear the processed candidates
        this.pendingIceCandidates.delete(userId)
      }
    }
  }

  private syncCurrentStateWithNewParticipant(userId: string) {
    // Send current audio/video state to the new participant
    socket.emit('sync-participant-state', {
      callId: this.callState.callId,
      targetUserId: userId,
      audioState: this.callState.isAudioEnabled,
      videoState: this.callState.isVideoEnabled,
    })
  }

  private async handleParticipantDisconnected(userId: string) {
    this.callState.participants.delete(userId)
    const pc = this.peerConnections.get(userId)
    if (pc) {
      pc.close()
      this.peerConnections.delete(userId)
    }
    
    // Clean up pending ICE candidates for this user
    this.pendingIceCandidates.delete(userId)
    
    this.notifyParticipantUpdate()
    this.notifyStateChange()
  }

  private notifyStateChange() {
    this.stateChangeCallbacks.forEach((callback) => callback({ ...this.callState }))
  }

  private notifyParticipantUpdate() {
    this.participantUpdateCallbacks.forEach((callback) => callback(new Map(this.callState.participants)))
  }

  private setupSocketListeners() {
    socket.on('incoming-call', async (data) => {
      const { callId, chatId, chatType, callType, chatName, initiator } = data

      this.callState.waitingIncoming = null

      if (this.callState.isInCall) {
        this.callState.waitingIncoming = {
          callId,
          chatId,
          chatType,
          callType,
          chatName,
          initiator: {
            userId: initiator.userId,
            name: initiator.name,
            avatar: initiator.avatar,
          },
        }

        this.notifyStateChange()
      } else {
      this.callState = {
        ...initialCallState,
        callId,
        chatId,
        chatType,
        callType,
        chatName,
        callStatus: 'ringing',
        isVideoEnabled: callType === 'video',
        participants: new Map(),
        targetBusy: false,
        waitingIncoming: null,
      }

      // Add initiator as participant
      this.callState.participants.set(initiator.userId, {
        userId: initiator.userId,
        socketId: '',
        name: initiator.name,
        avatar: initiator.avatar,
        isVideoEnabled: callType === 'video',
        isAudioEnabled: true,
      })

      this.notifyStateChange()
      this.notifyParticipantUpdate()
     }
    })

    socket.on('call-participants-sync', (data) => {
      const { callId, participants } = data

      if (this.callState.callId === callId) {
        participants.forEach((participant: any) => {
          this.callState.participants.set(participant.userId, {
            userId: participant.userId,
            socketId: participant.socketId,
            name: participant.name,
            avatar: participant.avatar,
            isVideoEnabled: participant.isVideoEnabled || false,
            isAudioEnabled: participant.isAudioEnabled !== undefined ? participant.isAudioEnabled : true,
            stream: this.callState.participants.get(participant.userId)?.stream,
          })
        })
        this.notifyParticipantUpdate()
        this.notifyStateChange()
      }
    })

    socket.on('call-accepted', async (data) => {
      const { userId, user } = data
      const currentUserId = socket.id

      this.callState.callStatus = 'connected'

      // Add participant if not already present
      if (!this.callState.participants.has(userId)) {
        this.callState.participants.set(userId, {
          userId: user.userId,
          socketId: '',
          name: user.name,
          avatar: user.avatar,
          isVideoEnabled: this.callState.callType === 'video',
          isAudioEnabled: true,
        })
      }

      if (this.callState.isInCall && userId !== currentUserId) {

        await this.createPeerConnection(userId)

        // Create and send offer to the new user
        const pc = this.peerConnections.get(userId)
        if (pc) {
          try {
            const offer = await pc.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: this.callState.callType === 'video',
            })
            await pc.setLocalDescription(offer)

            socket.emit('webrtc-offer', {
              callId: this.callState.callId,
              targetUserId: userId,
              offer,
            })
          } catch (error) {
            console.error(`Error creating offer for ${userId}:`, error)
          }
        }
      }

      this.notifyStateChange()
    })

    socket.on('connect-with-participant', async (data) => {
      const { userId, user } = data
      // Add participant to state if not already present
      if (!this.callState.participants.has(userId)) {
        this.callState.participants.set(userId, {
          userId: user.userId,
          socketId: user.socketId || '',
          name: user.name,
          avatar: user.avatar,
          isVideoEnabled: this.callState.callType === 'video',
          isAudioEnabled: true,
        })
      }

      // Create peer connection and send offer
      if (!this.peerConnections.has(userId)) {
        await this.createPeerConnection(userId)

        const pc = this.peerConnections.get(userId)
        if (pc) {
          try {
            const offer = await pc.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: this.callState.callType === 'video',
            })
            await pc.setLocalDescription(offer)

            socket.emit('webrtc-offer', {
              callId: this.callState.callId,
              targetUserId: userId,
              offer,
            })
          } catch (error) {
            console.error(`Error creating offer for ${userId}:`, error)
          }
        }
      }

      this.notifyStateChange()
      this.notifyParticipantUpdate()
    })

    socket.on('call-declined', (data) => {
      const { callId, } = data
      if (this.callState.callId === callId) {
        if (this.callState.chatType === 'dm') {
          this.endCall()
        } else if (this.callState.isInitiator) {
          this.notifyStateChange()
        } else {
          this.endCall()
        }
      }
    })

    socket.on('call-ended', (data) => {
      const { callId } = data
      if (this.callState.callId === callId) {
        this.endCall()
      } else if (this.callState.waitingIncoming?.callId === callId) {
        toaster('info', `Missed call from ${this.callState.waitingIncoming?.initiator.name}`)
        this.callState.waitingIncoming = null
        this.notifyStateChange()
      }
    })

    socket.on('participant-left', (data) => {
      const { userId, callId } = data

      if (this.callState.callId === callId) {
        this.callState.participants.delete(userId)

        const pc = this.peerConnections.get(userId)
        if (pc) {
          pc.close()
          this.peerConnections.delete(userId)
        }

        // Clean up pending ICE candidates for this user
        this.pendingIceCandidates.delete(userId)
        this.notifyParticipantUpdate()
        this.notifyStateChange()
      }
    })

    socket.on('webrtc-offer', async (data) => {
      const { offer, fromUserId } = data

      try {
        // Create peer connection if it doesn't exist
        let pc = this.peerConnections.get(fromUserId)
        if (!pc) {
          pc = await this.createPeerConnection(fromUserId)
        }

        await pc.setRemoteDescription(offer)

        // Process any pending ICE candidates now that remote description is set
        await this.processPendingIceCandidates(fromUserId)

        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)

        socket.emit('webrtc-answer', {
          callId: this.callState.callId,
          targetUserId: fromUserId,
          answer,
        })
      } catch (error) {
        console.error('Error handling offer:', error)
      }
    })

    socket.on('webrtc-answer', async (data) => {
      const { answer, fromUserId } = data
      const pc = this.peerConnections.get(fromUserId)
      if (pc) {
        try {
          await pc.setRemoteDescription(answer)
          
          // Process any pending ICE candidates now that remote description is set
          await this.processPendingIceCandidates(fromUserId)
        } catch (error) {
          console.error('Error setting remote description:', error)
        }
      }
    })

    socket.on('ice-candidate', async (data) => {
      const { candidate, fromUserId } = data
      const pc = this.peerConnections.get(fromUserId)
      
      if (pc) {
        // Check if remote description is set
        if (pc.remoteDescription) {
          try {
            await pc.addIceCandidate(candidate)
          } catch (error) {
            console.error('Error adding ICE candidate:', error)
          }
        } else {
          // Queue the candidate for later processing
          if (!this.pendingIceCandidates.has(fromUserId)) {
            this.pendingIceCandidates.set(fromUserId, [])
          }
          
          this.pendingIceCandidates.get(fromUserId)!.push(candidate)
        }
      }
    })

    socket.on('participant-toggle-video', (data) => {
      const { userId, isVideoEnabled } = data
      const participant = this.callState.participants.get(userId)
      if (participant) {
        participant.isVideoEnabled = isVideoEnabled
        this.callState.participants.set(userId, participant)
        this.notifyParticipantUpdate()
      }
    })

    socket.on('participant-toggle-audio', (data) => {
      const { userId, isAudioEnabled } = data
      const participant = this.callState.participants.get(userId)
      if (participant) {
        participant.isAudioEnabled = isAudioEnabled
        this.callState.participants.set(userId, participant)
        this.notifyParticipantUpdate()
      }
    })

    socket.on('sync-participant-state', (data) => {
      const { fromUserId, audioState, videoState } = data
      const participant = this.callState.participants.get(fromUserId)
      if (participant) {
        participant.isAudioEnabled = audioState
        participant.isVideoEnabled = videoState
        this.callState.participants.set(fromUserId, participant)
        this.notifyParticipantUpdate()
      }
    })

    socket.on('call-busy', (data) => {
      const { targetUser, callId } = data
      if (this.callState.callId === callId) {
        toaster('info', `${targetUser.name} is currently on another call`)
        this.callState.targetBusy = true
        this.notifyStateChange()
      }
    })
  }
}

export const webrtcService = new WebRTCService()