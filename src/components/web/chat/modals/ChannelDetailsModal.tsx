import { useCallback, useEffect, useState } from 'react'
import { Nav, NavItem, NavLink, TabPane } from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { MessageType, RoleType, SOCKET } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import {
  dismissChannelAdmin,
  makeChannelAdmin,
  removeChannelMember,
  setCurrentChannel,
} from '../../../../store/slices/channelSlice'
import { removeChannelFromChats, selectChat, togglePinChat } from '../../../../store/slices/chatSlice'
import { Channel, ChannelMember, ChatItem, ExtendedChatItem } from '../../../../types'
import UserItem from '../widgets/UserItem'
import { SimpleModal } from '../../../../shared/modal'
import AddChannelMember from './AddChannelMember'

const ChannelDetailsModal = ({ setDetailModal }: any) => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentChannel } = useAppSelector((store) => store.channel)
  const [activeTab, setActiveTab] = useState('1')
  const { user: userData } = useAppSelector((store) => store.auth)
  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  const { mutate: removeMemberMutate } = mutations.useRemoveMemberFromChannel()
  const { mutate: updateRoleMutate } = mutations.useUpdateChannelMemberRole()
  const { mutate: leaveChannel } = mutations.useLeaveChannel()
  const { mutate } = mutations.useStartConversation()
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (channelData?.channel) {
      const mappedChannel: Channel = {
        id: channelData.channel.id,
        name: channelData.channel.name,
        members: channelData.channel.members,
      }
      dispatch(setCurrentChannel(mappedChannel))
    }
  }, [channelData, selectedChat, dispatch])

  const tabItems = [
    { id: '1', label: 'About' },
    { id: '2', label: 'Members' },
    { id: '3', label: 'Settings' },
  ]

  const removeMemberFromChannel = (user: ChatItem) => {
    const removerName = userData?.name || 'System'
    const isSelfRemoval = user?.id === userData?.id

    removeMemberMutate(
      { channel_id: selectedChat?.id, user_id: user?.id },
      {
        onSuccess: () => {
          dispatch(removeChannelMember(user?.id))

          const systemMessage = {
            content: isSelfRemoval ? `${removerName} left the channel` : `${user?.name} was removed by ${removerName}`,
            message_type: MessageType.System,
            channel_id: selectedChat?.id,
            recipient_id: null,
            file_url: null,
            file_type: null,
            metadata: { type: SOCKET.Events.Channel_Updates, event: SOCKET.Type.Removal, id: user?.id },
            parent_id: null,
            sender_id: user?.id,
            sender: {
              id: user?.id,
              name: 'System',
              email: 'system@chat.app',
            },
            status: 'sent',
          }

          if (isSelfRemoval) {
            dispatch(removeChannelFromChats({ channelId: selectedChat?.id }))
            dispatch(selectChat(null as unknown as ExtendedChatItem))
          }
          mutate(systemMessage)
        },
      },
    )
  }

  const updateChannelMemberRole = (user: ChannelMember) => {
    const isAdmin = user?.role == RoleType.Admin
    updateRoleMutate(
      { channel_id: selectedChat?.id, user_id: user?.user_id, new_role: isAdmin ? 'member' : RoleType.Admin },
      {
        onSuccess: () => {
          if (isAdmin) {
            dispatch(dismissChannelAdmin(user.user_id))
          } else {
            dispatch(makeChannelAdmin(user.user_id))
          }
        },
      },
    )
  }
  const { mutate: pinUnpinChat } = mutations.usePinUnpinChat()

  const handlePinUnpinChat = useCallback(
    (e: MouseEvent, chat: ChatItem) => {
      e.stopPropagation()
      const updatedPinStatus = !chat.pinned
      dispatch(
        togglePinChat({
          id: chat.id,
          type: chat.type,
          pinned: updatedPinStatus,
        }),
      )

      pinUnpinChat(
        {
          type: chat.type,
          target_id: chat.id,
          pin: updatedPinStatus,
        },
        {
          onError: (error) => {
            dispatch(
              togglePinChat({
                id: chat.id,
                type: chat.type,
                pinned: chat.pinned,
              }),
            )
            console.error('Failed to update pin status:', error)
          },
        },
      )
    },
    [dispatch, pinUnpinChat],
  )

  const handleLeaveChannel = () => {
    leaveChannel(
      { channel_id: selectedChat?.id },
      {
        onSuccess: () => {
          dispatch(removeChannelMember(userData.id))
          setDetailModal(false)
        },
      },
    )
  }

  const [addMembersModal, setAddMembersModal] = useState(false)
  return (
    <>
      <div className="login-form custom-channel-details">
        <div className="tab-section">
          <div className="tabs-wrapper">
            <Nav tabs className=" mb-3" role="tablist">
              {tabItems.map((tab) => (
                <NavItem className="nav-item" role="presentation" key={tab.id}>
                  <NavLink
                    className={`nav-link ${tab.id === activeTab ? 'active' : ''}`}
                    id={`${tab.id}-tab`}
                    type="button"
                    role="tab"
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </NavLink>
                </NavItem>
              ))}
            </Nav>
          </div>
        </div>
        <TabPane id="2" tabId={'2'} className="custom-scrollbar">
          {currentChannel?.members?.map((member: ChannelMember) => (
            <div className="custom-channel-member" key={member.user_id}>
              <UserItem chat={member?.User} />
              <div className="flex-between custom-member-button">
                {member.user_id != userData.id && (
                  <span className="txt-primary" onClick={() => updateChannelMemberRole(member)}>
                    {member?.role == RoleType.Admin ? 'Dismiss admin' : 'Make admin'}
                  </span>
                )}
                {member.user_id != userData.id && (
                  <span className="txt-secondary" onClick={() => removeMemberFromChannel(member?.User)}>
                    Remove
                  </span>
                )}
                {member.user_id == userData.id ? (
                  member?.role == RoleType.Admin ? (
                    <span className="txt-secondary">Admin</span>
                  ) : (
                    <Hint label="Leave channel">
                      <SvgIcon iconId="log-out" className="common-svg-hw" onClick={handleLeaveChannel} />
                    </Hint>
                  )
                ) : null}
              </div>
            </div>
          ))}
        </TabPane>
      </div>
      <div className="common-flex toolbar-buttons">
        <Hint label="Leave channel">
          <SvgIcon iconId="log-out" className="common-svg-hw" onClick={handleLeaveChannel} />
        </Hint>
        <Hint label={selectedChat.pinned ? 'Unpin chat' : 'Pin chat'}>
          <SvgIcon
            iconId={selectedChat?.pinned ? 'pinned' : 'pin'}
            className={`${selectedChat?.pinned ? 'pinned' : ''} common-svg-hw`}
            onClick={(e) => handlePinUnpinChat(e, selectedChat)}
          />
        </Hint>
        <Hint label="Add members">
          <SvgIcon iconId="user-add" className="common-svg-hw" onClick={() => setAddMembersModal(true)} />
        </Hint>
      </div>

      <SimpleModal
        className="custom-channel profile-setting add-members"
        isOpen={addMembersModal}
        onClose={() => setAddMembersModal(false)}
        title={`Add Members to Channel (${selectedChat.name})`}
      >
        <AddChannelMember setAddMembersModal={setAddMembersModal} />
      </SimpleModal>
    </>
  )
}

export default ChannelDetailsModal
