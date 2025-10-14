import { Col, Container, Row } from 'reactstrap'
import { Image } from '../../../shared/image'
import { AuthWrapperProps } from '../../../types'
import { useAppSelector } from '../../../store/hooks'
import { SvgIcon } from '../../../shared/icons'

const AuthWrapper = ({ children, bg = '' }: AuthWrapperProps) => {
  const { logo_light_url, logo_dark_url } = useAppSelector((state) => state.setting)
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)

  return (
    <Container fluid className="login-wrapper">
      <Row className="g-0 min-vh-100">
        <Col lg="5" className="left-panel">
          <div className={`bg-img bg-1 ${bg}`}></div>
          <div className="bg-img bg-2"></div>
        </Col>
        <Col lg="5" className="common-flex card-flex">
          <div className="login-card text-center">
            <div className="logo">
              {logo_light_url ? (
                <Image
                  src={mixBackgroundLayout == 'light' ? logo_light_url : logo_dark_url}
                  alt="ChatLogo"
                  height={35}
                />
              ) : (
                <SvgIcon
                  className={`full-logo ${mixBackgroundLayout === 'dark' ? 'dark' : 'light'}`}
                  iconId={`${mixBackgroundLayout === 'dark' ? 'dark-full-logo' : 'light-full-logo'}`}
                />
              )}
            </div>
            {children}
          </div>
        </Col>
      </Row>
    </Container>
  )
}
export default AuthWrapper
