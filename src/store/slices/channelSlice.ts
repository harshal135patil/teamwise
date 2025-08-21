import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Channel, ChannelMember, ChannelState } from '../../types'

const initialState: ChannelState = {
  currentChannel: null,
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
        if (member) member.role = 'admin'
      }
    },

    dismissChannelAdmin: (state, action: PayloadAction<string | number>) => {
      if (state.currentChannel) {
        const member = state.currentChannel.members.find((m) => m.User.id === action.payload)
        if (member) member.role = 'member'
      }
    },

    updateMemberRole: (state, action: PayloadAction<{ userId: string | number; newRole: 'admin' | 'member' }>) => {
      if (state.currentChannel) {
        const member = state.currentChannel.members.find((m) => m.User.id === action.payload.userId)
        if (member) {
          member.role = action.payload.newRole
        }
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
} = channelSlice.actions

export default channelSlice.reducer
