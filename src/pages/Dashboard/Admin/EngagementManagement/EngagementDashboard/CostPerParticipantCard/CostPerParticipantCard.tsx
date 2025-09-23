import React from 'react';
import { Card, CardHeader, IconButton, Box } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps } from 'recharts';
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import './CostPerParticipantCard.scss';
import cost from '../../../../../../assets/media/gif/cost.gif';

const rawData = [
  { month: 'Jan', totalCost: 75000, attendees: 500 },
  { month: 'Feb', totalCost: 114000, attendees: 300 },
  { month: 'Mar', totalCost: 84000, attendees: 300 },
  { month: 'Apr', totalCost: 124000, attendees: 200 },
  { month: 'May', totalCost: 84000, attendees: 400 },
  { month: 'Jun', totalCost: 66000, attendees: 300 },
  { month: 'Jul', totalCost: 81000, attendees: 100 },
  { month: 'Aug', totalCost: 76000, attendees: 200 },
  { month: 'Sep', totalCost: 38000, attendees: 100 },
  { month: 'Oct', totalCost: 38000, attendees: 100 },
  { month: 'Nov', totalCost: 38000, attendees: 100 },
  { month: 'Dec', totalCost: 38000, attendees: 100 }
];

const data = rawData.map(item => ({
  ...item,
  cost: item.totalCost / item.attendees,
}));


const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    return (
      <Box className="custom-tooltip-cpp">
        <p className="tooltip-label">{`${label}: ₹${payload[0].value?.toLocaleString()}`}</p>
      </Box>
    );
  }
  return null;
};

const CostPerParticipantCard: React.FC = () => {
  const percentageChange = -5;
  const isNegative = percentageChange < 0;
  const yAxisDomain = [0, 1000];
  const yAxisTicks = [0, 200, 400, 600, 800, 1000];

  return (
    <Card className="cost-participant-card">
      <CardHeader
        avatar={
          <Box className="icon-cost-action">
              <img src={cost} alt="cost icon" className="gif-cost-action" />
            </Box>
        }
        title="Cost per Participant"
        subheader={
          <span className={isNegative ? 'percentage-down' : 'percentage-up'}>
            {percentageChange}% compared to previous month
          </span>
        }
      />
      <Box className="chart-layout-container-cpp">

        <Box className="y-axis-container-cpp">
          <ResponsiveContainer width="100%" height={270}>
            <LineChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 35 }}>
              <YAxis
                domain={yAxisDomain}
                ticks={yAxisTicks}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                tick={{ fontSize: 12, fill: '#555' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>

        <Box className="chart-scroll-container-cpp">
          <Box className="chart-box-cpp">
            <ResponsiveContainer width="100%" height={270}>
              <LineChart
                data={data}
                margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: '#555' }}
                  dy={10}
                  interval={0}
                />
                <YAxis domain={yAxisDomain} ticks={yAxisTicks} hide={true} />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: '#4f46e5', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  dot={{ r: 5, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 7, stroke: '#4f46e5', fill: '#fff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default CostPerParticipantCard;