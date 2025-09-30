import { useState } from 'react'
import { mutations } from '../../../../../api'
import { Channel, DM } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks'
import { unmuteChat } from '../../../../../store/slices/chatSlice'
import { isChatMuted } from '../../../../../utils/mute-utils'
import MuteChatModal from '../../modals/MuteChatModal'

const Mute = () => {
  const { selectedChat, mutedChats } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  const [muteModal, setMuteModal] = useState(false)
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const { mutate: unmuteChatMutate } = mutations.useUnmuteChat()
  const isMuted = selectedChat ? isChatMuted(mutedChats, selectedChat.id, selectedChat.type) : false

  const handleMuteClick = () => {
    setMuteModal(true)
  }

  const handleUnmuteClick = () => {
    if (!selectedChat) return

    unmuteChatMutate(
      {
        target_id: selectedChat.id,
        target_type: selectedChat.type,
      },
      {
        onSuccess: () => {
          dispatch(unmuteChat({ target_id: selectedChat.id, target_type: selectedChat.type }))
        },
      },
    )
  }

  return (
    <>
      {!isMyChat && (
        <button
          className="settings mute-chat "
          onClick={isMuted ? handleUnmuteClick : handleMuteClick}
          title={isMuted ? 'Unmute chat' : 'Mute chat'}
        >
          <SvgIcon className="fill-none" iconId={isMuted ? 'unmute' : 'mute-chat'} />
        </button>
      )}
      <MuteChatModal
        isOpen={muteModal}
        toggle={() => setMuteModal(false)}
        targetId={selectedChat?.id || ''}
        targetType={
          selectedChat?.type === Channel ? 'channel' : selectedChat?.type === DM ? 'dm' : selectedChat?.type || ''
        }
        onMuteSuccess={() => setMuteModal(false)}
      />
    </>
  )
}

export default Mute
