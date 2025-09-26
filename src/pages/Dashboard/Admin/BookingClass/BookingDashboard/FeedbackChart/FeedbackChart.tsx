import React from 'react';
import { Card, CardContent, CardHeader, Box, Typography } from '@mui/material';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import StarIcon from '@mui/icons-material/Star';
import './FeedbackChart.scss';
import ratingscore from '../../../../../../assets/media/gif/ratingscore.gif';



const chartData = [
  { subject: 'Yoga', score: 4.5, fullMark: 5 },
  { subject: 'Zumba', score: 3.5, fullMark: 5 },
  { subject: 'CrossFit', score: 3.0, fullMark: 5 },
  { subject: 'HIIT Express', score: 4.8, fullMark: 5 },
  { subject: 'Pilates', score: 4.0, fullMark: 5 },
];

const averageScore = 4.2;


const SmileyIcon = () => (
  <Box className="feedback-rating-icon-ratingscore-action">
    <img src={ratingscore} alt="ratingscore icon" className="feedback-rating-gif-ratingscore-action" />
  </Box>
);

const FeedbackChart:React.FC = () => {
  return (
    <Card className="feedback-rating-card">
      <Box className="feedback-rating-card-content-wrapper">
        <CardHeader
          avatar={
            <Box className="feedback-rating-header-avatar-box">
              <SmileyIcon />
            </Box>
          }
          title={
            <Typography variant="h6" className="feedback-rating-card-header-title">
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
          <Box className="feedback-rating-chart-layout-box">
            <Box className="feedback-rating-chart-container">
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

            <Box className="feedback-rating-info-container">
              <Box className="feedback-rating-average-score-box">
                <Typography className="feedback-rating-average-score-text" color="text.secondary">
                  Average Feedback Score
                </Typography>
                <Box className="feedback-rating-average-score-display">
                  <StarIcon className="feedback-rating-star-icon" />
                  <Typography className="feedback-rating-average-score-value" fontWeight={700}>
                    {averageScore}
                  </Typography>
                </Box>
              </Box>

              <Box className="feedback-rating-legend-box">
                <Box className="feedback-rating-legend-dot" />
                <StarIcon className="feedback-rating-star-icon" />
                <Typography className="feedback-rating-legend-text" color="text.secondary">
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