import React, { useState } from 'react';
import { Card, CardContent, CardHeader, Box,  Select, MenuItem, SelectChangeEvent } from '@mui/material';

// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from 'recharts';
import './ItemUsageCard.scss';
import cornerselection from '../../../../../../../assets/media/gif/cornerselection.gif';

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
      {words.map((word, i) => (
        <text key={i} x={0} y={i * 15} dy={16} textAnchor="middle" fill="#666" fontSize={12}>
          {word}
        </text>
      ))}
    </g>
  );
};

const ItemUsageCard: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState('item1');

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setSelectedItem(event.target.value);
  };

  const yAxisDomain = [0, 100];
  const yAxisTicks = [0, 20, 40, 60, 80, 100,100];

  return (
    <Card className="item-usage-card">
      <CardHeader
        avatar={
         <Box className="icon-cornerselection-action">
              <img src={cornerselection} alt="cornerselection icon" className="gif-cornerselection-action" />
            </Box>
        }
        title="Item Usage"
        className="card-header-title"
        action={
          <Box className="card-header-action">
            <Select
              value={selectedItem}
              onChange={handleSelectChange}
              className="card-header-select"
              variant="outlined"
            >
              <MenuItem value="item1">Item 1</MenuItem>
              <MenuItem value="item2">Item 2</MenuItem>
              <MenuItem value="item3">Item 3</MenuItem>
            </Select>
            {/* <IconButton aria-label="settings">
              <MoreVertIcon />
            </IconButton> */}
          </Box>
        }
      />
      <CardContent className="item-usage-card-content">

        <Box className="chart-layout-container">
     
          <Box className="y-axis-container">
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 20 }}>
                <YAxis
                  domain={yAxisDomain}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                  ticks={yAxisTicks}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>

          <Box className="chart-scroll-container">
            <Box className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 8, left: 8, bottom: 20 }}
                  barCategoryGap="20%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                  <XAxis
                    dataKey="service"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={<CustomAxisTick />}
                  />
            
                  <YAxis
                    domain={yAxisDomain}
                    ticks={yAxisTicks}
                    hide={true}
                  />
                  <Bar dataKey="count" className="bar" radius={[4, 4, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ItemUsageCard;