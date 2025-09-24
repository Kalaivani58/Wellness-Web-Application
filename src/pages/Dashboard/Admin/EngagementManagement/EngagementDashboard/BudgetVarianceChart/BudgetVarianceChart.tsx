import React from 'react';
import { Card, CardHeader, Box } from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
} from 'recharts';
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import './BudgetVarianceChart.scss';
import budget from '../../../../../../assets/media/gif/budget.gif';

const data = [
  { name: 'Yoga', planned: 2800, actual: 3200 },
  { name: 'Cricket Match', planned: 3200, actual: 2400 },
  { name: 'Mindfulness', planned: 3800, actual: 4200 },
  { name: 'New Year Event', planned: 3900, actual: 2600 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
  { name: 'Special Event', planned: 3500, actual: 3000 },
];

const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const planned = payload[0].value as number;
    const actual = payload[1].value as number;
    const variance = planned - actual;

    return (
      <Box className="custom-tooltip-bvc">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-item planned">{`Planned: ₹${planned.toLocaleString()}`}</p>
        <p className="tooltip-item actual">{`Actual: ₹${actual.toLocaleString()}`}</p>
        <p className={`tooltip-item variance ${variance < 0 ? 'negative-variance' : 'positive-variance'}`}>
          {`Variance: ₹${variance.toLocaleString()}`}
        </p>
      </Box>
    );
  }
  return null;
};

const CustomChartLegend: React.FC = () => (
  <Box className="custom-chart-legend">
    <Box className="legend-item">
      <span className="legend-dot planned-dot"></span>
      <span className="legend-text">Planned</span>
    </Box>
    <Box className="legend-item">
      <span className="legend-dot actual-dot"></span>
      <span className="legend-text">Actual Budget</span>
    </Box>
  </Box>
);

const BudgetVarianceChart: React.FC = () => {
  const yAxisDomain = [0, 5000];
  const yAxisTicks = [0, 1000, 2000, 3000, 4000, 5000];

  return (
    <Card className="budget-variance-card">
      <CardHeader
        avatar={
          <Box className="icon-budget-action">
              <img src={budget} alt="budget icon" className="gif-budget-action" />
            </Box>
        }
        // action={<IconButton><MoreVert /></IconButton>}
        title="Budget Variance"
      />
      <Box className="chart-layout-container-bvc">
        
        <Box className="y-axis-container-bvc">
          <ResponsiveContainer width="100%" height={270}>
            <ComposedChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 70 }}>
              <YAxis
                domain={yAxisDomain}
                ticks={yAxisTicks}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                tick={{ fontSize: 12, fill: '#555' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>

        <Box className="chart-scroll-container-bvc">
          <Box className="chart-box-bvc">
            <ResponsiveContainer width="150%" height={270}>
              <ComposedChart
                data={data}
                margin={{ top: 10, right: 30, left: 5, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#555' }}
                  dy={10}
                  interval={0}
                />
                <YAxis domain={yAxisDomain} ticks={yAxisTicks} hide={true} />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(238, 238, 238, 0.6)' }}
                />
                <Bar dataKey="planned" name="Planned" fill="#5ad0ee" barSize={30} />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual Budget"
                  stroke="#ffb958"
                  strokeWidth={3}
                  dot={{ r: 6, stroke: '#ffb958', fill: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 8, stroke: '#ffb958', fill: '#fff', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Box>
      <CustomChartLegend />
    </Card>
  );
};

export default BudgetVarianceChart;