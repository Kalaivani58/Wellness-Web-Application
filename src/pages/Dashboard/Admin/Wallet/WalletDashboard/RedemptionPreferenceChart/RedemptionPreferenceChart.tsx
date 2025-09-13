import React from 'react';
import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './RedemptionPreferenceChart.scss';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import DumbbellsGif from '../../../../../../assets/media/gif/dumbbells.gif';

const data = [
  { name: 'Discount', value: 4500, color: '#22c55e' },
  { name: 'Voucher', value: 2500, color: '#f97316' },
  { name: 'Marketplace', value: 1300, color: '#ef4444' },
];

const totalPoints = data.reduce((sum, entry) => sum + entry.value, 0);

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0].payload;
    const percentage = ((value / totalPoints) * 100).toFixed(0);

    if (name === 'background') return null;

    return (
      <Box className="custom-tooltip">
        <Typography className="tooltip-label">{`${name} : ${value.toLocaleString()}`}</Typography>
        <Typography className={`tooltip-percentage tooltip-percentage--${name.toLowerCase()}`}>{`${percentage}%`}</Typography>
      </Box>
    );
  }
  return null;
};

const RedemptionPreferenceChart = () => {
  return (
    <Card className="redemption-preference-card">
      <CardContent>
        <Box className="card-header">
          <Box className="card-title">
            <Box className="card-icon-wrapper">
              <img src={DumbbellsGif} alt="Dumbbells Icon" className="redemption-gif-icon" />
            </Box>
            <Typography variant="h6">Redemption Preference</Typography>
          </Box>
          {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
        </Box>
        
        <Box className="chart-area-container">
          <Box className="donut-chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                
                <Pie
                  data={[{name: 'Discount', value: data[0].value}, {name: 'background', value: totalPoints - data[0].value}]}
                  dataKey="value" cx="50%" cy="50%"
                  innerRadius={65} outerRadius={75}
                  startAngle={90} endAngle={450}
                  stroke="none"
                >
                  <Cell fill={data[0].color} />
                  <Cell fill="#f3f4f6" />
                </Pie>
                
                <Pie
                  data={[{name: 'Voucher', value: data[1].value}, {name: 'background', value: totalPoints - data[1].value}]}
                  dataKey="value" cx="50%" cy="50%"
                  innerRadius={50} outerRadius={60}
                  startAngle={90} endAngle={450}
                  stroke="none"
                >
                  <Cell fill={data[1].color} />
                  <Cell fill="#f3f4f6" />
                </Pie>

                 <Pie
                  data={[{name: 'Marketplace', value: data[2].value}, {name: 'background', value: totalPoints - data[2].value}]}
                  dataKey="value" cx="50%" cy="50%"
                  innerRadius={35} outerRadius={45}
                  startAngle={90} endAngle={450}
                  stroke="none"
                >
                  <Cell fill={data[2].color} />
                  <Cell fill="#f3f4f6" />
                </Pie>

              </PieChart>
            </ResponsiveContainer>
            <Box className="chart-center-text">
                <Typography className="total-points-value">{totalPoints.toLocaleString()}</Typography>
                <Typography className="total-points-label">Points</Typography>
            </Box>
          </Box>

          <Box className="legend-container">
            {data.map((entry) => (
                <Box className="legend-item" key={entry.name}>
                    <span className={`legend-dot legend-dot--${entry.name.toLowerCase()}`}></span>
                    <Typography>{entry.name}</Typography>
                </Box>
            ))}
          </Box>
        </Box>

      </CardContent>
    </Card>
  );
};

export default RedemptionPreferenceChart;
