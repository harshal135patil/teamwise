import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap'
import { RoleType, ROUTES, STORAGE_KEYS } from '../../../../../../constants'
import { SvgIcon } from '../../../../../../shared/icons'
import { ConfirmModal } from '../../../../../../shared/modal'
import { useAppDispatch } from '../../../../../../store/hooks'
import { logout } from '../../../../../../store/slices/authSlice'
import { setScreen } from '../../../../../../store/slices/screenSlice'
import { getStorage } from '../../../../../../utils'
import useTeamPermissions from '../../../../../../utils/hooks/useTeamPermissions'
import EditProfileModal from '../../../../chat/modals/EditProfileModal'
import CreateChannel from '../../../modals/CreateChannel'
import InviteMembersModal from './InviteMembersModal'

const SettingIcon = () => {
  const [createChannelModal, setCreateChannelModal] = useState(false)
  const [editProfileModal, setEditProfileModal] = useState(false)
  const [inviteMembersModal, setInviteMembersModal] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const { t } = useTranslation()
  const { checkPermission } = useTeamPermissions()

  // Check if user has admin role
  const userRole = storage.getItem(STORAGE_KEYS.Team_Member_Role) || storage.getItem(STORAGE_KEYS.Team)?.teamRole
  const isAdmin = userRole === RoleType.Admin


  useEffect(() => {
    if (editProfileModal || createChannelModal || inviteMembersModal) {
      setDropdownOpen(false)
    }
  }, [editProfileModal, createChannelModal, inviteMembersModal])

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
    const hasPermission = checkPermission('create_public_channel', {
      title: t('Permission Required'),
      content: t('Only admins or specified members can create channels.'),
      variant: 'warning'
    })

    if (hasPermission) {
      setCreateChannelModal(true)
      setDropdownOpen(false)
    }
  }

  const handleInviteMembersClick = () => {
    const hasPermission = checkPermission('invite_member', {
      title: t('Permission Required'),
      content: t('Only admins can invite new members to the team.'),
      variant: 'warning'
    })

    if (hasPermission) {
      setInviteMembersModal(true)
      setDropdownOpen(false)
    }
  }
  const redirectToTeamAdmin = () => {
    window.open(ROUTES.ADMIN.PROFILE, '_blank', 'noopener,noreferrer')
    setDropdownOpen(false)
  }

  const handleLogoutClick = () => {
    setShowLogoutModal(true)
    setDropdownOpen(false)
  }

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false)
    dispatch(logout())
  }

  return (
    <>
      <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="down">
        <DropdownToggle tag="div" className="settings" caret={false}>
          <SvgIcon iconId="sidebar-setting" className="dropdown-icon" />
        </DropdownToggle>
        <DropdownMenu>
          {(
            <DropdownItem onClick={handleCreateChannelClick}>Create Channel</DropdownItem>
          )}

          {(
            <DropdownItem onClick={handleInviteMembersClick}>Invite Members</DropdownItem>
          )}

          <DropdownItem onClick={handleLogoutClick}>
            Logout
          </DropdownItem>

          <DropdownItem onClick={handleAddNewTeam}>Add new team</DropdownItem>
          {isAdmin && (
            <DropdownItem onClick={redirectToTeamAdmin}>Team Administration</DropdownItem>
          )}

          <DropdownItem onClick={handleEditProfileClick}>Edit Profile</DropdownItem>
        </DropdownMenu>
      </Dropdown>

      <CreateChannel createChannelModal={createChannelModal} setCreateChannelModal={setCreateChannelModal} />

      <InviteMembersModal isOpen={inviteMembersModal} toggle={() => setInviteMembersModal(false)} />

      <EditProfileModal isOpen={editProfileModal} toggle={() => setEditProfileModal(false)} />

      <ConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogoutConfirm}
        title={t('Logout')}
        subtitle={t('Are you sure you want to logout?')}
        confirmText={t('Logout')}
        cancelText={t('Cancel')}
        variant="danger"
        iconId="login"
      />
    </>
  )
}

export default SettingIcon
