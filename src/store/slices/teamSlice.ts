import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { getStorage, getToken } from '../../utils'

const storage = getStorage()
const token = getToken()

const initialState = {
  token: token || null,
  user: storage.getItem(STORAGE_KEYS.USER) || null,
  isAuthenticated: !!token,
}

const teamSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setTeamName: (_, action) => {
      storage.setItem(STORAGE_KEYS.TEAM_NAME, action.payload)
    },
  },
})

export const { setTeamName } = teamSlice.actions

export default teamSlice.reducer
