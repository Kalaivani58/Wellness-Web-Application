import React from 'react';
import { Box, Typography } from '@mui/material';


import MostIssuedItemsCard from './MostIssuedItemsCard/MostIssuedItemsCard';
import ItemUsageCard from './ItemUsageCard/ItemUsageCard';
import StockUsageCard from './StockUsageCard/StockUsageCard';

import './Dashboard.scss'

interface DashboardProps {
  branchId: number;
  isDataChanged: boolean;
    setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

const Dashboard: React.FC<DashboardProps> = ({ branchId,  isDataChanged , setIsDataChanged }) => {
  return (
    <>
    
      <Typography variant="h5" className="dashboard-title">
        Dashboard
      </Typography>
      

      <Box className="dashboard-content">
  
        <MostIssuedItemsCard branchId={branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
        <ItemUsageCard branchId={branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
        <StockUsageCard branchId={branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
      </Box>
    </>
  );
};

export default Dashboard;