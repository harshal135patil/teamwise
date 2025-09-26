import { SvgIcon } from '../../../../../shared/icons'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'
import { useAppSelector } from '../../../../../store/hooks'

const UserProfile = () => {
  const { user } = useAppSelector((store) => store.auth)
  return (
    <div className="user-profile-header">
      <div className="user-info">
        <div className="position-relative">
          <ChatAvatar data={user} name={user} customClass="avatar" />
          <span className="status-dot online" />
        </div>
        <div className="text-group">
          <div className="name">
            {user?.name}
            <SvgIcon iconId="drop-down-menu" className="dropdown-icon" />
          </div>
          <div className="status">Available</div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile
