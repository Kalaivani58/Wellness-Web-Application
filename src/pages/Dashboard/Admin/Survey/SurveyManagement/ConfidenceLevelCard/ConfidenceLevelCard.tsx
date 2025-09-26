import  { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from 'recharts';
import './ConfidenceLevelCard.scss';
import confidence from "../../../../../../../src/assets/media/gif/confidence.gif"
interface TaskTrendOverTimeProps {
  branchId: number;
}

const chartData = [
  { name: 'Low', value: 72, color: '#22c55e' },
  { name: 'Medium', value: 85, color: '#f59e0b' },
  { name: 'High', value: 95, color: '#ef4444' },
];

const ConfidenceLevelCard:React.FC<TaskTrendOverTimeProps> = () => {

  const [category, setCategory] = useState('default');
  const [serviceType, setServiceType] = useState('default');

  return (
    <Card className="confidence-level-card">
      <CardContent>
   
        <Box className="confidence-card-header">
          <Box className="confidence-card-title-container">
            <Box className="confidence-card-icon-wrapper">
             <Box className="confidence-icon-container-action">
              <img src={confidence} alt="midnight icon" className="gif-icon-action" />
            </Box>
            </Box>
            <Typography variant="h6" className='confidence-header-title' >
              Confidence Level Distribution
            </Typography>
          </Box>
          {/* <IconButton size="small">
            <MoreVert />
          </IconButton> */}
        </Box>

        <Box className="confidence-card-controls">
          <FormControl size="small" className="confidence-filter-select">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              displayEmpty
            >
              <MenuItem value="default" disabled>Category</MenuItem>
              <MenuItem value="customer">Customer</MenuItem>
              <MenuItem value="employee">Employee</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" className="confidence-filter-select">
            <Select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              displayEmpty
            >
              <MenuItem value="default" disabled>Service Type</MenuItem>
              <MenuItem value="membership">Membership</MenuItem>
              <MenuItem value="pt-session">PT Session</MenuItem>
              <MenuItem value="class">Class</MenuItem>
              <MenuItem value="campaign">Campaign</MenuItem>
              <MenuItem value="engagement-session">Engagement Session</MenuItem>
            </Select>
          </FormControl>
        </Box>

      <Box className="confidence-chart-container">
  <ResponsiveContainer width="100%" height={220}>
    <BarChart
      data={chartData}
      layout="vertical"
      margin={{ top: 5, right: 10, left: -5, bottom: 0 }}
      barCategoryGap="30%"
    >
      <CartesianGrid stroke="#e2e8f0" horizontal ={false} />

      <XAxis 
        type="number" 
        axisLine
        tickLine
        interval={0}   
        domain={[0, 100]}
        ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}   
        tick={{ fill: '#64748b', fontSize: 11 }}
      />

      <YAxis 
        type="category" 
        dataKey="name"
        axisLine={false} 
        tickLine
        tick={{ fill: '#334155', fontSize: 13, fontWeight: 500 }}
      />

      <Tooltip
        cursor={{ fill: 'transparent' }}
        contentStyle={{
          borderRadius: '0.5rem',
          boxShadow: '0 0.25rem 0.75rem rgba(0,0,0,0.1)',
          border: 'none',
        }}
      />

      <Bar dataKey="value" radius={[0, 8, 8, 0]}>
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
</Box>

      </CardContent>
    </Card>
  );
};

export default ConfidenceLevelCard;