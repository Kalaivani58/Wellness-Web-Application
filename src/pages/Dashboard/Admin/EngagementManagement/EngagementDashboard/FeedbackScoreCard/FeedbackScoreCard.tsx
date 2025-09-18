import React from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
import { MoreVert, Star, } from '@mui/icons-material';
import './FeedbackScoreCard.scss';
import feedbackscore from '../../../../../../assets/media/gif/feedbackscore.gif';

const eventData = [
  { name: 'Yoga', value: 4.1 },
  { name: 'Cricket Match', value: 1 },
  { name: 'Mindfulness', value: 2.5 },
  { name: 'New Year Event', value: 3.5 },
  { name: 'Special Event', value: 3.9 },
  
];

const FeedbackScoreCard: React.FC = () => {
  const yAxisLabels = [5, 4, 3, 2, 1, 0];
  const maxYValue = 6;

  return (
    <Card className="event-ratings-card">
      <CardHeader
        avatar={
        <Box className="icon-feedbackscore-action">
              <img src={feedbackscore} alt="feedbackscore icon" className="gif-feedbackscore-action" />
            </Box>
        }
        // action={
        //   <IconButton aria-label="settings">
        //     <MoreVert />
        //   </IconButton>
        // }
        title="Average Feedback Score"
        titleTypographyProps={{ variant: 'h6', component: 'h2' }}
      />

      <Box className="chart-body-wrapper">
        <Box className="y-axis-and-grid-container">
          {yAxisLabels.map((label) => (
            <Box key={label} className="y-axis-label-item">
              <Typography variant="body2" className="y-axis-label-text">
                {label}
              </Typography>
              <Star className="y-axis-star-icon" />
              <Box className="grid-line" />
            </Box>
          ))}
        </Box>

        <Box className="scrollable-chart-container">
          <Box
            className="chart-and-x-axis-wrapper"
            style={{ width: `${eventData.length * 8}rem` }}
          >
            <Box className="chart-area">
              {eventData.map((item, index) => {
                const height = (item.value / maxYValue) * 100;

                return (
                  <Box key={index} className="bar-wrapper">
                    <Box
                      className="bar"
                      style={{
                        height: `${height}%`,
                      }}
                    >
                    
                    </Box>
                  </Box>
                );
              })}
            </Box>

            <Box className="x-axis">
              {eventData.map((item, index) => (
                <Typography
                  key={index}
                  variant="body2"
                  className="x-axis-label"
                >
                  {item.name}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default FeedbackScoreCard;