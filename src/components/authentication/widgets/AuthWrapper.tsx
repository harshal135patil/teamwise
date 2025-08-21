import { Col, Container, Row } from 'reactstrap'
import { Image } from '../../../shared/image'
import { AuthWrapperProps } from '../../../types'

const AuthWrapper = ({ children }: AuthWrapperProps) => {
  return (
    <Container fluid className="login-wrapper">
      <Row className="g-0 min-vh-100">
        <Col xl="5" className="left-panel"></Col>
        <Col xl="7" className="common-flex">
          <div className="login-card text-center p-4">
            <div className="logo">
              <Image src={`/logo/logo.png`} alt="ChatLogo" />
            </div>
            {children}
          </div>
        </Col>
      </Row>
    </Container>
  )
}
export default AuthWrapper
