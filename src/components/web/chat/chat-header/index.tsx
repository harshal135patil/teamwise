// import { useState } from 'react'
// import { mutations, queries } from '../../../../api'
// import { Channel } from '../../../../constants'
// import { socket } from '../../../../services/socket-setup'
// import { SvgIcon } from '../../../../shared/icons'
// import ChatAvatar from '../../../../shared/image/ChatAvatar'
// import { SimpleModal } from '../../../../shared/modal'
// import { useAppSelector } from '../../../../store/hooks'
// import { useDebounce } from '../../../../utils/hooks'
// import ChannelDetailsModal from '../modals/ChannelDetailsModal'

// const ChatHeader = () => {
//   const { selectedChat, userStatus } = useAppSelector((store) => store.chat)
//   const status = userStatus[selectedChat?.id] || 'offline'
//   const [searchTerm, setSearchTerm] = useState('')
//   const [selectedMembers, setSelectedMembers] = useState<Array<{ value: string; label: string }>>([])
//   const debouncedSearchTerm = useDebounce(searchTerm, 300)
//   const { user } = useAppSelector((store) => store.auth)
//   const { data: allTeamMembers } = queries.useGetTeamMembersList({ search: debouncedSearchTerm })
//   const { mutate: addMembersToChannel, isPending } = mutations.useAddMemberToChannel()

//   const memberOptions =
//     allTeamMembers?.members?.map((member) => ({
//       label: member.name,
//       value: member.id,
//     })) || []

//   const handleAddMembersToChannel = () => {
//     if (selectedMembers.length === 0 || !selectedChat?.id) return

//     const membersPayload = selectedMembers.map((member) => ({
//       user_id: member.value,
//       role: 'member',
//       User: user
//     }))

//     addMembersToChannel(
//       {
//         channel_id: selectedChat.id,
//         members: membersPayload,
//       },
//       {
//         onSuccess: () => {
//           // Notify via socket
//           socket.emit('member-added-to-channel', {
//             channelId: selectedChat.id,
//             userIds: selectedMembers.map((m) => m.value),
//             channel: {
//               id: selectedChat.id,
//               name: selectedChat.name,
//               description: selectedChat.description,
//               type: selectedChat.type,
//             },
//           })
//           setSelectedMembers([])
//           setSearchTerm('')
//         },
//       },
//     )
//   }

//   const [detailModal, setDetailModal] = useState(false)

//   return (
//     <div className="user-profile-header">
//       <div className="user-info avatar-container">
//         <ChatAvatar
//           data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
//           name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
//           customClass="avatar"
//         />
//         {selectedChat?.type !== Channel && <span className={`status-dot ${status}`} />}

//         <div className="text-group" onClick={() => setDetailModal(true)}>
//           <div className="name">
//             {selectedChat?.name}
//             <SvgIcon iconId="dropdown-arrow" className="dropdown-icon" />
//           </div>
//           <div className="status">Available</div>
//         </div>
//       </div>
//       <div className="common-flex gap-2">
//         <div
//           className="settings"
//           // disabled={webrtcService.isInCall()}
//         >
//           <SvgIcon iconId={'video-call'} />
//         </div>
//         <div className="settings">
//           <SvgIcon iconId={'call'} />
//         </div>
//       </div>
//       <SimpleModal
//         className="custom-channel"
//         isOpen={detailModal}
//         onClose={() => setDetailModal(false)}
//         title={selectedChat?.name}
//         size="lg"
//       >
//         <ChannelDetailsModal />
//       </SimpleModal>
//     </div>
//   )
// }

// export default ChatHeader

import { useState } from 'react'
import { Channel } from '../../../../constants'
import { webrtcService } from '../../../../services/webrtc.service'
import { SvgIcon } from '../../../../shared/icons'
import ChatAvatar from '../../../../shared/image/ChatAvatar'
import { SimpleModal } from '../../../../shared/modal'
import { useAppSelector } from '../../../../store/hooks'
import ChannelDetailsModal from '../modals/ChannelDetailsModal'

const ChatHeader = () => {
  const { selectedChat, userStatus } = useAppSelector((store) => store.chat)
  const { user } = useAppSelector((store) => store.auth)
  const status = userStatus[selectedChat?.id] || 'offline'
  // const [searchTerm, setSearchTerm] = useState('')
  // const [selectedMembers, setSelectedMembers] = useState<Array<{ value: string; label: string }>>([])
  // const debouncedSearchTerm = useDebounce(searchTerm, 300)
  // const { data: allTeamMembers } = queries.useGetTeamMembersList({ search: debouncedSearchTerm })
  // const { mutate: addMembersToChannel, isPending } = mutations.useAddMemberToChannel()
  const [detailModal, setDetailModal] = useState(false)
  const isMyChat = selectedChat.id == user.id && selectedChat.type != Channel
  const isInCall = webrtcService.isInCall()
  const [isOpen, setIsOpen] = useState(false)

  // const memberOptions =
  //   allTeamMembers?.members?.map((member) => ({
  //     label: member.name,
  //     value: member.id,
  //   })) || []

  // const handleAddMembersToChannel = () => {
  //   if (selectedMembers.length === 0 || !selectedChat?.id) return

  //   const membersPayload = selectedMembers.map((member) => ({
  //     user_id: member.value,
  //     role: 'member',
  //     User: user
  //   }))

  //   addMembersToChannel(
  //     {
  //       channel_id: selectedChat.id,
  //       members: membersPayload,
  //     },
  //     {
  //       onSuccess: () => {
  //         socket.emit('member-added-to-channel', {
  //           channelId: selectedChat.id,
  //           userIds: selectedMembers.map((m) => m.value),
  //           channel: {
  //             id: selectedChat.id,
  //             name: selectedChat.name,
  //             description: selectedChat.description,
  //             type: selectedChat.type,
  //           },
  //         })
  //         setSelectedMembers([])
  //         setSearchTerm('')
  //       },
  //     },
  //   )
  // }

  const handleStartVideoCall = async () => {
    if (!selectedChat || !user || isInCall) return

    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat.id, selectedChat.name, chatType, 'video', user)
  }

  const handleStartAudioCall = async () => {
    if (!selectedChat || !user || isInCall) return

    const chatType = selectedChat.type === Channel ? 'channel' : 'dm'
    await webrtcService.initiateCall(selectedChat.id, selectedChat.name, chatType, 'audio', user)
  }

  return (
    <div className="user-profile-header">
      <div className="user-info avatar-container">
        <ChatAvatar
          data={selectedChat?.type === Channel ? { avatar: '#' } : selectedChat}
          name={selectedChat?.type === Channel ? { name: '#' } : selectedChat}
          customClass="avatar"
        />
        {!isMyChat && selectedChat?.type != 'channel' && <span className={`status-dot ${status}`} />}

        <div className="text-group" onClick={() => setDetailModal(true)}>
          <div className="name">
            {`${selectedChat?.name} ${isMyChat ? '(ME)' : ''}`}
            <SvgIcon iconId="dropdown-arrow" className="dropdown-icon" />
          </div>
          <div className="status">
            {selectedChat?.type === Channel
              ? 'Channel'
              : !isMyChat
                ? status === 'online'
                  ? 'Online'
                  : status === 'away'
                    ? 'Away'
                    : 'Offline'
                : null}
          </div>
        </div>
      </div>

      <div className="common-flex header-utilities">
        {/* <button className='' >
          <SvgIcon iconId={'video-call'}  />
        </button> */}

        {/* <button className="search-bar">
          <SvgIcon  iconId={'search'} />
        </button> */}

        <div className="header-right-wrapper ">
          {/* Search Form */}
          <form className={`search-full ${isOpen ? 'active' : ''}`} action="#" method="get">
            <div className="form-group w-100">
              <div className="Typeahead">
                <div className="u-posRelative">
                  <input
                    className="search-input form-control-plaintext w-100"
                    type="text"
                    placeholder="Search anything .."
                    name="q"
                    autoFocus={isOpen}
                  />
                  {/* Close Btn */}
                  {isOpen && (
                    <button type="button" className="close-search" onClick={() => setIsOpen(false)}>
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </form>

          {/* Search Icon */}
          <span className="header-search" onClick={() => setIsOpen(true)}>
            <SvgIcon iconId="search" className="search-bar " />
          </span>
        </div>
        {!isMyChat && (
          <button
            className={`settings ${isInCall ? 'disabled' : ''}`}
            onClick={handleStartVideoCall}
            disabled={isInCall}
            title="Start video call"
          >
            <SvgIcon iconId={'video-call'} />
          </button>
        )}
        {!isMyChat && (
          <button
            className={`settings ${isInCall ? 'disabled' : ''}`}
            onClick={handleStartAudioCall}
            disabled={isInCall}
            title="Start audio call"
          >
            <SvgIcon iconId={'call'} />
          </button>
        )}
      </div>

      <SimpleModal
        className="custom-channel"
        isOpen={detailModal}
        onClose={() => setDetailModal(false)}
        title={selectedChat?.name}
        size="lg"
      >
        <ChannelDetailsModal />
      </SimpleModal>
    </div>
  )
}

export default ChatHeader
