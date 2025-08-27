import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import CreateTeamForm from './CreateTeamForm'

const CreateTeam = () => {
  const { t } = useTranslation()
  return (
    <AuthWrapper bg='create-team'>
      <div className="content-title">
        <h1>{t('create_your_team')}</h1>
      </div>
      <p className="w-80 margin-b-30">{t('create_team_subtitle')}</p>
      <CreateTeamForm />
    </AuthWrapper>
  )
}

export default CreateTeam
