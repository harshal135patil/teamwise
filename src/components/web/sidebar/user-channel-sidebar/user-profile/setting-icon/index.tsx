import { useState } from 'react'
import { SvgIcon } from '../../../../../../shared/icons'
import DynamicPopover from '../../../../../../shared/popover'
import CreateChannel from '../../../modals/CreateChannel'
import { useAppDispatch } from '../../../../../../store/hooks'
import { logout } from '../../../../../../store/slices/authSlice'
import { getStorage } from '../../../../../../utils'
import { setScreen } from '../../../../../../store/slices/screenSlice'
import { STORAGE_KEYS } from '../../../../../../constants'

const SettingIcon = () => {
  const [createChannelModal, setCreateChannelModal] = useState(false)
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const handleAddNewTeam = () => {
    storage.removeItem(STORAGE_KEYS.Team_Member_Role)
    storage.removeItem(STORAGE_KEYS.Team)
    storage.setItem(STORAGE_KEYS.ADDING_TEAM, true)
    dispatch(setScreen('discoverTeam'))
  }
  return (
    <>
      <DynamicPopover
      hideArrow
        placement="bottom"
        trigger={
          <div className="settings">
            <SvgIcon iconId="sidebar-setting" />
          </div>
        }
      >
        {({ closePopover }) => (
          <ul className="jump-to-list">
            <li>
              <button
                className="jump-to-option"
                onClick={() => {
                  setCreateChannelModal(true), closePopover()
                }}
              >
                Create Channel
              </button>
              {/* <SolidButton color="primary" title="create channel" onClick={() => setCreateChannelModal(true)} /> */}
            </li>
            <li>
              <button className="jump-to-option">Invite Members</button>
              {/* <SolidButton color="primary" title="create channel" onClick={() => setCreateChannelModal(true)} /> */}
            </li>
            <li onClick={() => dispatch(logout())}>
              <button className="jump-to-option">Logout</button>
              {/* <SolidButton color="primary" title="create channel" onClick={() => setCreateChannelModal(true)} /> */}
            </li>
            <li onClick={handleAddNewTeam}>
              <button className="jump-to-option">Add new team</button>
              {/* <SolidButton color="primary" title="create channel" onClick={() => setCreateChannelModal(true)} /> */}
            </li>
          </ul>
        )}
      </DynamicPopover>

      <CreateChannel createChannelModal={createChannelModal} setCreateChannelModal={setCreateChannelModal} />
    </>
  )
}

export default SettingIcon
