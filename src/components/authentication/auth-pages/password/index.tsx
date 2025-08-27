import { useTranslation } from 'react-i18next'
import { STORAGE_KEYS } from '../../../../constants'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { getStorage } from '../../../../utils'
import AuthWrapper from '../../widgets/AuthWrapper'
import PasswordCheckForm from './PasswordForm'

const Password = () => {
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const checkEmail = storage.getItem(STORAGE_KEYS.CHECK_EMAIL) || null
  const { t } = useTranslation()
  const handleEditMail = () => {
    storage.setItem(STORAGE_KEYS.CHECK_EMAIL, checkEmail)
    dispatch(setScreen('email'))
  }

  return (
    <AuthWrapper bg='new-password'>
      <div className="content-title">
        <h1>{t('enter_your_password')}</h1>
      </div>
      <p>
        {checkEmail}{' '}
        <span className="team-link-text recover-ease" onClick={handleEditMail}>
          {t('edit')}
        </span>
      </p>
      <PasswordCheckForm />
    </AuthWrapper>
  )
}

export default Password
