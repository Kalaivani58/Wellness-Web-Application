import React, { useState } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    ToggleButtonGroup,
    ToggleButton,
    IconButton,
    Chip,
} from "@mui/material";
import {
    MoreVert,
} from "@mui/icons-material";
import "./Dashboard.scss";
import FeedbackOverviewCard from "./FeedbackOverviewCard/FeedbackOverviewCard";
import FeedbackByServiceCard from "./FeedbackByServiceCard/FeedbackByServiceCard";
import RatingDistributionCard from "./RatingDistributionCard/RatingDistributionCard";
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

const UserSentimentCard = () => {
    const [viewMode, setViewMode] = useState("#");
    return (
        <Card className="metric-card sentiment-card">
            <CardContent>
                <Box className="card-header">
                    <Typography className="card-title">User Sentiment & Survey Breakdown</Typography>
                    <Box className="card-controls">
                        <ToggleButtonGroup value={viewMode} exclusive onChange={(_, v) => v && setViewMode(v)} className="toggle-group">
                            <ToggleButton value="#">#</ToggleButton>
                            <ToggleButton value="%">%</ToggleButton>
                        </ToggleButtonGroup>
                        <IconButton size="small"><MoreVert /></IconButton>
                    </Box>
                </Box>
                <Box className="sentiment-breakdown">
                    {sentimentData.map(item => (
                        <Box key={item.name} className="sentiment-item">
                            <Typography className="sentiment-name">{item.name}</Typography>
                            <Box className="sentiment-bar-container">
                                <Box className="sentiment-bar" style={{ width: `${(item.value / 500) * 100}%`, backgroundColor: item.color }} />
                            </Box>
                            <Typography className="sentiment-value">{item.value}</Typography>
                        </Box>
                    ))}
                </Box>
                <Box className="survey-questions">
                    <Typography variant="subtitle2" className="questions-title">Questions</Typography>
                    <Box className="question-filters">
                        <Chip label="PT Session" size="small" variant="filled" className="active-chip" />
                        <Chip label="Classes" size="small" variant="outlined" />
                        <Chip label="Events" size="small" variant="outlined" />
                        <Chip label="Competition" size="small" variant="outlined" />
                    </Box>
                    <Box className="questions-list">
                        {surveyQuestions.map(q => (
                            <Box key={q.id} className="question-item">
                                <Typography className="question-text">
                                    <span className="question-number">Q{q.id}</span> {q.text}
                                </Typography>
                                <Chip label={q.category} size="small" variant="outlined" />
                            </Box>
                        ))}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

// const RatingsByCategoryCard = () => (
//     <Card className="metric-card">
//         <CardContent>
//             <Box className="card-header">
//                 <Typography className="card-title">Ratings by Category</Typography>
//                 <IconButton size="small"><MoreVert /></IconButton>
//             </Box>
//             <Box className="category-ratings-chart">
//                 <ResponsiveContainer width="100%" height={250}>
//                     <BarChart data={ratingsByCategoryData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 20 }}>
//                         <XAxis type="number" domain={[0, 5]} tickCount={6} axisLine={false} tickLine={false} />
//                         <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} />
//                         <Tooltip />
//                         <Bar dataKey="Service" stackId="a" fill="#8884d8" barSize={10} />
//                         <Bar dataKey="Employee" stackId="a" fill="#82ca9d" barSize={10} />
//                         <Bar dataKey="Sentiment" stackId="a" fill="#ffc658" barSize={10} radius={[0, 5, 5, 0]} />
//                     </BarChart>
//                 </ResponsiveContainer>
//                 <Box className="category-legend">
//                     <Box className="legend-item"><Box className="legend-dot" style={{ backgroundColor: '#8884d8' }} /> Service</Box>
//                     <Box className="legend-item"><Box className="legend-dot" style={{ backgroundColor: '#82ca9d' }} /> Employee</Box>
//                     <Box className="legend-item"><Box className="legend-dot" style={{ backgroundColor: '#ffc658' }} /> Sentiment</Box>
//                 </Box>
//             </Box>
//         </CardContent>
//     </Card>
// );


const Dashboard = () => {
    return (
        <Box className="feedback-dashboard-grid">
            <FeedbackOverviewCard />
            <FeedbackByServiceCard />
            <RatingDistributionCard />
            <UserSentimentCard />
            <RatingsByCategoryCard />
        </Box>
    );
};

export default Dashboard;