import React from 'react';
import { Box, Card, CardContent, Typography, IconButton } from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import './MostIssuedItemsCard.scss';
import item from '../../../../../../../assets/media/gif/item.gif';

const mostIssuedItemsData = [
  { name: 'Gym Shaker Bottle', value: 85 },
  { name: '₹200 Voucher', value: 60 },
  { name: 'Gym T-Shirt', value: 40 },
  { name: '₹100 Class Voucher', value: 80 },
  { name: 'Protein Bar', value: 95 },
  { name: 'Yoga Mat', value: 55 },
  { name: 'Water Bottle', value: 70 },
];

const MostIssuedItemsCard: React.FC = () => {
  const xAxisDomain = [0, 100];
  const xAxisTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const yAxisWidth = 135;
  const chartMargin = { top: -15, right: 20, left: 10, bottom: 5 };

  return (
    <Card className="most-issued-card">
      <CardContent>
        <Box className="card-header">
          <Box className="title-container">
            <Box className="icon-item-action">
              <img src={item} alt="item icon" className="gif-item-action" />
            </Box>
            <Typography variant="h6" className="card-title">
              Most Issued Items
            </Typography>
          </Box>
          {/* <IconButton aria-label="settings" className="options-icon">
            <MoreVert />
          </IconButton> */}
        </Box>

        <Box className="chart-container">
          <Box className="chart-scroll-container">
            <Box
              className="chart-wrapper"
              style={
                { '--chart-height': `${mostIssuedItemsData.length * 45}px` } as React.CSSProperties
              }
            >
              <ResponsiveContainer width="100%" height="130%">
                <BarChart data={mostIssuedItemsData} layout="vertical" margin={chartMargin}>
                  <CartesianGrid horizontal={false} stroke="#e0e0e0" strokeWidth={1} />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={yAxisWidth}
                    tick={{ fill: '#333', fontSize: 14 }}
                  />
                  <Tooltip cursor={{ fill: 'rgba(238, 238, 238, 0.5)' }} />
                  <Bar dataKey="value" fill="#71c6e4" barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Box className="fixed-x-axis-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mostIssuedItemsData}
                layout="vertical"
                margin={{ ...chartMargin, left: chartMargin.left + yAxisWidth }}
              >
                <YAxis type="category" dataKey="name" hide={true} />
                <ReferenceLine x={0} stroke="#aaaaaa" strokeWidth={1.5} />
                <XAxis
                  type="number"
                  domain={xAxisDomain}
                  ticks={xAxisTicks}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#666', fontSize: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default MostIssuedItemsCard;