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
import './RedemptionPreferenceChart.scss';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import ewallet from '../../../../../../assets/media/gif/ewallet.gif'; 

interface RedemptionPreferenceChartProps{
  branchId : Number
}


const chartData = [
  { name: '1 Free Class Booking', points: 3300, max: 5000 },
  { name: '1-Month Free Gym Membership', points: 2000, max: 5000 },
  { name: '₹200 Voucher', points: 4200, max: 5000 },
  { name: '10% Discount', points: 2800, max: 5000 },
  { name: '₹100 Voucher', points: 3900, max: 5000 },
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload; 

    return (
      <Box className="red-custom-tooltip">
        <Typography className="red-tooltip-label">{data.name}</Typography>
        <Typography 
          className="red-tooltip-label" 
          sx={{ fontWeight: 400, fontSize: '0.8rem', color: '#374151' }}
        >
          Points: {data.points.toLocaleString()}
        </Typography>
      </Box>
    );
  }
  return null;
};


const RedemptionPreferenceChart:React.FC<RedemptionPreferenceChartProps> = () => {
  const dataPointWidth = 150;
  const calculatedChartWidth = dataPointWidth * chartData.length;

  return (
    <Card className="red-preference-card">
      <CardContent>
        <Box className="red-card-header">
          <Box className="red-card-title">
            <Box className="red-card-icon-wrapper">
              <img src={ewallet} alt="Ewallet Icon" className="rotate-gif-icon" />
            </Box>
            <Typography variant="h6">Redemption Preference</Typography>
          </Box>
          {/* <IconButton size="small"><MoreVertIcon /></IconButton> */}
        </Box>      
        <Box className="red-chart-container">   
          <Box className="red-fixed-y-axis">
            <Box style={{ width: '60px', height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 0, left: 0, bottom: 75 }}
                >
                  <YAxis
                    label={{ value: 'Points', angle: -90, position: 'insideLeft', offset: 10 }}
                    tickLine={false} 
                    axisLine={false} 
                    domain={[0, 5000]} 
                    ticks={[0, 1000, 2000, 3000, 4000, 5000]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          <Box className="red-chart-scroll-container">
            <Box style={{ width: `${calculatedChartWidth}px`, height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: 0, bottom: 45 }}
                  barSize={40}
                >
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                  <XAxis 
                    dataKey="name" 
                    tickLine={false} 
                    axisLine={false} 
                    dy={15} 
                    interval={0} 
                  />
                  <YAxis
                    hide
                    domain={[0, 5000]} 
                    ticks={[0, 1000, 2000, 3000, 4000, 5000]}
                  />
                  
                  <Tooltip 
                    content={<CustomTooltip />} 
                    cursor={{ fill: 'transparent' }} 
                  />
                  
                  <Bar 
                    dataKey="points" 
                    fill="#3b82f6" 
                    radius={[12, 12, 12, 14]} 
                    background={{ fill: '#e5e7eb', radius: 12 }} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default RedemptionPreferenceChart;