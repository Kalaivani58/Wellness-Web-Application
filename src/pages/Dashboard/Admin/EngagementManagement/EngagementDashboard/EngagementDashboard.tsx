import React from 'react'
import ParticipationRateCard from './ParticipationRateCard/ParticipationRateCard'
import FeedbackScoreCard from './FeedbackScoreCard/FeedbackScoreCard'
import MostAttendedSessionCard from './MostAttendedSessionCard/MostAttendedSessionCard'
import CostPerParticipantCard from './CostPerParticipantCard/CostPerParticipantCard'
import BudgetVarianceChart from './BudgetVarianceChart/BudgetVarianceChart'
import { Box } from '@mui/material'
import './EngagementDashboard.scss'

const EngagementDashboard = () => {
    return (
    <Box className="engagement-dashboard-wrapper">
 
      <Box className="engagement-dashboard-row top-row">
        <ParticipationRateCard />
        <FeedbackScoreCard />
        <MostAttendedSessionCard />
      </Box>

      <Box className="engagement-dashboard-row bottom-row">
        <CostPerParticipantCard />
        <BudgetVarianceChart />
      </Box>
      
    </Box>
  );
}

export default EngagementDashboard