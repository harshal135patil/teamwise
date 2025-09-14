import { AxiosRequestConfig } from 'axios'
import apiClient from './apiClient'

async function del<TResponse>(url: string, config: AxiosRequestConfig = {}): Promise<TResponse> {
  try {
    const response = await apiClient.delete<TResponse>(url, config)
    return response.data
  } catch (error) {
    throw error
  }
}

export default del
