import React from "react";
import { Box } from "@mui/material";
import "./Dashboard.scss";
import FeedbackOverviewCard from "./FeedbackOverviewCard/FeedbackOverviewCard";
import FeedbackByServiceCard from "./FeedbackByServiceCard/FeedbackByServiceCard";
import RatingDistributionCard from "./RatingDistributionCard/RatingDistributionCard";
import SentimentAnalysisCard from "./SentimentAnalysisCard/SentimentAnalysisCard";
import FeedbackAnalysisCard from "./FeedbackAnalysisCard/FeedbackAnalysisCard";
import RatingsByCategoryCard from "./RatingByCategoryCard/RatingsByCategoryCard";

const Dashboard = () => {
    return (
        <Box className="feedback-dashboard-grid">
            <FeedbackOverviewCard />
            <FeedbackByServiceCard />
            <RatingDistributionCard />
            <SentimentAnalysisCard />
            <FeedbackAnalysisCard />
            <RatingsByCategoryCard />
        </Box>
    );
};

export default Dashboard;