import { memo } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import { Image } from '../../../../../shared/image'
import { AccountResponse } from '../../../../../types'
import SettingIcon from './setting-icon'

const UserProfile = memo(({ userData }: { userData?: AccountResponse }) => {
  return (
    <div className="user-profile-header">
      <div className="user-info">
        <Image src="/user/1.png" alt="User Avatar" className="avatar" />
        <span className="status-dot online" />
        <div className="text-group">
          <div className="name">
            {userData?.user?.name}
            <SvgIcon iconId="dropdown-arrow" className="dropdown-icon" />
          </div>
          <div className="status">Available</div>
        </div>
      </div>
      <SettingIcon />
    </div>
  )
})

export default UserProfile
