import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import JoinTeamForm from './JoinTeamForm'

const JoinTeam = () => {
  const { t } = useTranslation()
  return (
    <AuthWrapper>
      <div className="content-title">
        <h1>{t('teams_you_can_join')}</h1>
      </div>
      <p>{t('join_team_subtitle')}</p>
      <JoinTeamForm />
    </AuthWrapper>
  )
}

export default JoinTeam
