import { FALLBACKS } from './fallback'
import { HTTP_STATUS } from './httpStatus'
import { KEYS } from './keys'
import { ROUTES } from './routes'
import { SOCKET } from './socket'
import { STORAGE_KEYS } from './storageKeys'
import { URL_KEYS } from './url'
import { CHAT_CONSTANTS } from './web'

export const Href: string = '#Javascript'
export const ImagePath: string = '/assets/images'
export const ImageBaseUrl = import.meta.env.VITE_STORAGE_URL
export const Channel = 'channel'
export const DM = 'dm'

export enum ChatType {
  Channel = 'channel',
  DM = 'dm',
}

export enum RoleType {
  Admin = 'admin',
  User = 'user',
  Member = 'member',
}

export enum TeamRole {
  Admin = 'admin',
  User = 'user',
  Member = 'member',
}

export enum ChannelRole {
  Admin = 'admin',
  User = 'user',
  Member = 'member',
}

export enum UserAvailabilityStatus {
  Online = 'online',
  Offline = 'offline',
  Away = 'away',
}

export enum UserTeamStatus {
  Active = 'active',
  Deactivated = 'deactivated',
  Requested = 'requested',
  Rejected = 'rejected',
  Joined = 'joined',
}

export enum MessageType {
  Text = 'text',
  Image = 'image',
  File = 'file',
  Video = 'video',
  Audio = 'audio',
  Poll = 'poll',
  Form = 'form',
  System = 'system',
  Call = 'call',
  Location = 'location',
  Contact = 'contact',
  Sticker = 'sticker',
  Gif = 'gif',
  Voice = 'voice',
  Document = 'document',
  Link = 'link',
  Reminder = 'reminder',
}

export { CHAT_CONSTANTS, FALLBACKS, HTTP_STATUS, KEYS, ROUTES, SOCKET, STORAGE_KEYS, URL_KEYS }

