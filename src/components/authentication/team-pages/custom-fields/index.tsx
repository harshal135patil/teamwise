import { useTranslation } from 'react-i18next'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

const CustomFields = () => {
  const { t } = useTranslation()

  return (
    <OnboardingWrapper  wrapperClass="invite-channel">
      <div className="content-title">
        <h1>{t('custom_fields')}</h1>
      </div>
      {/* <SetupProfileForm /> */}
    </OnboardingWrapper>
  )
}
export default CustomFields
