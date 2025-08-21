import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { getStorage } from '../../utils'

const storage = getStorage()

const initialState = {
  token: storage.getItem(STORAGE_KEYS.TOKEN) || null,
  user: storage.getItem(STORAGE_KEYS.USER) || null,
  isAuthenticated: !!storage.getItem(STORAGE_KEYS.TOKEN),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.token = action.payload.token
      state.user = action.payload.user
      state.isAuthenticated = true
      storage.setItem(STORAGE_KEYS.USER, action.payload.user)
      storage.setItem(STORAGE_KEYS.TOKEN, action.payload.token)
      storage.setItem(STORAGE_KEYS.Team_Member_Role, action.payload)
      storage.setItem(STORAGE_KEYS.Team, action.payload)
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.isAuthenticated = false
      storage.clear()
      window.location.reload()
    },
    emailCheckSuccess: (_, action) => {
      storage.setItem(STORAGE_KEYS.CHECK_EMAIL, action.payload)
    },
    setForgotPasswordEmail: (_, action) => {
      storage.setItem(STORAGE_KEYS.FORGOT_PASSWORD_EMAIL, action.payload)
      storage.removeItem(STORAGE_KEYS.CHECK_EMAIL)
    },
    createTeamSuccess: (_, action) => {
      storage.setItem(STORAGE_KEYS.Team, action.payload.team)
      storage.setItem(STORAGE_KEYS.USER, action.payload.user)
      storage.setItem(STORAGE_KEYS.TOKEN, action.payload.token)
    },
    clearForgotPasswordEmail: () => {
      storage.removeItem(STORAGE_KEYS.FORGOT_PASSWORD_EMAIL)
      storage.removeItem(STORAGE_KEYS.OTP)
    },
  },
})

export const {
  emailCheckSuccess,
  loginSuccess,
  logout,
  setForgotPasswordEmail,
  clearForgotPasswordEmail,
  createTeamSuccess,
} = authSlice.actions

export default authSlice.reducer
