import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS, TeamRole } from '../../constants'
import { getStorage } from '../../utils'

const storage = getStorage()

const initialState = {
  teamName: storage.getItem(STORAGE_KEYS.TEAM_NAME) || null,
  team: storage.getItem(STORAGE_KEYS.Team) || null,
  teamRole: storage.getItem(STORAGE_KEYS.Team_Member_Role) || null,
  isTeamAdmin: storage.getItem(STORAGE_KEYS.Team_Member_Role) == TeamRole.Admin || false,
}

const teamSlice = createSlice({
  name: 'team',
  initialState,
  reducers: {
    setTeamName: (state, action) => {
      storage.setItem(STORAGE_KEYS.TEAM_NAME, action.payload)
      state.teamName = action.payload
    },
    removeTeamName: (state) => {
      storage.removeItem(STORAGE_KEYS.TEAM_NAME)
      state.teamName = null
    },
    setTeam: (state, action) => {
      state.team = action.payload
      storage.setItem(STORAGE_KEYS.Team, action.payload)
    },
    removeTeam: (state) => {
      state.team = null
      storage.removeItem(STORAGE_KEYS.Team)
    },
    setTeamRole: (state, action) => {
      state.teamRole = action.payload
      storage.setItem(STORAGE_KEYS.Team_Member_Role, action.payload)
      const isAdmin = action.payload == TeamRole.Admin
      state.isTeamAdmin = isAdmin
    },
    removeTeamRole: (state) => {
      state.teamRole = null
      storage.removeItem(STORAGE_KEYS.Team_Member_Role)
    },
  },
})

export const { setTeamName, removeTeamName, setTeam, removeTeam, setTeamRole, removeTeamRole } = teamSlice.actions

export default teamSlice.reducer
