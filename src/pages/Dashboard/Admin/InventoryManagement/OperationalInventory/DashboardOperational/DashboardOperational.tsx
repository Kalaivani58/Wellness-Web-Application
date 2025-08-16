import React from 'react';
import { Box, Typography } from '@mui/material';
import EquipmentRatingsCard from './EquipmentRatingsCard/EquipmentRatingsCard';
import MaintenanceCostsChart from './MaintenanceCostsChart/MaintenanceCostsChart';
import './DashboardOperational.scss';
import EquipmentConditionStatus from './EquipmentConditionStatus/EquipmentConditionStatus';

const DashboardOperational: React.FC = () => {
  return (
    <Box className="dashboard-page">
      <Typography variant="h5" className="dashboard-title">
        Dashboard
      </Typography>

      <Box className="dashboard-grid">
        <EquipmentRatingsCard />
        <MaintenanceCostsChart />
        <EquipmentConditionStatus/>
      </Box>
    </Box>
  );
};

export default DashboardOperational;
