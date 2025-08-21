import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import { getStorage, getToken } from '../utils'
import { STORAGE_KEYS } from '../constants'

async function put<TInput, TResponse>(url: string, data?: TInput): Promise<TResponse> {
  const authToken = getToken()
  const isFormData = data instanceof FormData
  const storage = getStorage()
  const team = storage.getItem(STORAGE_KEYS.Team)
  const team_id = team?.teamId || team?.id

  const config: AxiosRequestConfig = {
    method: 'PUT',
    url,
    headers: {
      Authorization: `Bearer ${authToken}`,
      'X-Team-ID': team_id,
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
    data,
  }

  try {
    const response = await axios(config)
    return response.data as TResponse
  } catch (error) {
    const axiosError = error as AxiosError<unknown>
    const responseData = axiosError.response?.data as { message?: string }
    const message = responseData?.message || axiosError.message || 'Something went wrong'
    throw new Error(message)
  }
}

export default put
