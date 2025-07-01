import React, { useState } from "react";
import {
    Box,
} from "@mui/material";
import {
    MoreVert,
} from "@mui/icons-material";
import "./Dashboard.scss";
import FeedbackOverviewCard from "./FeedbackOverviewCard/FeedbackOverviewCard";
import FeedbackByServiceCard from "./FeedbackByServiceCard/FeedbackByServiceCard";
import RatingDistributionCard from "./RatingDistributionCard/RatingDistributionCard";
import SentimentAnalysisCard from "./SentimentAnalysisCard/SentimentAnalysisCard";
import FeedbackAnalysisCard from "./FeedbackAnalysisCard/FeedbackAnalysisCard";
import RatingsByCategoryCard from "./RatingByCategoryCard/RatingsByCategoryCard";
const sentimentData = [
    { name: "Positive", value: 250, color: "#4CAF50" },
    { name: "Negative", value: 150, color: "#F44336" },
    { name: "Neutral", value: 100, color: "#FFC107" },
];

const surveyQuestions = [
    { id: 1, text: "How would you rate the cleanliness of the gym facility?", category: "Service" },
    { id: 2, text: "How satisfied are you with the equipment availability and condition?", category: "Employee" },
    { id: 3, text: "How do you rate the trainer's professionalism and support?", category: "Service" },
    { id: 4, text: "How would you rate the overall ambiance and environment of the gym?", category: "Sentiment" },
    { id: 5, text: "How likely are you to recommend this gym to a friend or colleague?", category: "Employee" },
];

const ratingsByCategoryData = [
    { name: 'PT Session', Service: 4.5, Employee: 3.8, Sentiment: 4.2 },
    { name: 'Classes', Service: 4.1, Employee: 4.0, Sentiment: 3.5 },
    { name: 'Competition', Service: 3.8, Employee: 3.5, Sentiment: 3.9 },
    { name: 'Events', Service: 4.8, Employee: 4.5, Sentiment: 4.6 },
];

// const SentimentAnalysisCard = () => (
//     <Card className="metric-card">
//         <CardContent>
//             <Box className="card-header">
//                 <Typography className="card-title">Sentiment Analysis</Typography>
//                 <IconButton size="small"><MoreVert /></IconButton>
//             </Box>
//             {/* Content for Sentiment Analysis will be added in the next step */}
//         </CardContent>
//     </Card>
// );

// const FeedbackAnalysisCard = () => (
//     <Card className="metric-card">
//         <CardContent>
//             <Box className="card-header">
//                 <Typography className="card-title">Feedback Analysis</Typography>
//                 <IconButton size="small"><MoreVert /></IconButton>
//             </Box>
//             {/* Content for Feedback Analysis will be added in the next step */}
//         </CardContent>
//     </Card>
// );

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