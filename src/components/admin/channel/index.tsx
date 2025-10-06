import { Col, Container, Row } from 'reactstrap'
import { CardWrapper } from '../../../shared/card'
import ChannelTable from './ChannelTable'

const ManageChannel = () => {
  return (
    <Container fluid>
      <Row>
        <Col xl="12" className="custom-manage-teams">
          <CardWrapper
            heading={{
              title: 'manage_channels',
            }}
            createChannelBtn={true}
            className="manage-card-header"
          >
            <ChannelTable />
          </CardWrapper>
        </Col>
      </Row>
    </Container>
  )
}

export default ManageChannel
