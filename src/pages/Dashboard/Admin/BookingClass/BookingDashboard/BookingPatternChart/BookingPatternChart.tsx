import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './BookingPatternChart.scss';

const chartData = [
  { name: 'Yoga', bookings: 48 },
  { name: 'HIIT Express', bookings: 58 },
  { name: 'Zumba', bookings: 35 },
  { name: 'Pilates Basics', bookings: 58 },
  { name: 'CrossFit', bookings: 35 },
  { name: 'Spin Class', bookings: 52 },
  { name: 'Body Pump', bookings: 45 },
  { name: 'Aqua Aerobics', bookings: 28 },
  { name: 'Barre', bookings: 38 },
  { name: 'Kickboxing', bookings: 49 },
];

const BookingPatternIcon = () => (
  <svg viewBox="0 0 24 24" className="booking-pattern-icon">
    <path d="M10 3H4C3.44772 3 3 3.44772 3 4V10C3 10.5523 3.44772 11 4 11H10C10.5523 11 11 10.5523 11 10V4C11 3.44772 10.5523 3 10 3Z" />
    <path d="M20 13H14C13.4477 13 13 13.4477 13 14V20C13 20.5523 13.4477 21 14 21H20C20.5523 21 21 20.5523 21 20V14C21 13.4477 20.5523 13 20 13Z" />
    <path d="M7 11V16C7 16.5304 7.21071 17.0391 7.58579 17.4142C7.96086 17.7893 8.46957 18 9 18H13" />
    <path d="M17 3V8C17 8.53043 16.7893 9.03914 16.4142 9.41421C16.0391 9.78929 15.5304 10 15 10H11" />
  </svg>
);

const DashedBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  if (height <= 0) return null;
  const dashHeight = 4;
  const dashGap = 2;
  const totalBlockHeight = dashHeight + dashGap;
  const dashes = [];
  for (let i = 0; ; i++) {
    const currentDashY = y + height - dashHeight - i * totalBlockHeight;
    if (currentDashY < y) break;
    dashes.push(
      <rect key={i} x={x} y={currentDashY} width={width} height={dashHeight} fill={fill} rx="2" />
    );
  }
  return <g>{dashes}</g>;
};

const CustomYAxisTick = (props: any) => {
  const { x, y, payload } = props;
  return (
    <g transform={`translate(${x},${y})`}>
      <text className="y-axis-tick">{payload.value}</text>
    </g>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box className="booking-custom-tooltip">
                <p className="label">{label}</p>
                <p className="intro">{`Bookings: ${payload[0].value}`}</p>
            </Box>
        );
    }
    return null;
};

const BookingPatternChart = () => {
  const barColor = '#3B82F6';
  const chartHeight = 290;
  const scrollableChartWidth = 1000;
  const yAxisWidth = 40;

  const chartMargin = { top: 20, right: 20, left: 10, bottom: 10 };

  return (
    <Card className="booking-chart-card">
      <CardHeader
        avatar={
          <Box className="card-header-avatar-container">
            <BookingPatternIcon />
          </Box>
        }
        title={
          <Typography variant="h6" className="card-header-title">
            Booking pattern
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
          <BarChart
            width={yAxisWidth}
            height={chartHeight}
            data={[{}]}
            margin={{ ...chartMargin, top: 20, left: 0, bottom: 40 }}
          >
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, 70]}
              ticks={[0, 10, 20, 30, 40, 50, 60,70]}
              width={yAxisWidth}
              tick={<CustomYAxisTick />}
            />
          </BarChart>
        </Box>

        <Box className="chart-scroll-container">
          <BarChart
            width={scrollableChartWidth}
            height={chartHeight}
            data={chartData}
            margin={chartMargin} 
            barCategoryGap="40%"
          >
            <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              dy={10}
              interval={0}
              className="x-axis"
            />
            <YAxis hide domain={[0, 70]} ticks={[0, 10, 20, 30, 40, 50, 60,70]} />
            <Tooltip cursor={false} content={<CustomTooltip />} />
            <Bar dataKey="bookings" fill={barColor} shape={<DashedBar />} barSize={20} />
          </BarChart>
        </Box>
      </Box>
    </Card>
  );
};

export default BookingPatternChart;