import { Container, Row } from 'reactstrap'
import ChangePassword from './change-password'
import Profile from './profile'
import UserTeams from './users-team'
import UpdateTeam from './update-team'

const UserProfileContainer = () => {
  return (
    <Container fluid className="user-profile">
      <Row>
        <Profile />
        <UpdateTeam />
        <ChangePassword />
        <UserTeams />
      </Row>
    </Container>
  )
}

export default UserProfileContainer
