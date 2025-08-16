import React from 'react';
import { Card, CardHeader, IconButton, Box } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './MaintenanceCostsChart.scss';

const data = [
  { name: 'Jan', cost: 1900 }, { name: 'Feb', cost: 2200 }, { name: 'Mar', cost: 2800 },
  { name: 'Apr', cost: 3200 }, { name: 'May', cost: 4200 }, { name: 'Jun', cost: 3600 },
  { name: 'Jul', cost: 4100 }, 
  // { name: 'Aug', cost: 5200 }, { name: 'Sep', cost: 4330 },
  // { name: 'Oct', cost: 4220 }, { name: 'Nov', cost: 5000 }, { name: 'Dec', cost: 4300 }
];

const RupeeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#FFD54F" />
    <path
      d="M10 7H15.5M10 11H14.5M10 15H15.5M12.5 7C12.5 9.5 10 9.5 10 12C10 14.5 12.5 14.5 12.5 17"
      stroke="#6D4C41"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const MaintenanceCostsChart: React.FC = () => {

  const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 500;

  return (
    <Card className="maintenance-card">
      <CardHeader
        avatar={<Box className="header-icon-container"><RupeeIcon /></Box>}
        action={<IconButton><MoreVert /></IconButton>}
        title="Maintenance Costs Over Months"
      />
      <Box className="chart-box">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart
            data={data}
            margin={{ top: 10, right: 30, left: -5, bottom: -14 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              type="category"
              scale="point"
              interval={isSmallScreen ? 1 : 0} 
              tick={{
                fontSize: 10,
             
                textAnchor: isSmallScreen ? 'end' : 'middle'
              }}
            />
            <YAxis
              domain={[1000, 6000]}
              ticks={[1000, 2000, 3000, 4000, 5000, 6000]}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v}`}
              tick={{ fontSize: 10 }}
            />
            <Tooltip
              formatter={(v: number) => [`₹${v.toLocaleString()}`, 'Cost']}
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '6px',
                fontSize: '12px'
              }}
              labelStyle={{ fontWeight: 'bold' }}
            />
            <Line
              type="monotone"
              dataKey="cost"
              stroke="#26a69a"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  );
};

export default MaintenanceCostsChart;
