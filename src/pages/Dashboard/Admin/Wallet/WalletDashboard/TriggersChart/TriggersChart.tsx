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
import './TriggersChart.scss';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import trophy from '../../../../../../assets/media/gif/trophy.gif';

interface TriggersChartProps{
  branchId : Number
}

const chartData = [
  { name: 'First Class', points: 3800 },
  { name: 'PT Renewal', points: 2600 },
  { name: 'Feedback Submitted', points: 2000 },
  { name: 'Event Participation', points: 1400 },
  { name: 'Referral', points: 1000 },
  { name: 'Milestone', points: 3200 },
  { name: 'Anniversary', points: 1800 },
];

const TriggersChart:React.FC<TriggersChartProps> = () => {
  const dataPointWidth = 150;
  const calculatedChartWidth = dataPointWidth * chartData.length;

  return (
    <Card className="triggers-chart-card">
      <CardContent>
        <Box className="triggers-card-header">
          <Box className="triggers-card-title">
            <Box className="triggers-card-trophy-wrapper">
              <img src={trophy} alt="trophy Icon" className="cup-trophy-icon" />
            </Box>
            <Typography variant="h6" >
              Top 5 Triggers Generating Rewards
            </Typography>
          </Box>
      {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
        </Box>
        
        <Box className="triggers-chart-container">
    
          <Box className="triggers-fixed-y-axis">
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

    
          <Box className="triggers-chart-scroll-container">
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
                  
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="points" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TriggersChart;