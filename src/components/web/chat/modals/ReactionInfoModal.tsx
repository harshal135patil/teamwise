import { FC } from 'react'
import { SimpleModal } from '../../../../shared/modal'
import { MessageInfoModalProps } from '../../../../types/common'
import UserItem from '../widgets/UserItem'
import { ChatType } from '../../../../constants'

const ReactionInfoModal: FC<MessageInfoModalProps> = ({
  isOpen,
  onClose,
  selectedChat,
  channelMembers,
}) => {
  if (!isOpen) return null

  // For reactions, we now have users with their emoji data
  const reactedUsers = channelMembers || []

  return (
    <SimpleModal isOpen={isOpen} onClose={onClose} title="Reacted By" >
      {selectedChat?.type === ChatType.Channel && (
        <p>
          Message reacted by {reactedUsers.length} {reactedUsers.length > 1 ? 'users' : 'user'}
        </p>
      )}
      <section>
        {reactedUsers.length === 0 ? (
          <p>No one has reacted to this message yet.</p>
        ) : (
          reactedUsers.map((u, index) => (
            <div key={`${u.id}-${index}`} className="user-item-with-emoji">
              <UserItem
                chat={{
                  type: ChatType.DM,
                  id: u.id,
                  name: u.name,
                  avatar: u.avatar,
                  latest_message_at: null,
                  pinned: false,
                }}
                last_active={u.last_active}
                hideDot={true}
              />
              {/* Display the emoji they reacted with */}
              {u.emoji && <span className="user-reaction-emoji">{u.emoji}</span>}
            </div>
          ))
        )}
      </section>
    </SimpleModal>
  )
}

export default ReactionInfoModal
