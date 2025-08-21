import { HTTP_STATUS } from './httpStatus'
import { URL_KEYS } from './url'
import { STORAGE_KEYS } from './storageKeys'
import { ROUTES } from './routes'
import { KEYS } from './keys'
import { CHAT_CONSTANTS } from './web'
import { SOCKET } from './socket'

export const Href: string = '#Javascript'
export const ImagePath: string = '/assets/images'
export const ImageBaseUrl = import.meta.env.VITE_STORAGE_URL
export const Channel = 'channel'
export const DM = 'dm'
export const MessageType = {
  Video: 'video',
  Image: 'image',
  Text: 'text',
  System: 'system',
  Poll: 'poll',
  File:'file',
  Form:'form'
}
export { HTTP_STATUS, URL_KEYS, STORAGE_KEYS, ROUTES, KEYS, CHAT_CONSTANTS, SOCKET }
