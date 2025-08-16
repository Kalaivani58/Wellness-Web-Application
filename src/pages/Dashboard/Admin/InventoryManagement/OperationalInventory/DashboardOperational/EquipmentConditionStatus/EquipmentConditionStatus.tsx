import React from 'react';
import { Card, CardHeader, IconButton, Box } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './EquipmentConditionStatus.scss';

const conditionData = [
  {
    name: 'Treadmill Pro',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    Decommissioned: 9,
  },
  {
    name: 'Dumbbell Set',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    Decommissioned: 9,
  },
  {
    name: 'Yoga Mats',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    Decommissioned: 9,
  },
];


const PowerIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" >
        <path d="M18 13V19H6V13H4V21H20V13H18ZM12 3L16 9H13V15H11V9H8L12 3Z" fill="#2962FF"/>
        <path d="M3 11H1V22H23V11H21V20H3V11Z" fill="#2962FF" fillOpacity="0.5"/>
    </svg>
);


const EquipmentConditionStatus: React.FC = () => (
    <Card className="condition-status-card">
      <CardHeader
        avatar={<div className="header-icon-container-condition"><PowerIcon /></div>}
        action={<IconButton aria-label="settings"><MoreVert /></IconButton>}
        title="Equipment Condition Status"
        titleTypographyProps={{ variant: 'h6', component: 'h2' }}
      />
      <Box className="chart-box-status">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={conditionData} margin={{ top: 10, right: -10, left: -10, bottom: -45 }} barGap={10} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} domain={[0, 25]} ticks={[0, 5, 10, 15, 20, 25]}/>
            <Tooltip cursor={{fill: 'transparent'}} />
            <Legend iconType="circle"  />
            <Bar dataKey="Good condition" fill="#81c784" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
            <Bar dataKey="Needs Maintenance" fill="#ffd54f" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
            <Bar dataKey="Replacement Required" fill="#ffb74d" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
            <Bar dataKey="Item Not Found" fill="#e0e0e0" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
            <Bar dataKey="Decommissioned" fill="#e57373" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Card>
);

export default EquipmentConditionStatus;
