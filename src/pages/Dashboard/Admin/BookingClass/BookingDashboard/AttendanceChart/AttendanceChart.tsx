import React, { useState } from 'react';
import { Card, CardHeader, Box, Typography, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './AttendanceChart.scss';
import att from '../../../../../../assets/media/gif/att.gif';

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
    <Box className="icon-att-action">
        <img src={att} alt="att icon" className="gif-att-action" />
    </Box>
);

const CustomYAxisTick:React.FC = (props: any) => {
    const { x, y, payload } = props;
    return (
        <g transform={`translate(${x},${y})`}>
            <text x={0} y={0} dy={0} textAnchor="end" fill="#6b7280" fontSize="12px" dominantBaseline="middle">
                {payload.value}
            </text>
        </g>
    );
};

const CustomTooltip:React.FC = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box className="custom-tooltip-att">
                <p className="label-att">{label}</p>
                <p className="intro-attended-att">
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

const AttendanceChart:React.FC = () => {
    const [filter, setFilter] = useState('plan');
    const chartData = filter === 'plan' ? planBasedData : individualData;

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        setFilter(event.target.value);
    };

    const yAxisWidth = 50;
    const yAxisDomain = [0, 70];
    const yAxisTicks = [0, 10, 20, 30, 40, 50, 60, 70];
    const chartMargin = { top: 10, right: 20, left: -50, bottom: 30 };
    const yAxisStyle = { '--y-axis-width': `${yAxisWidth}px` } as React.CSSProperties;

    return (
        <Card className="attendance-card">
            <CardHeader
                avatar={<Box className="card-header-avatar-container-att"> <AttendanceIcon /> </Box>}
                title={<Typography variant="h6" className="card-header-title-att"> Attendance vs No-show </Typography>}
                action={
                    <>
                        <Select value={filter} onChange={handleFilterChange} className="filter-select-att">
                            <MenuItem value="plan">Plan Based</MenuItem>
                            <MenuItem value="individual">Individual</MenuItem>
                        </Select>
                    </>
                }
            />
            <Box className="chart-layout-container-att">
                <Box className="y-axis-container-att" style={yAxisStyle}>
                    <BarChart width={yAxisWidth} height={230} data={[{}]} margin={{ ...chartMargin, left: -30 }}>
                        <YAxis type="number" domain={yAxisDomain} ticks={yAxisTicks} axisLine={false} tickLine={false} tick={<CustomYAxisTick />} />
                    </BarChart>
                </Box>
                <Box className="scrollable-chart-container-att">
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
            <Box className="legend-wrapper-att">
                <Box className="legend-item-att">
                    <Box className="legend-dot-att legend-dot-attended" />
                    <Typography variant="body2">Attended</Typography>
                </Box>
                <Box className="legend-item-att">
                    <Box className="legend-dot-att legend-dot-noshow" />
                    <Typography variant="body2">No-show</Typography>
                </Box>
            </Box>
        </Card>
    );
};

export default AttendanceChart;