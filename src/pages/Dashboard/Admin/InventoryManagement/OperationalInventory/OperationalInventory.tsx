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
  const [isDataChanged, setIsDataChanged] = React.useState(false);
  return (
    <Box className="operational-inventory-container">
      <DashboardOperational branchId={branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
      <OperationalInventoryEquiment branchId={branchId} setIsDataChanged={setIsDataChanged}/>
      <MaintenanceSchedule branchId={branchId}/>
     
    </Box>
  );
};

export default OperationalInventory;