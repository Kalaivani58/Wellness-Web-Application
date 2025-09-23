import React from 'react';
import { Box } from '@mui/material';
import "./OperationalInventory.scss";
import DashboardOperational from './DashboardOperational/DashboardOperational';
import OperationalInventoryEquiment from './OperationalInventoryEquiment/OperationalInventoryEquiment';
import MaintenanceSchedule from './MaintenanceSchedule/MaintenanceSchedule';

interface OperationalInventoryProps {
  branchId: number;
}

const OperationalInventory: React.FC<OperationalInventoryProps> = ({branchId}) => {
  return (
    <Box className="operational-inventory-container">
      <DashboardOperational/>
      <OperationalInventoryEquiment/>
      <MaintenanceSchedule/>
     
    </Box>
  );
};

export default OperationalInventory;