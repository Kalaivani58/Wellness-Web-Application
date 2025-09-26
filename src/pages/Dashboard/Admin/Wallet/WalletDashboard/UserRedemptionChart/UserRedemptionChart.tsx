import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import './UserRedemptionChart.scss';
import RotateGif from '../../../../../../assets/media/gif/rotate.gif';

interface UserRedemptionChartProps {
  branchId : Number
}

const chartData = [
  { name: 'Nithesh', points: 2100 },
  { name: 'Kamal', points: 1900 },
  { name: 'Sanjay', points: 1800 },
  { name: 'Ram', points: 1750 },
  { name: 'Arun', points: 1600 },
  { name: 'Vijay', points: 1500 },
  { name: 'Ajith', points: 1200 },
  { name: 'kamal', points: 2200 },
  { name: 'surya', points: 4200 },
  { name: 'vijay', points: 3200 },
].reverse();

const CapsuleBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  const capsuleWidth = height;
  const gap = 4;
  const totalSegmentWidth = capsuleWidth + gap;
  const numSegments = Math.floor((width + gap) / totalSegmentWidth);

  return (
    <g>
      {Array.from({ length: numSegments }).map((_, i) => (
        <rect
          key={`segment-${i}`}
          x={x + i * totalSegmentWidth}
          y={y}
          width={capsuleWidth}
          height={height}
          rx={height / 3}
          ry={height / 3}
          fill={fill}
        />
      ))}
    </g>
  );
};

const UserRedemptionChart:React.FC<UserRedemptionChartProps> = () => {
  const dataPointHeight = 60;
  const calculatedChartHeight = dataPointHeight * chartData.length;
  const xAxisDomain = [0, 5000];
  const xAxisTicks = [0, 1000, 2000, 3000, 4000, 5000];

  return (
    <Card className="user-redemption-card">
      <CardContent>
        <Box className="redemption-card-header">
          <Box className="redemption-card-title">
            <Box className="redemption-card-icon-wrapper">
              <img src={RotateGif} alt="Rotate Icon" className="rotate-gif-icon" />
            </Box>
            <Typography variant="h6">Top Users by Redemption</Typography>
          </Box>
        </Box>

        <Box className="redemption-chart-layout-container">
          <Box className="redemption-chart-scroll-container">
            <Box
              className="chart-dynamic-height-container"
              style={
                {
                  '--calculated-chart-height': `${calculatedChartHeight}px`,
                } as React.CSSProperties
              }
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: -20, bottom: 5 }}
                  barCategoryGap="35%"
                >
                  <CartesianGrid strokeDasharray="4 4" horizontal={false} />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="points" fill="#60a5fa" shape={<CapsuleBar />} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          <Box className="redemption-fixed-x-axis-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 60, bottom: 0 }}
              >
                <YAxis type="category" dataKey="name" hide={true} />
                <ReferenceLine x={0} stroke="#888888" strokeWidth={1.5} />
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

export default UserRedemptionChart;