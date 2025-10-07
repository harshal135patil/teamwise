import axios, { AxiosError, AxiosResponse } from 'axios'
import { STORAGE_KEYS } from '../constants'
import { getStorage, getToken } from '../utils'
import { Screen } from '../types'

const excludeScreen = [
  'email',
  'forgotPassword',
  'password',
  'otp',
  'resetPassword',
  'joinTeam',
  'createTeam',
  'setupProfile',
  'discoverTeam',
  'welcome',
  'termsAndConditions',
  'redirectScreen',
  'customFields',
  'channelBanner',
  'createChannel',
  'inviteChannel',
  'inviteTeam',
]
const storage = getStorage()

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getToken()
    const storage = getStorage()
    const team = storage.getItem(STORAGE_KEYS.Team)
    console.log("🚀 ~ team:", team)
    const team_id = team?.teamId | team?.id | team?.team?.teamId
    console.log("🚀 ~ team_id:", team_id)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (team_id) {
      config.headers['X-Team-ID'] = team_id
    }

    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json'
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error: AxiosError) => {
    const currentScreen = storage.getItem('currentScreen') as Screen | null
    
    if (error.response?.status === 401 && currentScreen && !excludeScreen.includes(currentScreen)) {
      // Clear storage and redirect to login
      const storage = getStorage()
      storage.clear()

      // Redirect to login screen
      window.location.href = '/'

      // Show notification
      console.warn('Session expired. Please login again.')
    }

    const responseData = error.response?.data as { message?: string }
    const message = responseData?.message || error.message || 'Something went wrong'

    return Promise.reject(new Error(message))
  },
)

export default apiClient
