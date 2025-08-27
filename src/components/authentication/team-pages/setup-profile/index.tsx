import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import SetupProfileForm from './SetupProfileForm'

const SetupProfile = () => {
  const { t } = useTranslation()

  return (
    <AuthWrapper bg='set-your-profile'>
      <div className="content-title">
        <h1>{t('set_up_your_profile')}</h1>
      </div>
      <p>{t('profile_setup_subtitle')}</p>
      <SetupProfileForm />
    </AuthWrapper>
  )
}
export default SetupProfile
