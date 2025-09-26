import React from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './BookingTrendChart.scss';
import hashtags from '../../../../../../assets/media/gif/hashtags.gif';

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
  <Box className="icon-hashtags-action">
              <img src={hashtags} alt="hashtags icon" className="gif-hashtags-action" />
            </Box>
);

const CustomizedDot:React.FC = (props: any) => {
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

const CustomYAxisTick:React.FC = (props: any) => {
  const { x, y, payload } = props;
  return (
    <g transform={`translate(${x},${y})`}>
      <text className="y-axis-tick-hashtags">{payload.value}</text>
    </g>
  );
};

const BookingTrendChart:React.FC = () => {
  const yAxisWidth = 3.125 * 16; 
  const chartHeight = 17 * 16; 
  const scrollableChartWidth = 50 * 16; 
  const yAxisChartMargin = { top: 0.625 * 16, right: 0.3125 * 16, left: 0, bottom: 1.875 * 16 };
  const mainChartMargin = { top: 0.625 * 16, right: 4.375 * 16, left: 0.625 * 16, bottom: 0};

  return (
    <Card className="booking-trend-card-hashtags">
      <CardHeader
        avatar={
          <Box className="card-header-avatar-container-hashtags">
            <BookingTrendIcon />
          </Box>
        }
        title={
          <Typography variant="h6"  className="card-header-title-hashtags">
            Booking Trend Over Months
          </Typography>
        }
        // action={
        //   <IconButton aria-label="settings">
        //     <MoreVertIcon />
        //   </IconButton>
        //   may be used in the future}
      />
      <Box className="chart-container-hashtags">
        <Box className="y-axis-container-hashtags">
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
        <Box className="chart-scroll-container-hashtags">
          <AreaChart width={scrollableChartWidth} height={chartHeight} data={data} margin={mainChartMargin}>
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B9BF5" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8B9BF5" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} interval={0} className="x-axis-hashtags" />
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
