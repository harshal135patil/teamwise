import { Container, Row, Col } from 'reactstrap'
import { ImagePath } from '../../../constants'
import { SvgIcon } from '../../../shared/icons'
import { OnboardingWrapperProps } from '../../../types'

const OnboardingWrapper = ({ children, showBackButton = false, onBackClick = () => { }, wrapperClass = '' }: OnboardingWrapperProps) => {
  return (
    <Container fluid className={`login-wrapper auth-background welcome-card  ${wrapperClass}`}>
      <Row className="g-0 min-vh-100">
        <Col className="common-flex card-flex">
          <div className="login-card text-center">
            <div className="onboarding-wrapper-box">
              {showBackButton && (
                <div className="back-btn-badge" onClick={onBackClick} role="button">
                  <SvgIcon iconId="left-arrow-from" className="common-svg-hw back-btn-icon" />
                </div>
              )}
              <div className="logo">
                <img src={`${ImagePath}/logo/logo.png`} alt="ChatLogo" />
              </div>
              {children}
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default OnboardingWrapper
