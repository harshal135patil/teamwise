import { useState } from 'react'
import { mutations } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { socket } from '../../../../services/socket-setup'
import { addChannelMember } from '../../../../store/slices/channelSlice'

const AddChannelMember = ({ setAddMembersModal }: any) => {
  const [selectedMembers, setSelectedMembers] = useState<any>([])
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { mutate: addMembersToChannel } = mutations.useAddMemberToChannel()
  const { user } = useAppSelector((store) => store.auth)
  const { currentChannel } = useAppSelector((store) => store.channel)
  const dispatch = useAppDispatch()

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
  const handleAddMembersToChannel = () => {
    if (selectedMembers.length === 0 || !selectedChat?.id) return

    const membersPayload = selectedMembers.map((member: any) => ({
      user_id: member?.value,
      role: 'member',
      User: user,
    }))

    addMembersToChannel(
      {
        channel_id: selectedChat?.id,
        members: membersPayload,
      },
      {
        onSuccess: () => {
          membersPayload.forEach((member: any) => {
            dispatch(addChannelMember(member))
          })

          socket.emit('member-added-to-channel', {
            channelId: selectedChat?.id,
            userIds: selectedMembers.map((m: any) => m.value),
            channel: {
              id: selectedChat?.id,
              name: selectedChat?.name,
              description: selectedChat?.description,
              type: selectedChat?.type,
            },
          })
          // dispatch(
          //   updateChannelMembers({
          //     channelId: selectedChat.id,
          //     memberIds: selectedMembers?.map((member) => member.value),
          //   }),
          // )

          setSelectedMembers([])
          setAddMembersModal(false)
          // setSelectedMembers([])
        },
      },
    )
  }

  return (
    <div>
      <UserChannelSelector
        name="groupMembers"
        placeholder="Select members..."
        isMulti={true}
        includeUsers={true}
        includeChannels={false}
        // maxInitialItems={3}
        excludeIds={currentChannel?.members?.map((member) => member.user_id)}
        value={selectedMembers}
        onSelectionChange={(selected) => setSelectedMembers(selected)}
      />

      <SolidButton
        title={'Add Members'}
        onClick={handleAddMembersToChannel}
        color="primary"
        className="w-100"
        disabled={selectedMembers?.length === 0}
      />
    </div>
  )
}

export default AddChannelMember
