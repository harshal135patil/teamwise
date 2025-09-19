import { memo } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import { AccountResponse } from '../../../../../types'
import SettingIcon from './setting-icon'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'

const UserProfile = memo(({ userData }: { userData?: AccountResponse }) => {
  return (
    <div className="user-profile-header">
      <div className="user-info">
        <ChatAvatar data={userData?.user} name={userData?.user} customClass="avatar" />
        <span className="status-dot online" />
        <div className="text-group">
          <div className="name">
            {userData?.user?.name}
            <SvgIcon iconId="drop-down-menu" className="dropdown-icon" />
          </div>
          <div className="status">Available</div>
        </div>
      </div>
      {/* <SvgIcon iconId='sidebar-setting' className='common-svg-hw' /> */}
      {/* <Button className='dark-mode'>Dark</Button> */}
      <div className="mode-aligns">
        <SettingIcon />
      </div>
    </div>
  )
})

export default UserProfile
