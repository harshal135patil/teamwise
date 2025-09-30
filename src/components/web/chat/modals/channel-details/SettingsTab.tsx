import { useState } from 'react'
import { mutations } from '../../../../../api'
import { ChannelRole } from '../../../../../constants'
import { SvgIcon } from '../../../../../shared/icons'
import { ConfirmModal } from '../../../../../shared/modal'
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks'
import { removeChannelFromChats, selectChat } from '../../../../../store/slices/chatSlice'
import { ChannelMember, ExtendedChatItem } from '../../../../../types'

const SettingsTab = ({ setDetailModal }: any) => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentChannel } = useAppSelector((store) => store.channel)
  const { user: userData } = useAppSelector((store) => store.auth)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const { mutate: deleteChannelMutate, isPending: isDeleting } = mutations.useDeleteChannel()
  const dispatch = useAppDispatch()

  const isCurrentUserAdmin = currentChannel?.members?.find(
    (member: ChannelMember) => member.user_id === userData?.id && member?.role === ChannelRole.Admin,
  )

  const handleDeleteChannel = () => {
    setConfirmDeleteOpen(true)
  }

  const confirmDelete = () => {
    if (!selectedChat?.id) return

    deleteChannelMutate(
      { id: selectedChat.id },
      {
        onSuccess: () => {
          dispatch(removeChannelFromChats({ channelId: selectedChat.id }))
          dispatch(selectChat(null as unknown as ExtendedChatItem))
          setDetailModal(false)
          setConfirmDeleteOpen(false)
        },
        onError: (error) => {
          console.error('Failed to delete channel:', error)
          setConfirmDeleteOpen(false)
        },
      },
    )
  }

  return (
    <>
      <div className="settings-section">
        <div className="setting-group mb-4">
          <h6 className="setting-group-title mb-3">Notifications</h6>
          <div className="setting-item d-flex align-items-center justify-content-between py-2">
            <div>
              <label className="mb-0">Message notifications</label>
              <div className="text-muted small">Get notifications for new messages</div>
            </div>
            <select className="form-select" style={{ width: 'auto' }}>
              <option>All messages</option>
              <option>Mentions only</option>
              <option>Mute</option>
            </select>
          </div>
        </div>

        <div className="setting-group mb-4">
          <h6 className="setting-group-title mb-3">Channel Settings</h6>
          <div className="setting-item d-flex align-items-center justify-content-between py-2">
            <div>
              <label className="mb-0">Channel visibility</label>
              <div className="text-muted small">Control who can access this channel</div>
            </div>
            <select className="form-select" style={{ width: 'auto' }}>
              <option>Public</option>
              <option>Private</option>
            </select>
          </div>
        </div>

        {isCurrentUserAdmin && (
          <div className="d-flex align-items-center justify-content-between p-3 danger-zone">
            <div className="d-flex align-items-center">
              <SvgIcon iconId="trash-icon" className="common-svg-hw me-2 text-danger" />
              <div>
                <div className="text-danger fw-medium">Delete this channel</div>
                <small className="text-muted">This action cannot be undone. All messages will be lost.</small>
              </div>
            </div>
            <button className="btn btn-outline-danger btn-sm" onClick={handleDeleteChannel} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete Channel'}
            </button>
          </div>
        )}
      </div>
      <ConfirmModal
        isLoading={isDeleting}
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Are you sure you want to delete this channel?"
        subtitle="This action cannot be undone. All messages, files, and channel history will be permanently deleted."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
        iconId="trash-icon"
      />
    </>
  )
}

export default SettingsTab
