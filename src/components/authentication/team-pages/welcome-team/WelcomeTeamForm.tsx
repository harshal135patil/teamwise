import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { queries } from '../../../../api'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { Team } from '../../../../types'
import { getInitials, getStorage } from '../../../../utils'
import { STORAGE_KEYS } from '../../../../constants'

const WelcomeTeamForm = () => {
  const dispatch = useAppDispatch()
  const { data: teamList, refetch: fetchTeams } = queries.useGetTeamList()
  const { t } = useTranslation()
  const storage = getStorage()
  const handleOpenTeam = (team: Team) => {
    storage.setItem(STORAGE_KEYS.Team, team)
    storage.setItem(STORAGE_KEYS.Team_Member_Role, team?.role)
    dispatch(setScreen('webScreen'))
  }

  useEffect(() => {
    if (teamList?.teams?.length === 1) {
      dispatch(setScreen('webScreen'))
    }
  }, [teamList, dispatch])

  useEffect(() => {
    fetchTeams()
  }, [])

  return (
    <>
      {teamList?.teams
        ?.filter((team: Team) => team.status === 'active')
        .map((team: Team) => (
          <div className="team-data team-records" key={team.id}>
            <div className="team-des">
              <div className="user-info">
                <span>{getInitials(team.name)}</span>
              </div>
              <div className="user-data">
                <h5>{team.name}</h5>
              </div>
            </div>

            <div className="team-link-text btn-outline-primary gap-2 flex-between" onClick={() => handleOpenTeam(team)}>
              {t('open')}
              <SvgIcon className="base-svg-hw" iconId="left-arrow" />
            </div>
          </div>
        ))}
    </>
  )
}

export default WelcomeTeamForm
