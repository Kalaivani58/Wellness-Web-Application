import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './BookingTrendChart.scss';

const data = [
  { name: 'Jan', bookings: 29 },
  { name: 'Feb', bookings: 33 },
  { name: 'Mar', bookings: 37 },
  { name: 'Apr', bookings: 28 },
  { name: 'May', bookings: 23 },
  { name: 'Jun', bookings: 34 },
  { name: 'Jul', bookings: 44 },
  { name: 'Aug', bookings: 38 },
  { name: 'Sep', bookings: 32 },
  { name: 'Oct', bookings: 32 },
  { name: 'Nov', bookings: 32 },
  { name: 'Dec', bookings: 32 },
];

const BookingTrendIcon = () => (
  <svg viewBox="0 0 24 24" className="booking-trend-icon">
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" />
    <path d="M12 6V12L16 14" />
  </svg>
);

const CustomizedDot = (props: any) => {
  const { cx, cy, stroke, value } = props;
  if (value > 0) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={6} stroke={stroke} strokeWidth={2} fill="#fff" />
        <circle cx={cx} cy={cy} r={3} fill={stroke} />
      </g>
    );
  }
  return null;
};

const CustomYAxisTick = (props: any) => {
  const { x, y, payload } = props;
  return (
    <g transform={`translate(${x},${y})`}>
      <text className="y-axis-tick">{payload.value}</text>
    </g>
  );
};

const BookingTrendChart = () => {
  const yAxisWidth = 3.125 * 16; 
  const chartHeight = 17 * 16; 
  const scrollableChartWidth = 50 * 16; 
  const yAxisChartMargin = { top: 0.625 * 16, right: 0.3125 * 16, left: 0, bottom: 1.875 * 16 };
  const mainChartMargin = { top: 0.625 * 16, right: 4.375 * 16, left: 0.625 * 16, bottom: 0};

  return (
    <Card className="booking-trend-card">
      <CardHeader
        avatar={
          <Box className="card-header-avatar-container">
            <BookingTrendIcon />
          </Box>
        }
        title={
          <Typography variant="h6" component="div" className="card-header-title">
            Booking Trend Over Months
          </Typography>
        }
        // action={
        //   <IconButton aria-label="settings">
        //     <MoreVertIcon />
        //   </IconButton>
        //   may be used in the future}
      />
      <Box className="chart-container">
        <Box className="y-axis-container">
          <AreaChart width={yAxisWidth} height={chartHeight} data={[{}]} margin={yAxisChartMargin}>
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, 70]}
              ticks={[0, 10, 20, 30, 40, 50, 60,70]}
              width={yAxisWidth}
              tick={<CustomYAxisTick />}
            />
          </AreaChart>
        </Box>
        <Box className="chart-scroll-container">
          <AreaChart width={scrollableChartWidth} height={chartHeight} data={data} margin={mainChartMargin}>
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B9BF5" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8B9BF5" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} interval={0} className="x-axis" />
            <YAxis hide domain={[0, 70]} ticks={[0, 10, 20, 30, 40, 50, 60,70]} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="bookings"
              stroke="#8B9BF5"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBookings)"
              dot={<CustomizedDot />}
            />
          </AreaChart>
        </Box>
      </Box>
    </Card>
  );
};

export default BookingTrendChart;
