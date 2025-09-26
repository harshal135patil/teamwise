import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FormGroup, Input } from 'reactstrap'
import { ROUTES } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { ConfirmModal } from '../../../../shared/modal'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { logout } from '../../../../store/slices/authSlice'
import { addSideBarBackGround } from '../../../../store/slices/themeCustomizerSlice'
import { useTeamPermissions } from '../../../../utils/hooks'
import EditProfileModal from '../../chat/modals/EditProfileModal'
import CreateChannel from '../modals/CreateChannel'
import InviteMembersModal from './InviteMembersModal'

const Settings = () => {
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
  const navigate = useNavigate()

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
    navigate(`/`, { replace: true })
    setShowLogoutModal(false)
    dispatch(logout())
  }

  return (
    <>
      <div className="setting-list">
        <h6>Settings</h6>
        <ul className="chat-list">
          {isTeamAdmin && (
            <li className="chat-item" onClick={redirectToTeamAdmin}>
              <SvgIcon className="common-svg-hw" iconId="administration" />
              Team Administration
            </li>
          )}

          <li className="chat-item" onClick={handleEditProfileClick}>
            <SvgIcon className="common-svg-hw" iconId="editprofile" />
            Edit Profile
          </li>

          <li className="chat-item" onClick={() => darkModeHandler(mixBackgroundLayout !== 'light' ? 'light' : 'dark')}>
            <div className={`mode ${mixBackgroundLayout !== 'light' ? 'active' : ''}`}>
              {mixBackgroundLayout === 'dark' ? (
                <SvgIcon className="common-svg-hw for-dark" iconId="light-mode" />
              ) : (
                <SvgIcon className="common-svg-hw for-light" iconId="dark-mode" />
              )}
            </div>
            Dark-Mode
            <FormGroup switch>
              <Input type="switch" checked={mixBackgroundLayout !== 'light'} />
            </FormGroup>
          </li>

          <li className="chat-item">
            <SvgIcon className="common-svg-hw dnd" iconId="dnd" />
            Do Not Disturb
            <FormGroup switch>
              <Input type="switch" checked={true} />
            </FormGroup>
          </li>

          <li className="chat-item" onClick={handleInviteMembersClick}>
            <SvgIcon className="common-svg-hw dnd" iconId="dnd" />
            Intive Team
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

export default Settings
