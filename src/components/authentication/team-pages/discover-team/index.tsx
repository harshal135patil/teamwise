import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import DiscoverTeamForm from './DiscoverTeamForm'

const DiscoverTeam = () => {
  const { t } = useTranslation()
  return (
    <AuthWrapper>
      <div className="content-title">
        <h1>{t('discover_teams')}</h1>
      </div>
      <p>{t('look_for_existing_teams_you_can_join')}</p>
      <DiscoverTeamForm />
    </AuthWrapper>
  )
}

export default DiscoverTeam
