import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FormGroup, Input } from 'reactstrap'
import { ROUTES } from '../../../../../../constants'
import ConfigDB from '../../../../../../data/theme'
import { SvgIcon } from '../../../../../../shared/icons'
import { ConfirmModal } from '../../../../../../shared/modal'
import { useAppDispatch, useAppSelector } from '../../../../../../store/hooks'
import { logout } from '../../../../../../store/slices/authSlice'
import { addSideBarBackGround } from '../../../../../../store/slices/themeCustomizerSlice'
import useTeamPermissions from '../../../../../../utils/hooks/useTeamPermissions'
import EditProfileModal from '../../../../chat/modals/EditProfileModal'
import CreateChannel from '../../../modals/CreateChannel'
import InviteMembersModal from './InviteMembersModal'

const SettingIcon = () => {
  const [createChannelModal, setCreateChannelModal] = useState(false)
  const [editProfileModal, setEditProfileModal] = useState(false)
  const [inviteMembersModal, setInviteMembersModal] = useState(false)
  const [, setDropdownOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  // const toggleDropdown = () => setDropdownOpen((prev) => !prev)
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const { checkPermission } = useTeamPermissions()
  const { isTeamAdmin } = useAppSelector((store) => store.team)
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)
  const darkModeHandler = (data: string) => dispatch(addSideBarBackGround(data))

  useEffect(() => {
    if (editProfileModal || createChannelModal || inviteMembersModal) {
      setDropdownOpen(false)
    }
  }, [editProfileModal, createChannelModal, inviteMembersModal])

  // const handleAddNewTeam = () => {
  //   storage.setItem(STORAGE_KEYS.ADDING_TEAM, true)
  //   dispatch(setScreen('discoverTeam'))
  //   setDropdownOpen(false)
  // }

  const handleEditProfileClick = () => {
    setEditProfileModal(true)
    setDropdownOpen(false)
  }

  // const handleCreateChannelClick = () => {
  //   const hasPermission = checkPermission('create_public_channel', {
  //     title: t('Permission Required'),
  //     content: t('Only admins or specified members can create channels.'),
  //     variant: 'warning',
  //   })

  //   if (hasPermission) {
  //     setCreateChannelModal(true)
  //     setDropdownOpen(false)
  //   }
  // }

  const handleInviteMembersClick = () => {
    const hasPermission = checkPermission('invite_member', {
      title: t('Permission Required'),
      content: t('Only admins can invite new members to the team.'),
      variant: 'warning',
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
      {/* <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="down">
        <DropdownToggle tag="div" className="settings" caret={false}>
          <SvgIcon iconId="sidebar-setting" className="dropdown-icon" />
        </DropdownToggle>
        <DropdownMenu>
          {<DropdownItem onClick={handleCreateChannelClick}>Create Channel</DropdownItem>}

          {<DropdownItem onClick={handleInviteMembersClick}>Invite Members</DropdownItem>}

          <DropdownItem onClick={handleLogoutClick}>Logout</DropdownItem>

          <DropdownItem onClick={handleAddNewTeam}>Add new team</DropdownItem>
          {isTeamAdmin && <DropdownItem onClick={redirectToTeamAdmin}>Team Administration</DropdownItem>}

          <DropdownItem onClick={handleEditProfileClick}>Edit Profile</DropdownItem>
        </DropdownMenu>
      </Dropdown> */}

      <div className="setting-list">
        <h6>Settings</h6>
        <ul className="chat-list">
          {/* <li className="chat-item" onClick={handleCreateChannelClick}>
          <SvgIcon className='common-svg-hw' iconId='create-channel' />
            Create Channel
          </li>

          <li className="chat-item" onClick={handleInviteMembersClick}>
          <SvgIcon className='common-svg-hw' iconId='inivite-members' />
            Invite Members
          </li>

          <li className="chat-item" onClick={handleAddNewTeam}>
          <SvgIcon className='common-svg-hw' iconId='new-team' />
            Add new team
          </li> */}

          {isTeamAdmin && (
            <li className="chat-item" onClick={redirectToTeamAdmin}>
              <SvgIcon className="common-svg-hw" iconId="administration" />
              Team Administration
            </li>
          )}

          <li className="chat-item" onClick={handleEditProfileClick}>
            <SvgIcon className="common-svg-hw" iconId="edit-profile" />
            Edit Profile
          </li>

          <li
            className="chat-item"
            onClick={() => darkModeHandler(ConfigDB.color.mixBackgroundLayout !== 'light' ? 'light' : 'dark')}
          >
            <div className={`mode ${ConfigDB.color.mixBackgroundLayout !== 'light' ? 'active' : ''}`}>
              <SvgIcon className="common-svg-hw for-dark" iconId="moon" />
              {/* <SvgIcon className="common-svg-hw for-light" iconId="sun" /> */}
            </div>
            Dark-Mode
            <FormGroup switch>
              <Input type="switch" checked={mixBackgroundLayout !== 'light'} />
            </FormGroup>
          </li>

          <li className="chat-item" onClick={handleInviteMembersClick}>
            <SvgIcon className="common-svg-hw dnd" iconId="dnd" />
            Do Not Disturb
            <FormGroup switch>
              <Input type="switch" checked={true} />
            </FormGroup>
          </li>

          <li className="chat-item" onClick={handleInviteMembersClick}>
            <SvgIcon className="common-svg-hw shortcut" iconId="shortcuts" />
            Shortcuts
          </li>

          <li className="chat-item" onClick={handleInviteMembersClick}>
            <SvgIcon className="common-svg-hw version" iconId="version" />
            Version
          </li>

          <li className="chat-item" onClick={handleLogoutClick}>
            <SvgIcon className="common-svg-hw" iconId="logout" />
            Sign Out
          </li>
        </ul>
      </div>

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
