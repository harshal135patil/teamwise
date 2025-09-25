import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from 'reactstrap'
import { queries } from '../../../../api'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { setTeam, setTeamRole } from '../../../../store/slices/teamSlice'
import { Team } from '../../../../types'
import { getInitials } from '../../../../utils'

const WelcomeTeamForm = () => {
  const dispatch = useAppDispatch()
  const { data: teamList, refetch: fetchTeams } = queries.useGetTeamList()
  const { t } = useTranslation()

  const handleOpenTeam = (team: Team) => {
    console.log('🚀 ~ handleOpenTeam ~ team:', team)
    dispatch(setTeam(team))
    dispatch(setTeamRole(team?.role))
    if (team.fields?.length && team.teamCustomField == null) {
      dispatch(setScreen('customFields'))
    } else {
      dispatch(setScreen('webScreen'))
    }
  }

  // useEffect(() => {
  //   if (teamList?.teams?.length === 1) {
  //     dispatch(setScreen('webScreen'))
  //   }
  // }, [teamList, dispatch])

  useEffect(() => {
    fetchTeams()
  }, [])

  return (
    <>
      {teamList?.teams
        // ?.filter((team: Team) => team.status === 'active')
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

            {team.status == 'deactivated' ? (
              <Hint label="Your account has been deactivated">
                <Button
                  className="team-link-text btn-outline-primary gap-2 flex-between"
                  disabled={team.status == 'deactivated'}
                  onClick={() => handleOpenTeam(team)}
                >
                  {t('open')}
                  <SvgIcon className="base-svg-hw" iconId="left-arrow" />
                </Button>
              </Hint>
            ) : (
              <Button
                className="team-link-text btn-outline-primary gap-2 flex-between"
                disabled={team.status == 'deactivated'}
                onClick={() => handleOpenTeam(team)}
              >
                {t('open')}
                <SvgIcon className="base-svg-hw" iconId="left-arrow" />
              </Button>
            )}
          </div>
        ))}
    </>
  )
}

export default WelcomeTeamForm
