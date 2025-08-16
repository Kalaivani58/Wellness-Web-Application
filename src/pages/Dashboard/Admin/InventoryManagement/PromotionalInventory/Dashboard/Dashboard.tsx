import React from 'react';
import { Box, Typography } from '@mui/material';


import MostIssuedItemsCard from './MostIssuedItemsCard/MostIssuedItemsCard';
import ItemUsageCard from './ItemUsageCard/ItemUsageCard';
import StockUsageCard from './StockUsageCard/StockUsageCard';

import './Dashboard.scss'

interface DashboardProps {
  branchId: number;
}

const Dashboard: React.FC<DashboardProps> = ({ branchId }) => {
  return (
    <>
    
      <Typography variant="h5" className="dashboard-title">
        Dashboard
      </Typography>
      

      <Box className="dashboard-content">
  
        <MostIssuedItemsCard />
        <ItemUsageCard />
        <StockUsageCard />
      </Box>
    </>
  );
};

export default Dashboard;