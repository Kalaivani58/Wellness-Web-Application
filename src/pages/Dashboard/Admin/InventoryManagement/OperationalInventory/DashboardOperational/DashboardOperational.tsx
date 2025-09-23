import React from 'react';
import { Box, Typography } from '@mui/material';
import EquipmentRatingsCard from './EquipmentRatingsCard/EquipmentRatingsCard';
import MaintenanceCostsChart from './MaintenanceCostsChart/MaintenanceCostsChart';
import './DashboardOperational.scss';
import EquipmentConditionStatus from './EquipmentConditionStatus/EquipmentConditionStatus';

interface DashboardOperationalProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

const DashboardOperational: React.FC<DashboardOperationalProps> = ({branchId, isDataChanged , setIsDataChanged}) => {
  return (
    <Box className="dashboard-page">
      <Typography variant="h5" className="dashboard-title">
        Dashboard
      </Typography>

      <Box className="dashboard-grid">
        <EquipmentRatingsCard branchId = {branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
        <MaintenanceCostsChart branchId= {branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
        <EquipmentConditionStatus branchId = {branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
      </Box>
    </Box>
  );
};

export default DashboardOperational;
