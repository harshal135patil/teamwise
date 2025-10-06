import { useTranslation } from 'react-i18next'
import { Col, Container, Row } from 'reactstrap'
import { Href, STORAGE_KEYS } from '../../../../constants'
import { Image } from '../../../../shared/image'
import { getStorage } from '../../../../utils'
import WelcomeTeamForm from './WelcomeTeamForm'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'

const WelcomeTeam = () => {
  const storage = getStorage()
  const checkEmail = storage.getItem(STORAGE_KEYS.CHECK_EMAIL) || null
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const handleJoinAddTeam = () => {
    storage.setItem(STORAGE_KEYS.ADDING_TEAM, true)
    dispatch(setScreen('createTeam'))
  }

  return (
    <Container fluid className="login-wrapper welcome-card">
      <Row className="g-0 min-vh-100">
        <Col xl="5" className="left-panel">
          <div className="bg-img bg-1 welcome-page"></div>
          <div className="bg-img bg-2 "></div>
        </Col>
        <Col xl="7" className="common-flex card-flex">
          <div className="login-card text-center">
            <div className="logo">
              <Image src="/logo/logo.png" alt="ChatLogo" />
            </div>
            <div className="content-title">
              <h1>{t('great_to_see_you')} - welcome!</h1>
            </div>
            <p className='w-100'>{t('choose_a_team_below_to_get_back_to_working_with_your_team')}</p>
            <p className="mb-2">
              {t('teams_for')}{' '}
              <a href={Href} className="email-text">
                {checkEmail}
              </a>
            </p>
            <WelcomeTeamForm />
            <span className="text-center w-100 common-flex custom-subtitle flex-wrap fs-16">
              {t('looking_for_a_fresh_start')}
              <div className="link-text ms-1" onClick={() => dispatch(setScreen('email'))}>
                {t('begin_now')}
              </div>
            </span>
            <span className="text-center w-100 common-flex custom-subtitle flex-wrap fs-16">
              Want to add or join new team?
              <div className="link-text ms-1" onClick={handleJoinAddTeam}>
                {t('Add or Join')}
              </div>
            </span>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default WelcomeTeam
