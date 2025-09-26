import React from 'react';
import { Box } from '@mui/material';
import WalletAnalyticsCard from './WalletAnalyticsCard/WalletAnalyticsCard';
import MonthlyActivityChart from './MonthlyActivityChart/MonthlyActivityChart';
import RedemptionPreferenceChart from './RedemptionPreferenceChart/RedemptionPreferenceChart';
import TriggersChart from './TriggersChart/TriggersChart';
import UserRedemptionChart from './UserRedemptionChart/UserRedemptionChart';
import './WalletDashboard.scss';

interface WalletDashboardProps{
  branchId : Number
}

const WalletDashboard: React.FC<WalletDashboardProps> = ({branchId}) => {
  return (
    <Box className="wallet-dashboard-wrapper">
 
      <Box className="wallet-dashboard-row top-row">
        <WalletAnalyticsCard branchId={branchId}/>
        <MonthlyActivityChart branchId={branchId}/>
        <RedemptionPreferenceChart branchId={branchId}/>
      </Box>

      <Box className="wallet-dashboard-row bottom-row">
        <TriggersChart branchId={branchId}/>
        <UserRedemptionChart branchId={branchId}/>
      </Box>
      
    </Box>
  );
};

export default WalletDashboard;