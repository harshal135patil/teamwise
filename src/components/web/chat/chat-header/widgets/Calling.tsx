import { Channel } from '../../../../../constants'
import { webrtcService } from '../../../../../services/webrtc.service'
import { SvgIcon } from '../../../../../shared/icons'
import { useAppSelector } from '../../../../../store/hooks'

const Calling = () => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)
  const { team } = useAppSelector((store) => store.team)
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const isInCall = webrtcService.isInCall()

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

  return (
    <>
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
    </>
  )
}

export default Calling
