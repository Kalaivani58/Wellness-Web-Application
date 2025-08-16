import React, { useState } from 'react';


import { Card, CardContent, CardHeader, Box, IconButton, Typography, ToggleButtonGroup, ToggleButton, Avatar } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LoopIcon from '@mui/icons-material/Loop'; 


import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';


import './StockUsageCard.scss';


const data = [
  { day: 1, shaker: 120, tshirt: 45, voucher: 190 },
  { day: 2, shaker: 140, tshirt: 70, voucher: 200 },
  { day: 3, shaker: 30, tshirt: 25, voucher: 95 },
  { day: 4, shaker: 180, tshirt: 110, voucher: 210 },
  { day: 5, shaker: 30, tshirt: 25, voucher: 135 },
  { day: 6, shaker: 160, tshirt: 110, voucher: 200 },
  { day: 7, shaker: 190, tshirt: 90, voucher: 220 },
];


interface CustomDotProps {
  cx?: number;
  cy?: number;
  stroke?: string;
}

const CustomizedDot: React.FC<CustomDotProps> = ({ cx, cy, stroke }) => {
  if (cx === undefined || cy === undefined) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={8} fill={stroke} fillOpacity={0.3} />
      <circle cx={cx} cy={cy} r={4} fill={stroke} />
    </g>
  );
};


const StockUsageCard: React.FC = () => {
  const [timePeriod, setTimePeriod] = useState<string>('D');

  const handleTimePeriodChange = (
    event: React.MouseEvent<HTMLElement>,
    newTimePeriod: string | null,
  ) => {
    if (newTimePeriod !== null) {
      setTimePeriod(newTimePeriod);
    }
  };

  const formatLegendText = (value: string) => {
    const legendMap: { [key: string]: string } = {
      shaker: 'Gym Shaker Bottle',
      tshirt: 'Gym T-Shirt',
      voucher: '₹200 Voucher',
    };
    return legendMap[value] || value;
  };

  return (
    <Card className="stock-usage-card">
      <CardHeader
        avatar={
          <Avatar className="card-header-avatar">
            <LoopIcon />
          </Avatar>
        }
        title={
          <Typography variant="h6" className="card-header-title">
            Stock Usage Over Time
          </Typography>
        }
        action={
          <Box className="card-header-action">
            <ToggleButtonGroup
              value={timePeriod}
              exclusive
              onChange={handleTimePeriodChange}
              aria-label="Time period"
              className="time-toggle"
            >
              <ToggleButton value="D" aria-label="Day">D</ToggleButton>
              <ToggleButton value="W" aria-label="Week">W</ToggleButton>
              <ToggleButton value="M" aria-label="Month">M</ToggleButton>
            </ToggleButtonGroup>
            <IconButton aria-label="settings">
              <MoreVertIcon />
            </IconButton>
          </Box>
        }
      />
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 10, right: 17, left: 10, bottom: -10 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              type="number" 
              domain={[1, 7]}
               ticks={[1, 2, 3, 4, 5, 6, 7]}
            />
            <YAxis 
              domain={[0, 250]} 
              axisLine={false} 
              tickLine={false} 
              ticks={[0, 50, 100, 150, 200, 250]}
            />
            <Legend 
            
              verticalAlign="bottom" 
              align="center" 
              iconType="circle"
              wrapperStyle={{ paddingTop: '30px' }}
              formatter={formatLegendText}
           
            />
            <Line 
              type="monotone" 
              dataKey="shaker" 
              stroke="#2ecc71" 
              strokeWidth={2} 
              dot={<CustomizedDot />}
              activeDot={{ r: 6 }} 
            />
            <Line 
              type="monotone" 
              dataKey="tshirt" 
              stroke="#3498db" 
              strokeWidth={2} 
              dot={<CustomizedDot />}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="voucher" 
              stroke="#f39c12" 
              strokeWidth={2} 
              dot={<CustomizedDot />}
              activeDot={{ r: 6 }}
            />

            
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default StockUsageCard;