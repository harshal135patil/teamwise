import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import { ConfirmModal } from '../../../../shared/modal'
import { useAppDispatch } from '../../../../store/hooks'
import { logout } from '../../../../store/slices/authSlice'

const SignOut = () => {
  const [, setDropdownOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const navigate = useNavigate()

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
      <li className="chat-item" onClick={handleLogoutClick}>
        <SvgIcon className="common-svg-hw" iconId="logout" />
        Sign Out
      </li>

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

export default SignOut
