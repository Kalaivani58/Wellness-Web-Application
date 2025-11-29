import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  Box, 
  Typography, 
  Select, 
  MenuItem 
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';
import './ClassCancellationCard.scss';
import cancel from '../../../../../../assets/media/gif/cancel.gif';

interface DataItem {
  name: string;
  value: number;
  displayValue: number;
  color: string;
}

const data: DataItem[] = [
  { name: 'Trainer Unavailable ', value: 42, displayValue: 150, color: '#FF5722' },
  { name: 'Others', value: 18, displayValue: 150, color: '#FFB74D' },
  { name: 'Minimum Booking', value: 20, displayValue: 150, color: '#448AFF' },
  { name: 'Maintenance Issue', value: 20, displayValue: 150, color: '#00C853' },
];

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = (props: any) => {
  const { 
    cx, cy, midAngle, outerRadius, payload 
  } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 5) * cos;
  const sy = cy + (outerRadius + 5) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 15;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <path 
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} 
        stroke="#BDBDBD" 
        fill="none" 
        strokeWidth={1}
        strokeDasharray="2 2"
      />
      <circle 
        cx={ex + (cos >= 0 ? 1 : -1) * 8} 
        cy={ey} 
        r={3} 
        fill={payload.color} 
        stroke="none" 
      />
      <text 
        x={ex + (cos >= 0 ? 1 : -1) * 16} 
        y={ey - 4} 
        textAnchor={textAnchor} 
        fill={payload.color} 
        fontSize={10}
        fontWeight="bold"
        fontFamily="Roboto, sans-serif"
      >
        {payload.displayValue}
      </text>
      <text 
        x={ex + (cos >= 0 ? 1 : -1) * 16} 
        y={ey + 10} 
        dy={0} 
        textAnchor={textAnchor} 
        fill="#757575"
        fontSize={9}
        fontFamily="Roboto, sans-serif"
        fontWeight="500"
      >
        <tspan x={ex + (cos >= 0 ? 1 : -1) * 16} dy="0">{payload.name.split(' ')[0]}</tspan>
        <tspan x={ex + (cos >= 0 ? 1 : -1) * 16} dy="1.1em">{payload.name.split(' ').slice(1).join(' ')}</tspan>
      </text>
    </g>
  );
};

const ClassCancellationCard: React.FC = () => {
  const [filter, setFilter] = useState('All');

  const filteredData = filter === 'All' 
    ? data 
    : data.filter(item => item.name.trim() === filter);

  const HeaderAction = () => (
    <Box className="class-cancellation-header-action">
      <Select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        variant="outlined"
        size="small"
        className="cancellation-filter-select"
        MenuProps={{ className: "cancellation-menu-popover" }}
      >
        <MenuItem value="All">All</MenuItem>
        <MenuItem value="Trainer Unavailable">Trainer Unavailable </MenuItem>
        <MenuItem value="Maintenance Issue">Maintenance Issue</MenuItem>
        <MenuItem value="Minimum Booking">Minimum Booking</MenuItem>
        <MenuItem value="Others">Others</MenuItem>
      </Select>
      
    </Box>
  );

  const CancellationIcon = () => (
    <Box className="class-cancellation-icon-box">
      <img src={cancel} alt="cancel icon" className="gif-cancel-action" />
    </Box>
  );

  return (
    <Card className="class-cancellation-card">
      <Box className="class-cancellation-content-wrapper">
        <CardHeader
          avatar={<CancellationIcon />}
          title={
            <Typography variant="h6" className="class-cancellation-header-title">
              Class Cancellation - Reason
            </Typography>
          }
          action={<HeaderAction />}
        />
        <CardContent>
          <Box className="class-cancellation-chart-layout">
            <Box className="class-cancellation-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
              
                  <Pie
                    data={[{ value: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={83}
                    outerRadius={84}
                    fill="#e0e0e0"
                    stroke="none"
                    isAnimationActive={false} 
                    dataKey={'value'}
                  />
             
                  <Pie
                    data={filteredData}
                    cx="50%"
                    cy="50%"
                    startAngle={90}
                    endAngle={-270}
                    innerRadius={35}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                    label={renderCustomizedLabel}
                    labelLine={false}
                  >
                    {filteredData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                    ))}
                    <Label
                      content={({ viewBox }) => {
                        const { cx, cy } = viewBox as any;
                        return (
                          <g>
                            <text x={cx} y={cy - 5} textAnchor="middle" fill="#78909c" fontSize="10px" fontWeight="500">
                              Cancellation
                            </text>
                            <text x={cx} y={cy + 14} textAnchor="middle" fill="#263238" fontSize="16px" fontWeight="700">
                              300
                            </text>
                          </g>
                        );
                      }}
                      position="center"
                    />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
};

export default ClassCancellationCard;