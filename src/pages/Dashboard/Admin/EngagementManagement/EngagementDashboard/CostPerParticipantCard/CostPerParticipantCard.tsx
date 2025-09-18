import React from 'react';
import { Card, CardHeader, IconButton, Box } from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps } from 'recharts';
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import './CostPerParticipantCard.scss';
import cost from '../../../../../../assets/media/gif/cost.gif';

const data = [
  { month: 'Jan', cost: 150 },
  { month: 'Feb', cost: 380 },
  { month: 'Mar', cost: 280 },
  { month: 'Apr', cost: 620 },
  { month: 'May', cost: 210 },
  { month: 'Jun', cost: 220 },
  { month: 'Jul', cost: 810 },
  { month: 'Aug', cost: 380 },
  { month: 'Sep', cost: 380 },
  { month: 'Oct', cost: 380 },
  { month: 'Nov', cost: 380 },
  { month: 'Dec', cost: 380 }
];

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
        // action={<IconButton><MoreVert /></IconButton>}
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