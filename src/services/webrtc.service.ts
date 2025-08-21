// services/webrtc.service.ts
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
  callStatus: 'idle'
};

class WebRTCService {
  private callState: CallState = { ...initialCallState };
  private peerConnections: Map<string, RTCPeerConnection> = new Map()
  private localStream: MediaStream | null = null


  private stateChangeCallbacks: Set<(state: CallState) => void> = new Set()
  private participantUpdateCallbacks: Set<(participants: Map<string, CallParticipant>) => void> = new Set()

  private rtcConfiguration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ],
    iceCandidatePoolSize: 10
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
    currentUser: any
  ): Promise<boolean> {
    if (this.callState.isInCall) {
      console.warn('Already in a call');
      return false;
    }

    try {
      const stream = await this.getUserMedia(callType === 'video');
      if (!stream) return false;

      const callId = this.generateCallId();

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
        participants: new Map() // Explicitly new for safety
      };

      this.localStream = stream;

      // Add self as participant
      this.callState.participants.set(currentUser.id, {
        userId: currentUser.id,
        socketId: socket.id!,
        name: currentUser.name,
        avatar: currentUser.avatar,
        isVideoEnabled: this.callState.isVideoEnabled,
        isAudioEnabled: this.callState.isAudioEnabled,
        stream
      });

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
          avatar: currentUser.avatar
        }
      });

      this.notifyStateChange();
      return true;
    } catch (error) {
      console.error('Error initiating call:', error);
      await this.endCall();
      return false;
    }
  }

  async acceptCall(callId: string, currentUser: any): Promise<boolean> {
    if (this.callState.isInCall) {
      console.warn('Already in a call');
      return false;
    }

    try {
      const stream = await this.getUserMedia(this.callState.callType === 'video');
      if (!stream) return false;

      // Use initial as base, but preserve relevant fields from incoming call (e.g., callType, chatId, etc.)
      this.callState = {
        ...initialCallState,
        callId: this.callState.callId, // Preserve from incoming
        chatId: this.callState.chatId,
        chatType: this.callState.chatType,
        callType: this.callState.callType,
        chatName: this.callState.chatName,
        isInCall: true,
        isInitiator: false,
        localStream: stream,
        isVideoEnabled: this.callState.callType === 'video',
        isAudioEnabled: true,
        callStartTime: new Date(),
        callStatus: 'connected',
        participants: this.callState.participants // Preserve initiator from incoming
      };

      this.localStream = stream;

      // Add self as participant
      this.callState.participants.set(currentUser.id, {
        userId: currentUser.id,
        socketId: socket.id!,
        name: currentUser.name,
        avatar: currentUser.avatar,
        isVideoEnabled: this.callState.isVideoEnabled,
        isAudioEnabled: this.callState.isAudioEnabled,
        stream
      });

      socket.emit('accept-call', {
        callId,
        user: {
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar
        }
      });

      this.notifyStateChange();
      return true;
    } catch (error) {
      console.error('Error accepting call:', error);
      await this.declineCall(callId);
      return false;
    }
  }

  async endCall(): Promise<void> {
    if (this.callState.callId) {
      socket.emit('end-call', { callId: this.callState.callId });
    }

    // Clean up streams
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Clean up peer connections
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    // Reset to initial
    this.callState = { ...initialCallState };

    this.notifyStateChange();
  }

  async declineCall(callId: string): Promise<void> {
    socket.emit('decline-call', { callId })
    await this.endCall()
  }

  // async endCall(): Promise<void> {
  //   if (this.callState.callId) {
  //     socket.emit('end-call', { callId: this.callState.callId })
  //   }

  //   // Clean up streams
  //   if (this.localStream) {
  //     this.localStream.getTracks().forEach(track => track.stop())
  //     this.localStream = null
  //   }

  //   // Clean up peer connections
  //   this.peerConnections.forEach(pc => pc.close())
  //   this.peerConnections.clear()

  //   // Reset state
  //   this.callState = {
  //     callId: null,
  //     isInCall: false,
  //     isInitiator: false,
  //     callType: 'audio',
  //     chatType: 'dm',
  //     chatId: null,
  //     chatName: null,
  //     participants: new Map(),
  //     localStream: null,
  //     isVideoEnabled: false,
  //     isAudioEnabled: true,
  //     isScreenSharing: false,
  //     callStartTime: null,
  //     callStatus: 'idle'
  //   }

  //   this.notifyStateChange()
  // }

async toggleVideo(): Promise<boolean> {
  if (!this.localStream || !this.callState.isInCall) return false;

  const videoTrack = this.localStream.getVideoTracks()[0];
  if (videoTrack) {
    videoTrack.enabled = !videoTrack.enabled;
    this.callState.isVideoEnabled = videoTrack.enabled;

    // Find self by socketId (since map is keyed by userId)
    this.callState.participants.forEach((p, userId) => {
      if (p.socketId === socket.id) {
        p.isVideoEnabled = videoTrack.enabled;
        this.callState.participants.set(userId, p);
      }
    });

    // Notify other participants
    socket.emit('toggle-video', {
      callId: this.callState.callId,
      isVideoEnabled: videoTrack.enabled
    });

    this.notifyStateChange();
    this.notifyParticipantUpdate();  // Add this to ensure UI updates
    return videoTrack.enabled;
  }
  return false;
}

// Similarly for toggleAudio
async toggleAudio(): Promise<boolean> {
  if (!this.localStream || !this.callState.isInCall) return false;

  const audioTrack = this.localStream.getAudioTracks()[0];
  if (audioTrack) {
    audioTrack.enabled = !audioTrack.enabled;
    this.callState.isAudioEnabled = audioTrack.enabled;

    // Find self by socketId
    this.callState.participants.forEach((p, userId) => {
      if (p.socketId === socket.id) {
        p.isAudioEnabled = audioTrack.enabled;
        this.callState.participants.set(userId, p);
      }
    });

    // Notify other participants
    socket.emit('toggle-audio', {
      callId: this.callState.callId,
      isAudioEnabled: audioTrack.enabled
    });

    this.notifyStateChange();
    this.notifyParticipantUpdate();  // Add this
    return audioTrack.enabled;
  }
  return false;
}

  async startScreenShare(): Promise<boolean> {
    if (!this.callState.isInCall || this.callState.isScreenSharing) return false

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      })

      // Replace video track in all peer connections
      const videoTrack = screenStream.getVideoTracks()[0]
      if (videoTrack) {
        this.peerConnections.forEach(async (pc) => {
          const sender = pc.getSenders().find(s => 
            s.track && s.track.kind === 'video'
          )
          if (sender) {
            await sender.replaceTrack(videoTrack)
          }
        })

        // Handle screen share end
        videoTrack.onended = () => {
          this.stopScreenShare()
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

  async stopScreenShare(): Promise<void> {
    if (!this.callState.isScreenSharing || !this.localStream) return

    try {
      // Get camera stream again
      const cameraStream = await this.getUserMedia(this.callState.callType === 'video')
      if (!cameraStream) return

      const videoTrack = cameraStream.getVideoTracks()[0]
      if (videoTrack) {
        // Replace screen share track with camera track
        this.peerConnections.forEach(async (pc) => {
          const sender = pc.getSenders().find(s => 
            s.track && s.track.kind === 'video'
          )
          if (sender) {
            await sender.replaceTrack(videoTrack)
          }
        })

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
          autoGainControl: true
        },
        video: includeVideo ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        } : false
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      return stream
    } catch (error) {
      console.error('Error getting user media:', error)
      // Try with lower constraints
      try {
        const fallbackConstraints: MediaStreamConstraints = {
          audio: true,
          video: includeVideo ? true : false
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

    // Add local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream!)
      })
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams
      const participant = this.callState.participants.get(userId)
      if (participant) {
        participant.stream = remoteStream
        this.callState.participants.set(userId, participant)
        this.notifyParticipantUpdate()
      }
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', {
          callId: this.callState.callId,
          targetUserId: userId,
          candidate: event.candidate
        })
      }
    }

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      console.log(`Connection state with ${userId}:`, pc.connectionState)
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        this.handleParticipantDisconnected(userId)
      }
    }

    this.peerConnections.set(userId, pc)
    return pc
  }

  private async handleParticipantDisconnected(userId: string) {
    this.callState.participants.delete(userId)
    const pc = this.peerConnections.get(userId)
    if (pc) {
      pc.close()
      this.peerConnections.delete(userId)
    }
    this.notifyParticipantUpdate()
  }

  private notifyStateChange() {
    this.stateChangeCallbacks.forEach(callback => callback(this.callState))
  }

  private notifyParticipantUpdate() {
    this.participantUpdateCallbacks.forEach(callback => callback(this.callState.participants))
  }

  private setupSocketListeners() {
  socket.on('incoming-call', async (data) => {
    const { callId, chatId, chatType, callType, chatName, initiator } = data;

    // Use initial as base for clean state
    this.callState = {
      ...initialCallState,
      callId,
      chatId,
      chatType,
      callType,
      chatName,
      callStatus: 'ringing',
      isVideoEnabled: callType === 'video',
      participants: new Map() // Explicitly new
    };

    // Add initiator as participant
    this.callState.participants.set(initiator.userId, {
      userId: initiator.userId,
      socketId: '',
      name: initiator.name,
      avatar: initiator.avatar,
      isVideoEnabled: callType === 'video',
      isAudioEnabled: true
    });

    this.notifyStateChange();
  });

    socket.on('call-accepted', async (data) => {
      const { userId, user } = data
      
      this.callState.callStatus = 'connected'
      
      // Add participant
      this.callState.participants.set(userId, {
        userId: user.userId,
        socketId: '',
        name: user.name,
        avatar: user.avatar,
        isVideoEnabled: this.callState.callType === 'video',
        isAudioEnabled: true
      })

      // Create peer connection
      await this.createPeerConnection(userId)
      
      // Create and send offer
      const pc = this.peerConnections.get(userId)
      if (pc) {
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        
        socket.emit('webrtc-offer', {
          callId: this.callState.callId,
          targetUserId: userId,
          offer
        })
      }

      this.notifyStateChange()
    })

    socket.on('call-declined', () => {
      this.endCall()
    })

    socket.on('call-ended', () => {
      this.endCall()
    })

    socket.on('webrtc-offer', async (data) => {
      const { offer, fromUserId } = data
      
      const pc = await this.createPeerConnection(fromUserId)
      await pc.setRemoteDescription(offer)
      
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)
      
      socket.emit('webrtc-answer', {
        callId: this.callState.callId,
        targetUserId: fromUserId,
        answer
      })
    })

    socket.on('webrtc-answer', async (data) => {
      const { answer, fromUserId } = data
      const pc = this.peerConnections.get(fromUserId)
      if (pc) {
        await pc.setRemoteDescription(answer)
      }
    })

    socket.on('ice-candidate', async (data) => {
      const { candidate, fromUserId } = data
      const pc = this.peerConnections.get(fromUserId)
      if (pc) {
        await pc.addIceCandidate(candidate)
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
  }
}

export const webrtcService = new WebRTCService()