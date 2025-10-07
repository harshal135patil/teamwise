import { Card, CardHeader, CardBody, Col, Row } from "reactstrap";
import Chart from 'react-apexcharts';
import { useMemo } from 'react';
import { DashboardResponse } from "../../../types/common";
import { allMonths, getActiveUsersChartOptions } from "../../../data";

interface ActiveUsersProps {
    data?: DashboardResponse;
}

const ActiveUsers = ({ data }: ActiveUsersProps) => {
    const chartData = useMemo(() => {
        const activeUsersData = data?.data?.charts?.activeUsersGraph || [];
        const monthlyData: { [key: string]: number } = {};
        const months = allMonths;

        activeUsersData.forEach(item => {
            const date = new Date(item.date);
            const monthIndex = date.getMonth();
            const monthName = months[monthIndex];

            if (!monthlyData[monthName]) {
                monthlyData[monthName] = 0;
            }
            monthlyData[monthName] += item.active_users;
        });

        const categories = months;
        const values = months.map(month => monthlyData[month] || 0);

        return { categories, values };
    }, [data]);

    const chartOptions = useMemo(
        () => getActiveUsersChartOptions(chartData.categories, chartData.values),
        [chartData.categories, chartData.values]
    );

    return (
        <Col>
            <Card>
                <CardHeader className="card-no-border">
                    <div className="header-top">
                        <h5>Active Users</h5>
                    </div>
                </CardHeader>
                <CardBody>
                    <Row className="m-0 overall-card">
                        <Col xl="12">
                            <div className="chart-right" style={{ width: '100%' }}>
                                <Row>
                                    <Col xl="12">
                                        <CardBody className="p-0">
                                            <div className="activity-wrap">
                                                <div>
                                                    <Chart options={chartOptions} series={chartOptions.series} type="bar" height={376} />
                                                </div>
                                            </div>
                                        </CardBody>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </CardBody>
            </Card>
        </Col>
    );
};

export default ActiveUsers;
