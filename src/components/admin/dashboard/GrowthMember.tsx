import { Card, CardHeader, CardBody, Col, Row } from "reactstrap";
import Chart from 'react-apexcharts';
import { useMemo } from 'react';
import { DashboardResponse } from "../../../types/common";
import { allMonths, getGrowthMemberChartOptions } from "../../../data";

interface GrowthMemberProps {
    data?: DashboardResponse;
}

const GrowthMember = ({ data }: GrowthMemberProps) => {
    const chartData = useMemo(() => {
        const growthData = data?.data?.charts?.growthMemberChart || [];
        const months = allMonths;
        const monthlyData: { [key: string]: number } = {};

        growthData.forEach(item => {
            const date = new Date(item.date);
            const monthIndex = date.getMonth();
            const monthName = months[monthIndex];
            monthlyData[monthName] = parseInt(item.total_members);
        });

        const categories: string[] = [];
        const values: number[] = [];

        let lastKnownValue = 0;
        months.forEach(month => {
            categories.push(month);
            if (monthlyData[month] !== undefined) {
                lastKnownValue = monthlyData[month];
                values.push(lastKnownValue);
            } else {
                values.push(lastKnownValue);
            }
        });

        return { categories, values };
    }, [data]);

    const chartOptions = useMemo(
        () => getGrowthMemberChartOptions(chartData.categories, chartData.values),
        [chartData.categories, chartData.values]
    );

    return (
        <Col>
            <Card>
                <CardHeader className="card-no-border">
                    <div className="header-top">
                        <h5>Growth Member</h5>
                    </div>
                </CardHeader>
                <CardBody>
                    <div className="chart-container">
                        <Row>
                            <Col xs="12">
                                <div>
                                    <Chart options={chartOptions} series={chartOptions.series} type="area" height={332} />
                                </div>
                            </Col>
                        </Row>
                    </div>
                </CardBody>
            </Card>
        </Col>
    );
};

export default GrowthMember;