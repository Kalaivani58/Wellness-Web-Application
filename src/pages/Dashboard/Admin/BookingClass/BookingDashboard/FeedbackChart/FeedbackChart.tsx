import React from 'react';
import { Card, CardContent, CardHeader, Box, Typography, IconButton } from '@mui/material';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import StarIcon from '@mui/icons-material/Star';
import './FeedbackChart.scss';


const chartData = [
  { subject: 'Yoga', score: 4.5, fullMark: 5 },
  { subject: 'Zumba', score: 3.5, fullMark: 5 },
  { subject: 'CrossFit', score: 3.0, fullMark: 5 },
  { subject: 'HIIT Express', score: 4.8, fullMark: 5 },
  { subject: 'Pilates', score: 4.0, fullMark: 5 },
];

const averageScore = 4.2;


const SmileyIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#4CAF50" />
    <path d="M8 9.5C8 10.3284 8.67157 11 9.5 11C10.3284 11 11 10.3284 11 9.5C11 8.67157 10.3284 8 9.5 8C8.67157 8 8 8.67157 8 9.5Z" fill="white" />
    <path d="M13 9.5C13 10.3284 13.6716 11 14.5 11C15.3284 11 16 10.3284 16 9.5C16 8.67157 15.3284 8 14.5 8C13.6716 8 13 8.67157 13 9.5Z" fill="white" />
    <path d="M16 14C16 14 14.5 16 12 16C9.5 16 8 14 8 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const FeedbackChart = () => {
  return (
    <Card className="feedback-rating-card">
      <Box className="card-content-wrapper">
        <CardHeader
          avatar={
            <Box className="header-avatar-box">
              <SmileyIcon />
            </Box>
          }
          title={
            <Typography variant="h6" className="card-header-title">
              Feedback Rating Comparison
            </Typography>
          }
          // action={
          //   <IconButton aria-label="settings">
          //     <MoreVertIcon />
          //   </IconButton>
          // }  may be used in the future
        />
        <CardContent>
          <Box className="chart-layout-box">
            <Box className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
                  <PolarGrid stroke="#d1d5db" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    tickCount={6}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                  />
                  <Radar
                    name="Rating"
                    dataKey="score"
                    stroke="#4355e4"
                    fill="#8b99ff"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Box>

            <Box className="info-container">
              <Box className="average-score-box">
                <Typography className="average-score-text" color="text.secondary">
                  Average Feedback Score
                </Typography>
                <Box className="average-score-display">
                  <StarIcon className="star-icon" />
                  <Typography className="average-score-value" fontWeight={700}>
                    {averageScore}
                  </Typography>
                </Box>
              </Box>

              <Box className="legend-box">
                <Box className="legend-dot" />
                <StarIcon className="star-icon" />
                <Typography className="legend-text" color="text.secondary">
                  Rating
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
};

export default FeedbackChart;