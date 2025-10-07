import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import box from '../../../../../../assets/media/gif/box.gif';
import './FrequentlyOrderedProducts.scss';

const chartData = [
  { name: 'Product 1', quantity: 3200 },
  { name: 'Product 2', quantity: 3800 },
  { name: 'Product 3', quantity: 2100 },
  { name: 'Product 4', quantity: 1800 },
  { name: 'Product 5', quantity: 4000 },
  { name: 'Product 6', quantity: 2900 },
  { name: 'Product 7', quantity: 3500 },
  { name: 'Product 8', quantity: 2400 },
];

const FrequentlyOrderedProducts: React.FC = () => {
  const dataPointHeight = 50;
  const calculatedChartHeight = dataPointHeight * chartData.length;

  return (
    <Card className="frequently-ordered-card">
      <CardContent>
        <Box className="frequently-ordered-header">
          <Box className="frequently-ordered-title">
            <Box className="frequently-ordered-icon-wrapper">
              <img
                src={box}
                alt="Frequently ordered products icon"
                className="frequently-ordered-gif-icon"
              />
            </Box>
            <Typography variant="h6">Frequently Ordered Products</Typography>
          </Box>
        </Box>

        <Box className="frequently-ordered-content-wrapper">
          <Box className="scrollable-chart-container">
            <Box
              className="chart-dynamic-height-wrapper"
              style={{ height: `${calculatedChartHeight}px` }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: -5, bottom: 5 }}
                >
                  <XAxis type="number" domain={[0, 6000]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={70}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar
                    dataKey="quantity"
                    fill="#3b82f6"
                    radius={[10, 10, 10, 10]}
                    barSize={15}
                    background={{ fill: '#f3f4f6', radius: 10 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Box className="fixed-x-axis-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 70, bottom: 30 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 6000]}
                  ticks={[0, 1000, 2000, 3000, 4000, 5000, 6000]}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Quantity Ordered',
                    position: 'insideBottom',
                    offset: -5,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default FrequentlyOrderedProducts;