import React from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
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
    percentage: number;
}

const InnerCircleContent: React.FC<CustomLabelProps> = ({
    cx,
    cy,
    anchorRadius,
    percentage,
}) => {
    const innerCircleRadius = anchorRadius - 8;

    return (
        <g>
            <defs>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            <circle
                cx={cx}
                cy={cy}
                r={innerCircleRadius}
                fill="white"
                className="inner-content-circle-prc"
                filter="url(#glow)"
            />
            <Text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-percentage-text-prc"
            >
                {`${percentage}%`}
            </Text>
        </g>
    );
};

const ParticipationRateCard: React.FC = () => {
    const { attended, invited } = initialData;
    const percentage = Math.round((attended / invited) * 100);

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
            <Box className="card-content-wrapper">
                <Box className="stats-container">
                    <Box className="stat-box">
                        <Box className="stat-header">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                            <Typography className="stat-label">Invited</Typography>
                        </Box>
                        <Typography className="stat-value">{invited}</Typography>
                    </Box>
                    <Box className="stat-box">
                        <Box className="stat-header">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                            <Typography className="stat-label">Attended</Typography>
                        </Box>
                        <Typography className="stat-value">{attended}</Typography>
                    </Box>
                </Box>

                <Box className="chart-container-prc">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                startAngle={START_ANGLE}
                                endAngle={END_ANGLE}
                                innerRadius={55}
                                outerRadius={70}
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
                                outerRadius={55}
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
                                            percentage={percentage}
                                        />
                                    );
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </Box>
            </Box>
        </Card>
    );
};

export default ParticipationRateCard;