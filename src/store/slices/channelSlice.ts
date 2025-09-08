import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Channel, ChannelMember, ChannelState } from '../../types'
import { RoleType } from '../../constants'

const initialState: ChannelState = {
  currentChannel: null,
  currentUserRole: 'member',
}

const channelSlice = createSlice({
  name: 'channelSlice',
  initialState,
  reducers: {
    setCurrentChannel: (state, action: PayloadAction<Channel>) => {
      state.currentChannel = action.payload
    },

    // Add a member safely
    addChannelMember: (state, action: PayloadAction<ChannelMember>) => {
      if (state.currentChannel) {
        state.currentChannel.members.push(action.payload)
      }
    },

    removeChannelMember: (state, action: PayloadAction<string | number>) => {
      if (state.currentChannel) {
        state.currentChannel.members = state.currentChannel.members.filter((m) => m.User.id !== action.payload)
      }
    },

    makeChannelAdmin: (state, action: PayloadAction<string | number>) => {
      if (state.currentChannel) {
        const member = state.currentChannel.members.find((m) => m.User.id === action.payload)
        if (member) member.role = RoleType.Admin
      }
    },

    dismissChannelAdmin: (state, action: PayloadAction<string | number>) => {
      if (state.currentChannel) {
        const member = state.currentChannel.members.find((m) => m.User.id === action.payload)
        if (member) member.role = RoleType.Member
      }
    },

    updateMemberRole: (state, action: PayloadAction<{ userId: string | number; newRole: RoleType }>) => {
      if (state.currentChannel) {
        const member = state.currentChannel.members.find((m) => m.User.id === action.payload.userId)
        if (member) {
          member.role = action.payload.newRole
        }
      }
    },
 setCurrentUserRoleInChannel: (
  state,
  action: PayloadAction<{ userId: string | number }>
) => {
  if (state.currentChannel) {
    const member = state.currentChannel.members.find(
      (m) => m.User.id === action.payload.userId
    )
    state.currentUserRole = member ? member.role : RoleType.Member
  } else {
    state.currentUserRole = RoleType.Member
  }
},

  },
})

export const {
  setCurrentChannel,
  addChannelMember,
  removeChannelMember,
  makeChannelAdmin,
  dismissChannelAdmin,
  updateMemberRole,
  setCurrentUserRoleInChannel
} = channelSlice.actions

export default channelSlice.reducer
