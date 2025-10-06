import { Container, Row, Col } from "reactstrap";
import { useEffect, useState } from "react";
import MessageTypeDistribution from "./MessageTypeDistribution";
import LocationWiseUsers from "./LocationWiseUsers";
import { queries } from "../../../api";
import StatWidget from "./StatWidget";
import { populateStats } from "../../../data";
import Analytics from "./Analytics";
import ActiveUsers from "./ActiveUsers";
import GrowthMemberOption from "./GrowthMember";
import RecentJoinedMember from "./RecentJoinedMember";
import PendingRequest from "./PendingRequest";
import InvitedMembers from "./InvitedMembers";

const Dashboard = () => {
  const { data, refetch } = queries.useGetDashboard();
  const [dynamicWidgets, setDynamicWidgets] = useState<ReturnType<typeof populateStats>>([]);

  useEffect(() => {
    refetch();
    setDynamicWidgets(populateStats(data?.data));
  }, [data, refetch]);

  return (
    <div className="dashboardadmin">
      <Container fluid>
        <Row>
          {dynamicWidgets.map((columnWidgets, colIndex) => (
            <Col key={colIndex} xs={12} md={6} lg={3}>
              <Row>
                {columnWidgets.map((widget, widgetIndex) => (
                  <Col key={widgetIndex} xs={12}>
                    <StatWidget {...widget} />
                  </Col>
                ))}
              </Row>
            </Col>
          ))}
          <Col xs={12} md={6} lg={3}>
            <Analytics />
          </Col>
          <Col xs={6}>
            <ActiveUsers data={data} />
          </Col>
          <Col xs={6}>
            <RecentJoinedMember />
          </Col>
          <Col xs={4}>
            <MessageTypeDistribution data={data} />
          </Col>
          <Col xs={4}>
            <InvitedMembers />
          </Col>
          <Col xs={4}>
            <LocationWiseUsers />
          </Col>
          <Col xs={6}>
            <PendingRequest />
          </Col>
          <Col xs={6}>
            <GrowthMemberOption data={data} />
          </Col>  
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;
