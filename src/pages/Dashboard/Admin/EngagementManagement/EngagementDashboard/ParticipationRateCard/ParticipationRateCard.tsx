import React from 'react';
import { Card, CardHeader, Box } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Text } from 'recharts';
import './ParticipationRateCard.scss';
import Participation from '../../../../../../assets/media/gif/Participation.gif';

const ChartIcon = () => (
    <Box className="icon-Participation-action">
        <img src={Participation} alt="Participation icon" className="gif-Participation-action" />
    </Box>
);

const initialData = {
    attended: 500,
    invited: 650,
};

const COLORS = ['#4f46e5', '#e9e9e9'];

interface CustomLabelProps {
    cx: number;
    cy: number;
    anchorRadius: number;
    totalInvited: number;
    totalAttended: number;
}

const InnerCircleContent: React.FC<CustomLabelProps> = ({
    cx,
    cy,
    anchorRadius,
    totalAttended,
    totalInvited,
}) => {
    const innerCircleRadius = anchorRadius - 8;

    return (
        <g>
            <circle
                cx={cx}
                cy={cy}
                r={innerCircleRadius}
                fill="white"
                className="inner-content-circle-prc"
            />
            <line
                x1={cx - innerCircleRadius}
                y1={cy}
                x2={cx + innerCircleRadius}
                y2={cy}
                stroke="#4f46e5"
                strokeWidth={1.5}
            />
            <Text
                x={cx}
                y={cy - 45}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-label-text-prc"
            >
                Attended
            </Text>
            <Text
                x={cx}
                y={cy - 20}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-value-text-prc"
            >
                {totalAttended}
            </Text>
            <Text
                x={cx}
                y={cy + 25}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-label-text-prc"
            >
                Invited
            </Text>
            <Text
                x={cx}
                y={cy + 50}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-value-text-prc"
            >
                {totalInvited}
            </Text>
        </g>
    );
};

const ParticipationRateCard: React.FC = () => {
    const { attended, invited } = initialData;

   
    const chartData = [
        { name: 'Attended', value: attended },
        { name: 'Not Attended', value: invited - attended },
    ];

    const START_ANGLE = 225;
    const END_ANGLE = -45;

    return (
        <Card className="participation-rate-card">
            <CardHeader
                avatar={<ChartIcon />}
                title="Total Participation Rate"
            />
            <Box className="chart-container-prc">
                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                     
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            startAngle={START_ANGLE}
                            endAngle={END_ANGLE}
                            innerRadius={85}
                            outerRadius={100}
                            dataKey="value"
                            stroke="none"
                          
                        >
                            {chartData.map((_entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>

                     
                        <Pie
                            data={[{ value: 1 }]}
                            dataKey="value" 
                            cx="50%"
                            cy="50%"
                            outerRadius={85}
                            fill="transparent"
                            labelLine={false}
                            label={({ cx, cy, outerRadius }) => {
                                if (
                                    typeof cx !== 'number' ||
                                    typeof cy !== 'number' ||
                                    typeof outerRadius !== 'number'
                                ) {
                                    return null;
                                }
                                return (
                                    <InnerCircleContent
                                        cx={cx}
                                        cy={cy}
                                        anchorRadius={outerRadius}
                                        totalInvited={invited}
                                        totalAttended={attended}
                                    />
                                );
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </Box>
        </Card>
    );
};

export default ParticipationRateCard;