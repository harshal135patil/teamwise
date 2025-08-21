import { useTranslation } from 'react-i18next'
import InviteChannelForm from './InviteChannelForm'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

const InviteChannel = () => {
  const { t } = useTranslation()

  return (
    <OnboardingWrapper showBackButton onBackClick={() => console.log('Back')} wrapperClass="invite-channel">
      <div className="content-title">
        <h1>{t('name_your_first_channel')}</h1>
      </div>
      <p className="margin-b-15">{t('invite_channel_subtitle')}</p>
      <InviteChannelForm />
    </OnboardingWrapper>
  )
}

export default InviteChannel
