import { useTranslation } from 'react-i18next'
import { Href, STORAGE_KEYS } from '../../../../constants'
import { getStorage } from '../../../../utils'
import AuthWrapper from '../../widgets/AuthWrapper'
import VerifyOtpForm from './OtpVerificationForm'

const OtpVerification = () => {
  const storage = getStorage()
  const forgotPasswordEmail = storage.getItem(STORAGE_KEYS.FORGOT_PASSWORD_EMAIL) || null
  const checkEmail = storage.getItem(STORAGE_KEYS.CHECK_EMAIL) || null
  const email = forgotPasswordEmail || checkEmail
  const { t } = useTranslation()
  return (
    <AuthWrapper>
      <div className="content-title">
        <h1>{t('enter_your_otp_to_proceed')}</h1>
     
      </div>
      <p className="margin-b-38 w-100">
        {t('a_code_has_been_sent_to')}{' '}
        <a className="link-text" href={Href}>
          {email}
        </a>
          
      </p>
      <VerifyOtpForm />
    </AuthWrapper>
  )
}

export default OtpVerification
