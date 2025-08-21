import { Container } from 'reactstrap'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { SvgIcon } from '../shared/icons'

const Error404 = () => {
  const navigate = useNavigate()

  const handleBackToHome = () => {
    navigate(ROUTES.ADMIN.PROFILE)
  }

  return (
    <Container fluid className="login-wrapper auth-background text-center d-flex align-items-center justify-content-center min-vh-100">
      <div className='error-wrapper'>

        <div className='svg-wrraper'>
          <SvgIcon iconId="error-page" />
        </div>
        <div className='offset-md-2'>
          <button className="btn btn-primary mt-3" onClick={handleBackToHome}>
            Back to Home
          </button>
        </div>

      </div>

    </Container>
  )
}

export default Error404
