import { Container, Row } from 'reactstrap'
import ChangePassword from './change-password'
import Profile from './profile'
import UserTeams from './users-team'

const UserProfileContainer = () => {
  return (
    <Container fluid className="user-profile">
      <Row>
        <Profile />
        <ChangePassword />
        <UserTeams />
      </Row>
    </Container>
  )
}

export default UserProfileContainer
