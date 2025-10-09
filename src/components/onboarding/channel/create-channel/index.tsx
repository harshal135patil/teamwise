import { useTranslation } from 'react-i18next'
import { Col, Container, Row } from 'reactstrap'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import CreateChannelForm from './CreateChannelForm'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'

const CreateChannel = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  return (
    <Container fluid className="login-wrapper welcome-card invite-channel auth-background">
      <Row className="g-0 min-vh-100">
        <Col className="common-flex card-flex">
          <div className="login-card text-center">
            <div className="back-btn-badge" onClick={() => dispatch(setScreen('channelBanner'))}>
              <SvgIcon iconId="back-arrow-icon" className="common-svg-hw back-btn-icon" />
            </div>
            <div className="logo">
              <Image src="/logo/logo.png" alt="ChatLogo" />
            </div>
            <div className="content-title">
              <h1>{t('give_your_first_channel_name')}</h1>
            </div>
            <p className="margin-b-15">{t('create_channel_subtitle')}</p>
            <CreateChannelForm />
            <span className="text-center w-100 common-flex custom-subtitle flex-wrap bottom-footer">
              {t('looking_for_a_fresh_start')}
              <div className="link-text ms-1" onClick={() => dispatch(setScreen('email'))}>
                {t('begin_now')}
              </div>
            </span>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default CreateChannel
