import { useTranslation } from 'react-i18next'
import { SolidButton } from '../../../../shared/button'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'

const JoinTeamForm = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  return (
    <>
      <div className="team-data team-records">
        <div className="team-des">
          <div className="user-info">
            <span>GS</span>
          </div>
          <div className="user-data">
            <h5>Astrolink Corp</h5>

            <span>Powered by esther howard</span>
          </div>
        </div>
        <SolidButton title="join" className="btn-outline-primary" color='transparent' />
      </div>
      <div className="teams-data">
        <span className="text-muted text-center  consent-footer">{t('couldnt_find_the_team_you_are_looking_for')}</span>
        <div className="team-link">
          <div className="team-link-text" onClick={() => dispatch(setScreen('discoverTeam'))}>
            {t('search_existing_teams')}
          </div>
          <span>Or</span>
          <div className="team-link-text" onClick={() => dispatch(setScreen('createTeam'))}>
            {t('create_new_team')}
          </div>
        </div>
      </div>
    </>
  )
}

export default JoinTeamForm
