import { useTranslation } from 'react-i18next'
import AuthWrapper from '../../widgets/AuthWrapper'
import DiscoverTeamForm from './DiscoverTeamForm'
import { getStorage } from '../../../../utils'
import { useEffect } from 'react'
import { STORAGE_KEYS } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'

const DiscoverTeam = () => {
  const { t } = useTranslation()
  const storage = getStorage()
  const isAddingTeam = storage.getItem(STORAGE_KEYS.ADDING_TEAM)
  const dispatch = useAppDispatch()
  useEffect(() => {
    if (isAddingTeam) {
      storage.removeItem(STORAGE_KEYS.SELECTED_CHAT)
    }
  }, [])

  const handleRedirectToChat = () => {
    dispatch(setScreen('webScreen'))
    storage.removeItem(STORAGE_KEYS.ADDING_TEAM)
  }
  return (
    <AuthWrapper bg="discover-team">
      <div className="content-title">
        {isAddingTeam &&
          <div className='back-btn-badge' onClick={handleRedirectToChat}>
            <SvgIcon className="back-btn-icon" iconId="back-arrow-icon" />
          </div>}
        <h1>{t('discover_teams')}</h1> 
      </div>
      <p>{t('look_for_existing_teams_you_can_join')}</p>
      <DiscoverTeamForm />
      <span className="text-center w-100 common-flex custom-subtitle">
        {t('looking_for_a_fresh_start')}
        <div className="link-text ms-1" onClick={() => dispatch(setScreen('email'))}>
          {t('begin_now')}
        </div>
      </span>
    </AuthWrapper>
  )
}

export default DiscoverTeam
