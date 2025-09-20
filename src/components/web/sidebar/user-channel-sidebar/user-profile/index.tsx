import { memo } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'
import { AccountResponse } from '../../../../../types'

const UserProfile = memo(({ userData }: { userData?: AccountResponse }) => {
  console.log("🚀 ~ userData:", userData)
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
      {/* <div className="mode-aligns">
        <SettingIcon />
      </div> */}
    </div>
  )
})

export default UserProfile
