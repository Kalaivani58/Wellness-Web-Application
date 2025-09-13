import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import './PeakHoursChart.scss';


const timeLabels = [
    '05-07 AM', '07-09 AM', '09-11 AM', '11-01 PM', '01-03 PM',
    '03-05 PM', '05-07 PM', '07-09 PM', '09-11 PM', '11-01 AM', '01-03 AM'
];
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];


const heatmapData = [
    [1, 2, 2, 3, 3, 2, 1],
    [0, 1, 1, 2, 2, 1, 0],
    [1, 1, 1, 2, 3, 2, 1],
    [2, 1, 2, 1, 4, 2, 1],
    [3, 2, 3, 4, 3, 3, 1],
    [1, 1, 1, 2, 2, 2, 0],
    [1, 2, 2, 2, 4, 3, 2],
    [0, 1, 1, 1, 2, 1, 0],
    [1, 1, 2, 1, 3, 2, 1],
    [0, 0, 1, 0, 2, 1, 0],
    [1, 0, 0, 1, 1, 0, 0],
];


const legendColors = [
    { intensity: 4, color: '#6d28d9' },
    { intensity: 3, color: '#8b5cf6' },
    { intensity: 2, color: '#a78bfa' },
    { intensity: 1, color: '#ddd6fe' },
];



const HeaderIcon = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" >
        <circle cx="12" cy="12" r="10" stroke="#FBBF24" strokeWidth="1.5" />
        <path d="M12 6V12L16 14" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" />
        <text x="12" y="14" textAnchor="middle" fontSize="6" fill="#FBBF24" fontWeight="bold">24</text>
    </svg>
);


const PeakHoursChart = () => {
    const getColorClass = (intensity: number) => `intensity-${intensity}`;

    return (
        <Card className="peak-hours-card">
            <CardHeader
                avatar={<Box className="peak-hours-avatar-container"> <HeaderIcon /> </Box>}
                title={<Typography variant="h6" component="div" className="peak-hours-title"> Peak Booking Hours </Typography>}
                // action={<IconButton aria-label="settings"> <MoreVertIcon /> </IconButton>}  may be used in the future
            />
            <Box className="chart-body-container">

                <Box className="scroll-container">
                    <Box className="chart-grid">
                        {timeLabels.map((time, rowIndex) => (
                            <React.Fragment key={time}>
                                <Box className="time-label-cell">{time}</Box>
                                {heatmapData[rowIndex].map((intensity, colIndex) => (
                                    <Box key={`${time}-${dayLabels[colIndex]}`} className="heatmap-cell-wrapper">
                                        <Box className={`heatmap-cell ${getColorClass(intensity)}`} />
                                    </Box>
                                ))}
                            </React.Fragment>
                        ))}
                    </Box>
                </Box>
                <Box className="fixed-footer-grid">
                    <Box />
                    {dayLabels.map(day => (
                        <Box key={day} className="day-label-cell">{day}</Box>
                    ))}
                </Box>
            </Box>

            <Box className="legend-container">
                <Typography variant="caption" className="legend-label">More</Typography>
                {legendColors.map(item => (
                    <Box key={item.intensity} className="legend-item" sx={{ backgroundColor: item.color }} />
                ))}
                <Typography variant="caption" className="legend-label">Less</Typography>
            </Box>
        </Card>
    );
};

export default PeakHoursChart;