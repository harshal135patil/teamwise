import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import { getStorage, getToken } from '../utils'
import { STORAGE_KEYS } from '../constants'

async function del<TResponse>(url: string, config: AxiosRequestConfig = {}): Promise<TResponse> {
  const authToken = getToken()
  const storage = getStorage()
  const team = storage.getItem(STORAGE_KEYS.Team)
  const team_id = team?.teamId || team?.id

  const defaultConfig: AxiosRequestConfig = {
    method: 'DELETE',
    url,
    headers: {
      Authorization: `Bearer ${authToken}`,
      'X-Team-ID': team_id,
    },
    ...config, // Merge provided config (e.g., data for request body)
  }

  try {
    const response = await axios(defaultConfig)
    return response.data as TResponse
  } catch (error) {
    const axiosError = error as AxiosError<unknown>
    const responseData = axiosError.response?.data as { message?: string }
    const message = responseData?.message || axiosError.message || 'Something went wrong'
    throw new Error(message)
  }
}

export default del
