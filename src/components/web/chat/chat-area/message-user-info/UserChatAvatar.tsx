import { FC } from 'react'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'
import { Message } from '../../../../../types/common'
import { SvgIcon } from '../../../../../shared/icons'
interface UserChatAvatarProps {
  message: Message
  customIcon?: string
}

const UserChatAvatar: FC<UserChatAvatarProps> = ({ message, customIcon }) => {
  return (
    <div className="avatar">
      {customIcon ? (
        <SvgIcon iconId={customIcon} className='avtar-md' />
      ) : (
        <ChatAvatar data={message?.sender} name={message?.sender} customClass="avtar-md" />
      )}
    </div>
  )
}

export default UserChatAvatar
