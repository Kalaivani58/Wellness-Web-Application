import React, { useState } from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './BookingTrendChart.scss';
import hashtags from '../../../../../../assets/media/gif/hashtags.gif';


const dataDay = [
  { name: '12am', bookings: 10 },
  { name: '4am', bookings: 5 },
  { name: '8am', bookings: 25 },
  { name: '12pm', bookings: 45 }, 
  { name: '4pm', bookings: 30 },
  { name: '8pm', bookings: 55 }, 
  { name: '11pm', bookings: 20 },
];

const dataWeek = [
  { name: 'Mon', bookings: 30 },
  { name: 'Tue', bookings: 45 },
  { name: 'Wed', bookings: 35 },
  { name: 'Thu', bookings: 50 },
  { name: 'Fri', bookings: 55 },
  { name: 'Sat', bookings: 40 },
  { name: 'Sun', bookings: 25 },
];

const dataMonth = [
  { name: 'Jan', bookings: 29 },
  { name: 'Feb', bookings: 33 },
  { name: 'Mar', bookings: 37 },
  { name: 'Apr', bookings: 29 },
  { name: 'May', bookings: 23 },
  { name: 'Jun', bookings: 34 },
  { name: 'Jul', bookings: 44 },
  { name: 'Aug', bookings: 38 },
  { name: 'Sep', bookings: 33 },
  { name: 'Oct', bookings: 45 },
  { name: 'Nov', bookings: 30 },
  { name: 'Dec', bookings: 40 },
];

const BookingTrendIcon = () => (
  <Box className="icon-hashtags-action">
    <img src={hashtags} alt="hashtags icon" className="gif-hashtags-action" />
  </Box>
);

const CHART_ORANGE = "#FFAB00";
const CHART_ORANGE_FILL = "#FFAB00"; 

const CustomizedDot: React.FC = (props: any) => {
  const { cx, cy } = props;
  return (
    <circle cx={cx} cy={cy} r={4} stroke={CHART_ORANGE} strokeWidth={2} fill="#fff" />
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip-hashtags">
        <p className="label">{`${payload[0].value} bookings`}</p>
        <div className="tooltip-tail"></div>
      </div>
    );
  }
  return null;
};

const CustomYAxisTick: React.FC = (props: any) => {
  const { x, y, payload } = props;

  return (
    <g transform={`translate(${x},${y})`}>
      <text className="y-axis-tick-hashtags">{payload.value}</text>
    </g>
  );
};

const BookingTrendChart: React.FC = () => {
  const [viewType, setViewType] = useState<'D' | 'W' | 'M'>('M');

  const currentData = viewType === 'D' ? dataDay : viewType === 'W' ? dataWeek : dataMonth;

  const yAxisWidth = 40;
  const chartHeight = 280; 
  const scrollableChartWidth = 800; 
  

  const mainChartMargin = { top: 10, right: 30, left: 22, bottom: 5 };

  return (
    <Card className="booking-trend-card-hashtags">
      <CardHeader
        className="card-header-hashtags"
        avatar={
          <Box className="card-header-avatar-container-hashtags">
            <BookingTrendIcon />
          </Box>
        }
        title={
          <Typography variant="h6" className="card-header-title-hashtags">
            Booking Trend
          </Typography>
        }
        action={
          <Box className="header-actions-container">
            <Box className="view-toggle-container">
              <div 
                className={`toggle-item ${viewType === 'D' ? 'active' : ''}`} 
                onClick={() => setViewType('D')}
              >
                D
              </div>
              <div 
                className={`toggle-item ${viewType === 'W' ? 'active' : ''}`} 
                onClick={() => setViewType('W')}
              >
                W
              </div>
              <div 
                className={`toggle-item ${viewType === 'M' ? 'active' : ''}`} 
                onClick={() => setViewType('M')}
              >
                M
              </div>
            </Box>
          </Box>
        }
      />
      
      <Box className="chart-container-hashtags">

        <Box className="y-axis-container-hashtags">
      
          <AreaChart width={yAxisWidth} height={chartHeight} data={[{}]} margin={{ top: 10, bottom: 35 }}>
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, 60]}
              ticks={[0, 10, 20, 30, 40, 50, 60]}
              width={yAxisWidth}
              tick={<CustomYAxisTick />}
            />
          </AreaChart>
        </Box>

        <Box className="chart-scroll-container-hashtags">
          <AreaChart 
            width={scrollableChartWidth} 
            height={chartHeight} 
            data={currentData} 
            margin={mainChartMargin}
          >
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_ORANGE_FILL} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_ORANGE_FILL} stopOpacity={0} />
              </linearGradient>
            </defs>
         
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#BDBDBD" />
            
            <XAxis 
              dataKey="name" 
              axisLine={true}
              tickLine={false} 
              dy={10} 
              interval={0} 
              tick={{ fill: '#374151', fontSize: '0.75rem', fontWeight: 500 }}
              stroke="#E5E7EB"
            />
            
            <YAxis hide domain={[0, 60]} ticks={[0, 10, 20, 30, 40, 50, 60]} />
            
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: CHART_ORANGE, strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            
            <Area
              type="monotone"
              dataKey="bookings"
              stroke={CHART_ORANGE}
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorBookings)"
              dot={<CustomizedDot />}
              activeDot={{ r: 5, strokeWidth: 0 }} 
            />
          </AreaChart>
        </Box>
      </Box>
    </Card>
  );
};

export default BookingTrendChart;