import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import { Params } from '../types'
import { getStorage, getToken } from '../utils'
import { STORAGE_KEYS } from '../constants'

async function get<T>(url: string, params?: Params): Promise<T> {
  const token = getToken()
  const storage = getStorage()
  const team = storage.getItem(STORAGE_KEYS.Team)

  const team_id = team?.teamId || team?.id

  const config: AxiosRequestConfig = {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Team-ID': team_id,
    },
    params,
  }

  try {
    const response = await axios.get<T>(url, config)
    return response.data
  } catch (error) {
    const axiosError = error as AxiosError<unknown>

    const responseData = axiosError.response?.data as { message?: string }
    const message = responseData?.message || axiosError.message || 'Something went wrong'

    throw new Error(message)
  }
}

export default get
