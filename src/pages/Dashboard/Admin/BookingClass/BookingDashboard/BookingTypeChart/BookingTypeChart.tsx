import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './BookingTypeChart.scss';
import plan from '../../../../../../assets/media/gif/plan.gif';

const data = [
    { name: 'Individual bookings', value: 200 },
    { name: 'Plan-based bookings', value: 120 },
];


const COLORS = ['#22d3ee', '#fdbf6f'];
const totalBookings = data.reduce((sum, entry) => sum + entry.value, 0);


const BookingTypeIcon = () => (
    <Box className="icon-plan-action">
        <img src={plan} alt="plan icon" className="gif-plan-action" />
    </Box>
);



const BookingTypeChart = () => {
    return (
        <Card className="booking-type-card">
            <CardHeader
                avatar={<Box className="card-header-avatar-container-booking-type"> <BookingTypeIcon /> </Box>}
                title={<Typography variant="h6"  className="card-header-title-booking-type"> Plan-based vs Individual Bookings </Typography>}
            // action={<IconButton aria-label="settings"> <MoreVertIcon /> </IconButton>} may be used in the future
            />
            <Box className="booking-type-chart-container">

                <Box className="pie-chart-wrapper-booking-type">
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

                    <Box className="pie-chart-center-text-booking-type">
                        <Typography variant="body2" color="textSecondary">
                            Total Booking
                        </Typography>
                        <Typography variant="h5">
                            {totalBookings}
                        </Typography>
                    </Box>
                </Box>

                <Box className="legend-container-booking-type">
                    {data.map((entry, index) => (
                        <Box key={entry.name} className="legend-item-booking-type">
                            <Box className="legend-color-dot-booking-type" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <Typography variant="body2">{entry.name}</Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Card>
    );
};

export default BookingTypeChart;