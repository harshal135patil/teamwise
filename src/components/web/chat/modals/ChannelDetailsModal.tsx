import { useEffect, useState } from 'react'
import { Nav, NavItem, NavLink, TabPane } from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { MessageType, SOCKET } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import {
  dismissChannelAdmin,
  makeChannelAdmin,
  removeChannelMember,
  setCurrentChannel,
} from '../../../../store/slices/channelSlice'
import { removeChannelFromChats, selectChat } from '../../../../store/slices/chatSlice'
import UserItem from '../widgets/UserItem'
import { Channel, ChannelMember, ChatItem, ExtendedChatItem } from '../../../../types'

const ChannelDetailsModal = () => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentChannel } = useAppSelector((store) => store.channel)
  console.log("🚀 ~ ChannelDetailsModal ~ currentChannel:", currentChannel)
  const [activeTab, setActiveTab] = useState('1')
  const { user: userData } = useAppSelector((store) => store.auth)
  const { data: channelData } = queries.useGetChannelById({ id: selectedChat?.id }, { enabled: !!selectedChat?.id })
  console.log("🚀 ~ ChannelDetailsModal ~ channelData:", channelData)
  const { mutate: removeMemberMutate } = mutations.useRemoveMemberFromChannel()
  const { mutate: updateRoleMutate } = mutations.useUpdateChannelMemberRole()
  const { mutate } = mutations.useStartConversation()
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (channelData) {
      const matchedTeam = channelData.teams.find(t => t.id === selectedChat?.id)
      if (matchedTeam) {
        const mappedChannel: Channel = {
          id: matchedTeam.id,
          name: matchedTeam.name,
          members: [] // you can later populate with actual channel members
        }
        dispatch(setCurrentChannel(mappedChannel))
      }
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
            message_type: MessageType.System, // distinguish system messages
            channel_id: selectedChat?.id,
            recipient_id: null,
            file_url: null,
            file_type: null,
            metadata: { type: SOCKET.Events.Channel_Updates, event: SOCKET.Type.Removal, id: user?.id },
            parent_id: null,
            sender_id: user?.id, // or you can use a bot/system ID
            sender: {
              id: user?.id,
              name: 'System',
              email: 'system@chat.app', // dummy if needed
            },
            status: 'sent',
          }

          if (isSelfRemoval) {
            dispatch(removeChannelFromChats({ channelId: selectedChat?.id }))
            dispatch(selectChat(null as unknown as ExtendedChatItem))
          }
          // Call API to save the system message
          mutate(systemMessage)
        },
      },
    )
  }

  const updateChannelMemberRole = (user: ChannelMember) => {
    const isAdmin = user?.role == 'admin'
    updateRoleMutate(
      { channel_id: selectedChat?.id, user_id: user?.user_id, new_role: isAdmin ? 'member' : 'admin' },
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
        <TabPane id="2" tabId={'2'}>
          {currentChannel?.members?.map((member: ChannelMember) => (
            <div className="custom-channel-member">
              <UserItem chat={member?.User} />
              <div className="flex-between custom-member-button">
                {/* <SolidButton color="primary" onClick={() => removeMemberFromChannel(member?.User)} title="remove" />
              <SolidButton
                color="primary"
                onClick={() => updateChannelMemberRole(member)}
                title={member?.role == 'admin' ? 'Dismiss' : 'Make Admin'}
              /> */}
                <span className="txt-primary" onClick={() => updateChannelMemberRole(member)}>
                  {member?.role == 'admin' ? 'Dismiss admin' : 'Make admin'}
                </span>
                <span className="txt-secondary" onClick={() => removeMemberFromChannel(member?.User)}>
                  Remove
                </span>
              </div>
            </div>
          ))}
        </TabPane>
      </div>
      <div className="common-flex toolbar-buttons">
        <SvgIcon iconId="log-out" className="common-svg-hw" />
        <SvgIcon iconId="pin" className="common-svg-hw" />
        <SvgIcon iconId="user-add" className="common-svg-hw" />
      </div>
    </>
  )
}

export default ChannelDetailsModal
