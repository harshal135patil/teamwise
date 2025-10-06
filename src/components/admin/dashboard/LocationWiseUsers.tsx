import { Card, CardHeader, CardBody, Col } from "reactstrap";
import { progressBar, progressList } from "../../../data";
import Chart from 'react-apexcharts';

const LocationWiseUsers = () => {

    return (
        <Col>
            <Card>
                <CardHeader className="card-no-border">
                    <div className="header-top">
                        <h5>Location wise Users</h5>
                    </div>
                </CardHeader>
                <CardBody>
                    <div className="chart-container progress-chart">
                        {progressList.map((item, idx) => {
                            const options = progressBar({
                                seriesValue: item.seriesValue,
                                title: item.title,
                                subtitle: item.subtitle,
                                color: item.color,
                            });
                            return <Chart key={`${item.title}-${idx}`} options={options} series={options.series} type="bar" height={70} />;
                        })}
                    </div>
                </CardBody>
            </Card>
        </Col>
    );
};

export default LocationWiseUsers;
