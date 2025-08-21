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
  
  return (
    <AuthWrapper>
      <div className="content-title">
        <h1>{t('enter_your_password')}</h1>
      </div>
      <p>
        {checkEmail}{' '}
        <span className="team-link-text recover-ease" onClick={() => dispatch(setScreen('email'))}>
          {t('edit')}
        </span>
      </p>
      <PasswordCheckForm />
    </AuthWrapper>
  )
}

export default Password
