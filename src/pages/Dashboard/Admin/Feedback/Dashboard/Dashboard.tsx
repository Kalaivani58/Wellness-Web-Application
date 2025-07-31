import React, { useState, useEffect } from "react";
import { Box } from "@mui/material";
import FeedbackOverviewCard from "./FeedbackOverviewCard/FeedbackOverviewCard";
import FeedbackByServiceCard from "./FeedbackByServiceCard/FeedbackByServiceCard";
import RatingDistributionCard from "./RatingDistributionCard/RatingDistributionCard";
import SentimentAnalysisCard from "./SentimentAnalysisCard/SentimentAnalysisCard";
import FeedbackAnalysisCard from "./FeedbackAnalysisCard/FeedbackAnalysisCard";
import RatingsByCategoryCard from "./RatingByCategoryCard/RatingsByCategoryCard";
import "./Dashboard.scss";

interface DashboardProps {
  branchId: number | null;
  currentMonth: number;
}

const Dashboard: React.FC<DashboardProps> = ({branchId, currentMonth}) => {
  const [refreshData, setRefreshData] = useState(false);

  return (
    <Box className="feedback-dashboard">
      <Box className="feedback-dashboard-grid">
        <FeedbackOverviewCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
        <FeedbackByServiceCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
        <RatingDistributionCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
        <SentimentAnalysisCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
        <FeedbackAnalysisCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
        <RatingsByCategoryCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
          currentMonth={currentMonth}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
