import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import './MonthlyActivityChart.scss';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import recurring from '../../../../../../assets/media/gif/recurring.gif'

interface MonthlyActivityChartProps {
  branchId: Number
}
const chartData = [
  { name: 'Jan', "Points Awarded": 3250, "Points Redeemed": 2250 },
  { name: 'Feb', "Points Awarded": 3250, "Points Redeemed": 2650 },
  { name: 'Mar', "Points Awarded": 2900, "Points Redeemed": 2650 },
  { name: 'Apr', "Points Awarded": 2250, "Points Redeemed": 1700 },
  { name: 'May', "Points Awarded": 3150, "Points Redeemed": 2150 },
  { name: 'Jun', "Points Awarded": 4300, "Points Redeemed": 2150 },
  { name: 'Jul', "Points Awarded": 4300, "Points Redeemed": 3600 },
  { name: 'Aug', "Points Awarded": 2800, "Points Redeemed": 3600 },
  { name: 'Sep', "Points Awarded": 3500, "Points Redeemed": 2900 },
  { name: 'Oct', "Points Awarded": 4100, "Points Redeemed": 3200 },
  { name: 'Nov', "Points Awarded": 3800, "Points Redeemed": 3400 },
  { name: 'Dec', "Points Awarded": 4500, "Points Redeemed": 3900 },
];

const MonthlyActivityChart: React.FC<MonthlyActivityChartProps> = () => {
  const dataPointWidth = 70;
  const calculatedChartWidth = dataPointWidth * chartData.length;

  return (
    <Card className="monthly-activity-card">
      <CardContent>
        <Box className="monthly-card-header">
          <Box className="monthly-card-title">
            <Box className="Monthly_Points_Activity_box">
              <img src={recurring} alt="Monthly_Points_Activity" className="Monthly_Points_Activity_icon" />
            </Box>
            <Typography variant="h6" component="div">
              Monthly Points Activity
            </Typography>
          </Box>
          {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
        </Box>

        <Box className="monthly-y-axis-label">
          <Typography variant="caption">Points</Typography>
        </Box>

        <Box className="monthly-chart-container">

          <Box className="monthly-fixed-y-axis">
            <Box className="monthly-y-tick">5000</Box>
            <Box className="monthly-y-tick">4000</Box>
            <Box className="monthly-y-tick">3000</Box>
            <Box className="monthly-y-tick">2000</Box>
            <Box className="monthly-y-tick">1000</Box>
            <Box className="monthly-y-tick">0</Box>
          </Box>

          <Box className="monthly-chart-scroll-container">
            <Box style={{ width: `${calculatedChartWidth}px`, height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 15, right: 20, left: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} dy={10} />

                  <YAxis
                    hide={true}
                    domain={[0, 5000]}
                    ticks={[0, 1000, 2000, 3000, 4000, 5000]}
                  />
                  <Tooltip />

                  <Line
                    type="stepAfter"
                    dataKey="Points Awarded"
                    stroke="#60a5fa"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="Points Redeemed"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>


        <Box className="monthly-fixed-legend">
          <Box className="monthly-legend-item">
            <Box className="monthly-legend-dot awarded"></Box>
            <Typography variant="caption">Points Awarded</Typography>
          </Box>
          <Box className="monthly-legend-item">
            <Box className="monthly-legend-dot redeemed"></Box>
            <Typography variant="caption">Points Redeemed</Typography>
          </Box>
        </Box>

      </CardContent>
    </Card>
  );
};

export default MonthlyActivityChart;