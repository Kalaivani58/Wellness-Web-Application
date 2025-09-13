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
  ResponsiveContainer,
} from 'recharts';
import './EquipmentConditionStatus.scss';

const conditionData = [
  {
    "name": 'Treadmill Pro',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    "Decommissioned": 9,
  },
  {
    "name": 'Dumbbell Set',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    "Decommissioned": 9,
  },
  {
    "name": 'Yoga Mats',
    'Good condition': 16,
    'Needs Maintenance': 18,
    'Replacement Required': 18,
    'Item Not Found': 18,
    "Decommissioned": 9,
  },
  {
    "name": 'Rowing Machine',
    'Good condition': 12,
    'Needs Maintenance': 8,
    'Replacement Required': 5,
    'Item Not Found': 2,
    "Decommissioned": 1,
  },
  {
    "name": 'Stationary Bike',
    'Good condition': 20,
    'Needs Maintenance': 5,
    'Replacement Required': 3,
    'Item Not Found': 1,
    "Decommissioned": 0,
  },
  {
    "name": 'Leg Press',
    'Good condition': 8,
    'Needs Maintenance': 10,
    'Replacement Required': 7,
    'Item Not Found': 3,
    "Decommissioned": 2,
  },
  


];


const PowerIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" >
        <path d="M18 13V19H6V13H4V21H20V13H18ZM12 3L16 9H13V15H11V9H8L12 3Z" fill="#2962FF"/>
        <path d="M3 11H1V22H23V11H21V20H3V11Z" fill="#2962FF" fillOpacity="0.5"/>
    </svg>
);


const EquipmentConditionStatus: React.FC = () => {

    const yAxisDomain = [0, 25];
    const yAxisTicks = [0, 5, 10, 15, 20, 25];

    return (
        <Card className="condition-status-card">
          <CardHeader
            avatar={<Box className="header-icon-container-condition"><PowerIcon /></Box>}
            action={<IconButton aria-label="settings"><MoreVert /></IconButton>}
            title="Equipment Condition Status"
            titleTypographyProps={{ variant: 'h6', component: 'h2' }}
          />
          <Box className="chart-layout-container">
            <Box className="y-axis-container">
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={conditionData} margin={{ top: 10, right: 0, left: -20, bottom: 25 }}>
                        <YAxis tickLine={false} axisLine={false} domain={yAxisDomain} ticks={yAxisTicks}/>
                    </BarChart>
                </ResponsiveContainer>
            </Box>
            <Box className="chart-scroll-container">
              <Box className="chart-wrapper">
                <ResponsiveContainer width="300%" height={250}>
                    <BarChart
                        data={conditionData}
                        margin={{ top: 10, right: -10, left: 0, bottom: -5 }}
                        barGap={10}
                        barCategoryGap="20%"
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} domain={yAxisDomain} ticks={yAxisTicks} hide={true}/>
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="Good condition" fill="#81c784" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
                        <Bar dataKey="Needs Maintenance" fill="#ffd54f" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
                        <Bar dataKey="Replacement Required" fill="#ffb74d" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
                        <Bar dataKey="Item Not Found" fill="#e0e0e0" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
                        <Bar dataKey="Decommissioned" fill="#e57373" radius={[4, 4, 0, 0]} background={{ fill: '#f0f0f0', radius: 4 }} />
                    </BarChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          </Box>
          <Box className="custom-legend-wrapper">
            <Box className="legend-item"><span className="legend-icon" style={{backgroundColor: '#81c784'}}></span>Good condition</Box>
            <Box className="legend-item"><span className="legend-icon" style={{backgroundColor: '#ffd54f'}}></span>Needs Maintenance</Box>
            <Box className="legend-item"><span className="legend-icon" style={{backgroundColor: '#ffb74d'}}></span>Replacement Required</Box>
            <Box className="legend-item"><span className="legend-icon" style={{backgroundColor: '#e0e0e0'}}></span>Item Not Found</Box>
            <Box className="legend-item"><span className="legend-icon" style={{backgroundColor: '#e57373'}}></span>Decommissioned</Box>
          </Box>
        </Card>
    );
};

export default EquipmentConditionStatus;