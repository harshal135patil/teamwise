import ChatAvatar from '../../../../../shared/image/ChatAvatar'

const UserChatAvatar = ({ message }: any) => {
  return (
    <div className="avatar">
      <ChatAvatar data={message} name={message?.sender} customClass="avtar-md" />
    </div>
  )
}

export default UserChatAvatar
