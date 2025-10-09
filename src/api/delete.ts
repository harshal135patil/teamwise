import { AxiosRequestConfig } from 'axios'
import apiClient from './apiClient'

async function del<TResponse>(url: string, data?: any, config: AxiosRequestConfig = {}): Promise<TResponse> {
  try {
    const response = await apiClient.delete<TResponse>(url, {
      ...config,
      data: data,
    })
    return response.data
  } catch (error) {
    throw error
  }
}

export default del
