import InviteTeamForm from './InviteTeamForm'
import { useTranslation } from 'react-i18next'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

const InviteTeam = () => {
  const { t } = useTranslation()

  return (
    <OnboardingWrapper wrapperClass="invite-user">
      <div className="content-title">
        <h1>{t('invite_your_team')}</h1>
      </div> 
      <p className="margin-b-30">{t('invite_team_subtitle')}</p>
      <InviteTeamForm />
    </OnboardingWrapper>
  )
}

export default InviteTeam
