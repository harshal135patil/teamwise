import { useEffect, useState } from 'react'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { ROUTES, STORAGE_KEYS } from '../../../../../../constants'
import { SvgIcon } from '../../../../../../shared/icons'
import { useAppDispatch } from '../../../../../../store/hooks'
import { logout } from '../../../../../../store/slices/authSlice'
import { setScreen } from '../../../../../../store/slices/screenSlice'
import { getStorage } from '../../../../../../utils'
import EditProfileModal from '../../../../chat/chat-area/EditProfileModal'
import CreateChannel from '../../../modals/CreateChannel'

const SettingIcon = () => {
  const [createChannelModal, setCreateChannelModal] = useState(false)
  const [editProfileModal, setEditProfileModal] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)
  const dispatch = useAppDispatch()
  const storage = getStorage()
  useEffect(() => {
    if (editProfileModal || createChannelModal) {
      setDropdownOpen(false)
    }
  }, [editProfileModal, createChannelModal])

  const handleAddNewTeam = () => {
    // storage.removeItem(STORAGE_KEYS.Team_Member_Role)
    // storage.removeItem(STORAGE_KEYS.Team)
    storage.setItem(STORAGE_KEYS.ADDING_TEAM, true)
    dispatch(setScreen('discoverTeam'))
    setDropdownOpen(false)
  }

  const handleEditProfileClick = () => {
    setEditProfileModal(true)
    setDropdownOpen(false)
  }

  const handleCreateChannelClick = () => {
    setCreateChannelModal(true)
    setDropdownOpen(false)
  }
  const redirectToTeamAdmin = () => {
    window.open(ROUTES.ADMIN.PROFILE, '_blank', 'noopener,noreferrer')
    setDropdownOpen(false)
  }

  return (
    <>
      <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="down">
        <DropdownToggle tag="div" className="settings" caret={false}>
          <SvgIcon iconId="sidebar-setting" className="dropdown-icon" />
        </DropdownToggle>
        <DropdownMenu>
          <DropdownItem onClick={handleCreateChannelClick}>Create Channel</DropdownItem>

          {/* <DropdownItem>Invite Members</DropdownItem> */}

          <DropdownItem
            onClick={() => {
              dispatch(logout())
              setDropdownOpen(false) 
            }}
          >
            Logout
          </DropdownItem>

          <DropdownItem onClick={handleAddNewTeam}>Add new team</DropdownItem>
          <DropdownItem onClick={redirectToTeamAdmin}>Team Administration</DropdownItem>

          <DropdownItem onClick={handleEditProfileClick}>Edit Profile</DropdownItem>
        </DropdownMenu>
      </Dropdown>

      <CreateChannel createChannelModal={createChannelModal} setCreateChannelModal={setCreateChannelModal} />

      <EditProfileModal isOpen={editProfileModal} toggle={() => setEditProfileModal(false)} />
    </>
  )
}

export default SettingIcon
