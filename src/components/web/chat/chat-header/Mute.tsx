import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { mutations } from '../../../../api'
import { unmuteChat } from '../../../../store/slices/chatSlice'
import { Channel, DM } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import MuteChatModal from '../modals/MuteChatModal'
import { useTranslation } from 'react-i18next'

const Mute = () => {
  const { t } = useTranslation()
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()
  const [muteModal, setMuteModal] = useState(false)
  const isMyChat = selectedChat?.id === user?.id && selectedChat?.type !== Channel
  const { mutate: unmuteChatMutate } = mutations.useUnmuteChat()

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
          onClick={selectedChat.is_muted ? handleUnmuteClick : handleMuteClick}
          title={selectedChat.is_muted ? t('unmute_chat') : t('mute_chat')}
        >
          <SvgIcon className="fill-none" iconId={selectedChat.is_muted ? 'unmute' : 'mute-chat'} />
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
