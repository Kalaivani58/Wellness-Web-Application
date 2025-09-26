import React from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './BookingPatternChart.scss';
import pattern from '../../../../../../assets/media/gif/pattern.gif';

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

const BookingPatternIcon:React.FC= () => (
  <Box className="icon-pattern-action-pattern">
    <img src={pattern} alt="pattern icon" className="gif-pattern-action-pattern" />
  </Box>
);

const DashedBar:React.FC = (props: any) => {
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

const CustomYAxisTick:React.FC = (props: any) => {
  const { x, y, payload } = props;
  return (
    <g transform={`translate(${x},${y})`}>
      <text className="y-axis-tick-pattern">{payload.value}</text>
    </g>
  );
};

const CustomTooltip:React.FC = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <Box className="booking-custom-tooltip-pattern">
        <p className="label-pattern">{label}</p>
        <p className="intro-pattern">{`Bookings: ${payload[0].value}`}</p>
      </Box>
    );
  }
  return null;
};

const BookingPatternChart:React.FC = () => {
  const barColor = '#3B82F6';
  const chartHeight = 290;
  const scrollableChartWidth = 1000;
  const yAxisWidth = 40;

  const chartMargin = { top: 20, right: 20, left: 10, bottom: 10 };

  return (
    <Card className="booking-chart-card-pattern">
      <CardHeader
        avatar={
          <Box className="card-header-avatar-containe-patternr">
            <BookingPatternIcon />
          </Box>
        }
        title={
          <Typography variant="h6" className="card-header-title-pattern">
            Booking pattern
          </Typography>
        }
      // action={
      //   <IconButton aria-label="settings">
      //     <MoreVertIcon />
      //   </IconButton>
      //   may be used in the future}
      />
      <Box className="chart-container-pattern">
        <Box className="y-axis-container-pattern">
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
              ticks={[0, 10, 20, 30, 40, 50, 60, 70]}
              width={yAxisWidth}
              tick={<CustomYAxisTick />}
            />
          </BarChart>
        </Box>

        <Box className="chart-scroll-container-pattern">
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
              className="x-axis-pattern"
            />
            <YAxis hide domain={[0, 70]} ticks={[0, 10, 20, 30, 40, 50, 60, 70]} />
            <Tooltip cursor={false} content={<CustomTooltip />} />
            <Bar dataKey="bookings" fill={barColor} shape={<DashedBar />} barSize={20} />
          </BarChart>
        </Box>
      </Box>
    </Card>
  );
};

export default BookingPatternChart;