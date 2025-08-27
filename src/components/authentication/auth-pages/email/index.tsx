import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { SolidButton } from '../../../../shared/button'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import { clearStorageExcept, getStorage } from '../../../../utils'
import AuthWrapper from '../../widgets/AuthWrapper'
import EmailForm from './EmailForm'
import { STORAGE_KEYS } from '../../../../constants'

const EmailCheck = () => {
  const { t } = useTranslation()

  useEffect(() => {
    clearStorageExcept([STORAGE_KEYS.KEEP_MAIL])
  }, [])

  return (
    <AuthWrapper>
      <div className="content-title">
        <h1>{t('get_started_with_chat')}</h1>
        <Image src="/hand.gif" alt="hand-gif" className="hand-gif" />
      </div>
      <p>{t('enter_your_work_email_address_to_continue')}</p>
      <EmailForm />
      <div className="social-icon ">
        <SolidButton className="btn-light flex-fill border">
          <SvgIcon iconId="google-logo" />
          {t('continue_with_google')}
        </SolidButton>
        <SolidButton className="btn-light flex-fill border">
          <SvgIcon iconId="apple" />
          {t('continue_with_apple')}
        </SolidButton>
      </div>
    </AuthWrapper>
  )
}

export default EmailCheck
