import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import DiscoverTeamForm from './DiscoverTeamForm'
import { getStorage } from '../../../../utils'
import { useEffect } from 'react'
import { STORAGE_KEYS } from '../../../../constants'

const DiscoverTeam = () => {
  const { t } = useTranslation()
  const storage = getStorage()
  const isAddingTeam = storage.getItem(STORAGE_KEYS.ADDING_TEAM)
  useEffect(()=> {
  if(isAddingTeam){
    storage.removeItem(STORAGE_KEYS.SELECTED_CHAT)
  }
  },[])

  return (
    <AuthWrapper bg='discover-team'>
      <div className="content-title">
        <h1>{t('discover_teams')}</h1>
      </div>
      <p>{t('look_for_existing_teams_you_can_join')}</p>
      <DiscoverTeamForm />
    </AuthWrapper>
  )
}

export default DiscoverTeam
