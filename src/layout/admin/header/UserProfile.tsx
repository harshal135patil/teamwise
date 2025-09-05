import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { queries } from '../../../api'
import { useAppDispatch } from '../../../store/hooks'
import { SvgIcon } from '../../../shared/icons'
import { logout } from '../../../store/slices/authSlice'
import { Avatar } from '../../../shared/image'
import { ROUTES } from '../../../constants'
import { setScreen } from '../../../store/slices/screenSlice'

const UserProfile = () => {
  const { data } = queries.useGetUserDetails()
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    dispatch(setScreen('email'))
    window.location.href = ROUTES.ADMIN.HOME
  }

  
  const backToChat = () => {
    dispatch(setScreen('webScreen'))
    window.location.href =  ROUTES.ADMIN.HOME
  }

  return (
    <li className="profile-nav on-hover-dropdown pe-0 py-0">
      <div className="profile-media">
        <Avatar data={data?.user} name={data?.user} customClass="img-fluid user-img" />
        <div className="user-data">
          <span>{data?.user?.name}</span>
          <p className="mb-0 text-capitalize">{data?.user?.role}</p>
        </div>
      </div>
      <div className="profile-dropdown on-hover-show-div ">
        <ul className="p-0">
          <li onClick={() => navigate(ROUTES.ADMIN.PROFILE)}>
            <div className="profile-icon">
              <SvgIcon iconId="user-pro" className="common-svg-md" />
            </div>
            <a>{t('Account')}</a>
          </li>
          <li onClick={handleLogout}>
            <div className="profile-icon">
              <SvgIcon iconId="login" className="common-svg-md" />
            </div>
            <a> {t('Logout')}</a>
          </li>
           <li onClick={backToChat}>
            {/* <div className="profile-icon">
              <SvgIcon iconId="login" className="common-svg-md" />
            </div> */}
            <a> {t('Back to Chat')}</a>
          </li>
        </ul>
      </div>
    </li>
  )
}

export default UserProfile
