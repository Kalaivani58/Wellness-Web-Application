import React, { useState } from 'react';
import { Card, CardContent, CardHeader, Box, IconButton, Select, MenuItem, Typography, SelectChangeEvent } from '@mui/material';
import ListAltIcon from '@mui/icons-material/ListAlt';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList } from 'recharts';
import './ItemUsageCard.scss';

const chartData = [
  { service: 'Pre-Sale', count: 56 },
  { service: 'Membership Renewal', count: 64 },
  { service: 'PT Session', count: 70 },
  { service: 'PT Renewal', count: 78 },
  { service: 'Classes', count: 70 },
  { service: 'Campaign', count: 37 },
];

interface CustomTickProps {
  x?: number;
  y?: number;
  payload?: {
    value: string;
  };
}

const CustomAxisTick: React.FC<CustomTickProps> = ({ x, y, payload }) => {
  if (!payload || x === undefined || y === undefined) return null;
  const words = payload.value.split(' ');

  return (
    <g transform={`translate(${x},${y + 7})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#666" fontSize={12}>
        {words.map((word, i) => (
          <tspan x={0} dy={i === 0 ? 0 : "1.2em"} key={i}>
            {word}
          </tspan>
        ))}
      </text>
    </g>
  );
};

const ItemUsageCard: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<string>('default');

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setSelectedItem(event.target.value);
  };

  return (
    <Card className="item-usage-card">
      <CardHeader
        avatar={
          <Box className="card-header-avatar">
            <ListAltIcon />
          </Box>
        }
        title={
          <Typography variant="h6" className="card-header-title">
            Item Usage by Service
          </Typography>
        }
        action={
          <Box className="card-header-action">
            <Select
              value={selectedItem}
              onChange={handleSelectChange}
              displayEmpty
              className="select-item"
              size="small"
            >
              <MenuItem value="default" disabled>Select Item</MenuItem>
              <MenuItem value="item1">Item 1</MenuItem>
              <MenuItem value="item2">Item 2</MenuItem>
              <MenuItem value="item3">Item 3</MenuItem>
            </Select>
            <IconButton aria-label="settings">
              <MoreVertIcon />
            </IconButton>
          </Box>
        }
      />
      <CardContent className="item-usage-card-content">
        <ResponsiveContainer className="responsive-chart" width="105%" height={300}>
          <BarChart
            className="bar-chart"
            data={chartData}
            margin={{ top: 5, right: 8, left: -35, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="service"
              tickLine={false}
              axisLine={false}
              interval={0}
              tick={<CustomAxisTick />}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#666' }}
              ticks={[0, 20, 40, 60, 80, 100]} 
            />
            <Bar dataKey="count" className="bar" radius={[4, 4, 4, 4]}>
              <LabelList dataKey="count" position="top" className="bar-label" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ItemUsageCard;
