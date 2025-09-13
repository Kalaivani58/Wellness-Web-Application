import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './BookingTypeChart.scss';

const data = [
    { name: 'Individual bookings', value: 200 },
    { name: 'Plan-based bookings', value: 120 },
];


const COLORS = ['#22d3ee', '#fdbf6f'];
const totalBookings = data.reduce((sum, entry) => sum + entry.value, 0);


const BookingTypeIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" >
        <path d="M7.5 4.5H16.5" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7.5 19.5H16.5" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.5 7.5V16.5" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19.5 7.5V16.5" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);



const BookingTypeChart = () => {
    return (
        <Card className="booking-type-card">
            <CardHeader
                avatar={<Box className="card-header-avatar-container"> <BookingTypeIcon /> </Box>}
                title={<Typography variant="h6" component="div" className="card-header-title"> Plan-based vs Individual Bookings </Typography>}
                // action={<IconButton aria-label="settings"> <MoreVertIcon /> </IconButton>} may be used in the future
            />
            <Box className="booking-type-chart-container">

                <Box className="pie-chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={75}
                                fill="#8884d8"
                                dataKey="value"

                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>

                    <Box className="pie-chart-center-text">
                        <Typography variant="body2" color="textSecondary">
                            Total Booking
                        </Typography>
                        <Typography variant="h5">
                            {totalBookings}
                        </Typography>
                    </Box>
                </Box>

                <Box className="legend-container">
                    {data.map((entry, index) => (
                        <Box key={entry.name} className="legend-item">
                            <Box className="legend-color-dot" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <Typography variant="body2">{entry.name}</Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Card>
    );
};

export default BookingTypeChart;