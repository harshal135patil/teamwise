import { useTranslation } from 'react-i18next'
import { Button, Col, Container, Row } from 'reactstrap'
import { channelBannerData } from '../../../../data'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'

const ChannelBanner = () => {
  const dispatch = useAppDispatch()
  const { t } = useTranslation()

  return (
    <Container fluid className="login-wrapper channels  auth-background">
      <Row className="g-0 min-vh-100">
        <Col className="common-flex card-flex">
          <div className="login-card text-center">
            <div className="back-btn-badge" onClick={() => dispatch(setScreen('inviteTeam'))}>
              <SvgIcon iconId="back-arrow-icon" className="back-btn-icon" />
            </div>
            <div className="logo">
              <Image src="/logo/logo.png" alt="ChatLogo" />
            </div>
            <div className="content-title">
              <h1>{t('chat_in_channels')}</h1>
            </div>
            <p className="margin-b-30">{t('chat_in_channels_subtitle')}</p>
            <span className="d-flex divider-text margin-b-12">{t('choose_a_topic_to_discuss_on_your_channel')}</span>

            {channelBannerData?.map((item, i) => (
              <div
                className="team-data team-records"
                onClick={() => dispatch(setScreen('createChannel'))}
                key={i}
              >
                <div className="team-des">
                  <div className="user-info">
                    <SvgIcon iconId={item.svg} className="svg-hw-30" />
                  </div>
                  <div className="user-data">
                    <div>
                      <h5>{item?.heading}</h5>
                      <span className="divider-text">{item?.example}</span>
                    </div>
                    <Button
                      className="team-link-text btn-outline-primary  gap-2 flex-between"
                      onClick={() => dispatch(setScreen('createChannel'))}
                    >
                      <SvgIcon className="base-svg-hw" iconId="left-arrow" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <div onClick={() => dispatch(setScreen('webScreen'))} className="link-text">
              {t('i_will_do_this_later')}
            </div>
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

export default ChannelBanner
