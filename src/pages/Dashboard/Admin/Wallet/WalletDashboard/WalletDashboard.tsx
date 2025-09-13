import React from 'react';
import { Box } from '@mui/material';
import WalletAnalyticsCard from './WalletAnalyticsCard/WalletAnalyticsCard';
import MonthlyActivityChart from './MonthlyActivityChart/MonthlyActivityChart';
import RedemptionPreferenceChart from './RedemptionPreferenceChart/RedemptionPreferenceChart';
import TriggersChart from './TriggersChart/TriggersChart';
import UserRedemptionChart from './UserRedemptionChart/UserRedemptionChart';
import './WalletDashboard.scss';

const WalletDashboard: React.FC = () => {
  return (
    <Box className="wallet-dashboard-wrapper">
 
      <Box className="wallet-dashboard-row top-row">
        <WalletAnalyticsCard />
        <MonthlyActivityChart />
        <RedemptionPreferenceChart />
      </Box>

      <Box className="wallet-dashboard-row bottom-row">
        <TriggersChart />
        <UserRedemptionChart />
      </Box>
      
    </Box>
  );
};

export default WalletDashboard;