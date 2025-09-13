import React, { useState } from 'react';
import { Card, CardHeader, Box, Typography, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './AttendanceChart.scss';

const planBasedData = [
    { name: 'Yoga', attended: 30, noShow: 25 },
    { name: 'HIIT Express', attended: 41, noShow: 14 },
    { name: 'Zumba', attended: 22, noShow: 32 },
    { name: 'Pilates Basics', attended: 34, noShow: 20 },
    { name: 'CrossFit', attended: 28, noShow: 27 },
    { name: 'Spin Class', attended: 45, noShow: 10 },
    { name: 'Body Pump', attended: 38, noShow: 15 },
    
];

const individualData = [
    { name: 'Yoga', attended: 15, noShow: 5 },
    { name: 'HIIT Express', attended: 25, noShow: 8 },
    { name: 'Zumba', attended: 30, noShow: 12 },
    { name: 'Pilates Basics', attended: 20, noShow: 4 },
    { name: 'CrossFit', attended: 35, noShow: 18 },
    { name: 'Spin Class', attended: 28, noShow: 6 },
    { name: 'Body Pump', attended: 22, noShow: 9 },
];

const AttendanceIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.364 17.364C15.8692 18.8588 13.7684 19.75 11.5 19.75C9.23159 19.75 7.13081 18.8588 5.63604 17.364C4.14127 15.8692 3.25 13.7684 3.25 11.5C3.25 9.23159 4.14127 7.13081 5.63604 5.63604C7.13081 4.14127 9.23159 3.25 11.5 3.25C13.7684 3.25 15.8692 4.14127 17.364 5.63604C18.8588 7.13081 19.75 9.23159 19.75 11.5" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M14.75 11.5C14.75 13.2949 13.2949 14.75 11.5 14.75C9.70507 14.75 8.25 13.2949 8.25 11.5C8.25 9.70507 9.70507 8.25 11.5 8.25C13.2949 8.25 14.75 9.70507 14.75 11.5Z" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M16.5 20.75C16.5 19.3444 18.1556 18.25 20 18.25C21.8444 18.25 23.5 19.3444 23.5 20.75" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 15.25C21.2426 15.25 22.25 16.2574 22.25 17.5C22.25 18.7426 21.2426 19.75 20 19.75C18.7574 19.75 17.75 18.7426 17.75 17.5C17.75 16.2574 18.7574 15.25 20 15.25Z" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const CustomYAxisTick = (props: any) => {
    const { x, y, payload } = props;
    return (
        <g transform={`translate(${x},${y})`}>
            <text x={0} y={0} dy={0} textAnchor="end" fill="#6b7280" fontSize="12px" dominantBaseline="middle">
                {payload.value}
            </text>
        </g>
    );
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box className="custom-tooltip">
                <p className="label">{label}</p>
                <p className="intro-attended">
                    {`Attended: ${payload[0].value}`}
                </p>
                <p className="intro-noshow">
                    {`No-show: ${payload[1].value}`}
                </p>
            </Box>
        );
    }
    return null;
};

const AttendanceChart = () => {
    const [filter, setFilter] = useState('plan');
    const chartData = filter === 'plan' ? planBasedData : individualData;

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        setFilter(event.target.value);
    };

    const yAxisWidth = 50;
    const yAxisDomain = [0, 70];
    const yAxisTicks = [0, 10, 20, 30, 40, 50, 60,70];
    const chartMargin = { top: 10, right: 20, left: -50, bottom: 30 };
    const yAxisStyle = { '--y-axis-width': `${yAxisWidth}px` } as React.CSSProperties;

    return (
        <Card className="attendance-card">
            <CardHeader
                avatar={<Box className="card-header-avatar-container"> <AttendanceIcon /> </Box>}
                title={<Typography variant="h6" component="div" className="card-header-title"> Attendance vs No-show </Typography>}
                action={
                    <>
                        <Select value={filter} onChange={handleFilterChange} className="filter-select">
                            <MenuItem value="plan">Plan Based</MenuItem>
                            <MenuItem value="individual">Individual</MenuItem>
                        </Select>
                    </>
                }
            />
            <Box className="chart-layout-container">
                <Box className="y-axis-container" style={yAxisStyle}>
                     <BarChart width={yAxisWidth} height={230} data={[{}]} margin={{ ...chartMargin, left: -30 }}>
                        <YAxis type="number" domain={yAxisDomain} ticks={yAxisTicks} axisLine={false} tickLine={false} tick={<CustomYAxisTick />} />
                    </BarChart>
                </Box>
                <Box className="scrollable-chart-container">
                    <BarChart width={1000} height={260} data={chartData} margin={chartMargin} barCategoryGap="40%">
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#d1d5db" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} interval={0} />
                        <YAxis type="number" domain={yAxisDomain} ticks={yAxisTicks} hide />
                        <Tooltip content={<CustomTooltip />} cursor={false} />
                        <Bar dataKey="attended" stackId="a" fill="#2dd4bf" barSize={12} />
                        <Bar dataKey="noShow" stackId="a" fill="#f87171" barSize={12} />
                    </BarChart>
                </Box>
            </Box>
            <Box className="legend-wrapper">
                <Box className="legend-item">
                    <Box className="legend-dot legend-dot-attended" />
                    <Typography variant="body2">Attended</Typography>
                </Box>
                <Box className="legend-item">
                    <Box className="legend-dot legend-dot-noshow" />
                    <Typography variant="body2">No-show</Typography>
                </Box>
            </Box>
        </Card>
    );
};

export default AttendanceChart;