import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography, CardContent } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine, Tooltip } from 'recharts';
import './TopClassesChart.scss';

const chartData = [
  { name: 'CrossFit', bookings: 1450 },
  { name: 'Zumba', bookings: 1600 },
  { name: 'Yoga', bookings: 1800 },
  { name: 'Pilates Basics', bookings: 2000 },
  { name: 'HIIT Express', bookings: 2500 },
  { name: 'Spin Class', bookings: 2200 },
  { name: 'Body Pump', bookings: 1950 },
  { name: 'Aqua Aerobics', bookings: 1300 },
];

const TopClassesIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" >
    <path d="M9.84375 12H20.25" stroke="#E53935" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.75 12H5.25" stroke="#E53935" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18.75 17.25L14.1562 12L18.75 6.75" stroke="#E53935" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.75 4.5V19.5" stroke="#E53935" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LollipopBar = (props: any) => {
  const { x, y, width, height } = props;
  const circleColor = '#38bdf8';
  const lineColor = '#9ca3af';
  const glowColor = '#c7e9ff';

  if (width <= 0) return null;

  const circleRadius = height * 0.6;
  const lineHeight = 2;
  const glowHeight = height * 1.2;
  const verticalCenter = y + height / 2;

  return (
    <g>
      <rect x={x} y={verticalCenter - glowHeight / 2} height={glowHeight} width={width} fill={glowColor} opacity={0.7} rx={glowHeight / 2} ry={glowHeight / 2} />
      <rect x={x} y={verticalCenter - lineHeight / 2} height={lineHeight} width={width} fill={lineColor} />
      <circle cx={x + width} cy={verticalCenter} r={circleRadius} fill={circleColor} />
    </g>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box className="top-classes-custom-tooltip">
                <p className="label">{`${label}`}</p>
                <p className="intro">{`Bookings: ${payload[0].value.toLocaleString()}`}</p>
            </Box>
        );
    }
    return null;
};


const TopClassesChart = () => {
  const xAxisDomain = [0, 5000];
  const xAxisTicks = [0, 1000, 2000, 3000, 4000, 5000];
  const yAxisWidth = 100;
  const chartLeftMargin = 10;
  const chartRightMargin = 30;

  const rowHeight = 50;
  const chartWrapperHeight = chartData.length * rowHeight;
  const chartWrapperStyle = { height: `${chartWrapperHeight}px` };

  return (
    <Card className="top-classes-card">
      <CardHeader
        avatar={<Box className="card-header-avatar-container"> <TopClassesIcon /> </Box>}
        title={<Typography variant="h6" component="div" className="card-header-title"> Top 5 Most Booked Classes </Typography>}
        // action={<IconButton aria-label="settings"> <MoreVertIcon /> </IconButton>}  may be used in the future
      />
      <CardContent className="top-chart-content-area">
        <Box className="chart-layout-container-top-classes">
          <Box className="chart-scroll-container-top-classes">
            <Box className="chart-wrapper-top-classes" style={chartWrapperStyle}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: chartRightMargin, left: chartLeftMargin, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#e0e0e0" />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={yAxisWidth}
                  />
                  <Tooltip cursor={false} content={<CustomTooltip />} />
                  <Bar dataKey="bookings" shape={<LollipopBar />} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          <Box className="fixed-x-axis-container-top-classes">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: chartRightMargin, left: yAxisWidth + chartLeftMargin, bottom: 0 }}>
                <YAxis type="category" dataKey="name" hide={true} />
                <ReferenceLine x={0} stroke="#6b7280" strokeWidth={1} />
                <XAxis
                  type="number"
                  domain={xAxisDomain}
                  ticks={xAxisTicks}
                  axisLine={false}
                  tickLine={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TopClassesChart;