import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import feedback from "../../../../../../../src/assets/media/gif/feedback.gif";
import survey from "../../../../../../../src/assets/media/gif/survey.gif";
import { IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 
import "./FeedbackSurveyMetricsCard.scss";

const ProgressCircle: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (percentage / 100) * circumference;

  return (
    <Box className="progress-circle-wrapper">
      <svg
        className="progress-circle-svg"
        width="40"
        height="40"
        viewBox="0 0 40 40"
      >
        <circle
          className="progress-circle-bg"
          cx="20"
          cy="20"
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-circle-fg"
          cx="20"
          cy="20"
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <Box className="progress-text-container">
        <Typography className="progress-percentage">{percentage}%</Typography>
      </Box>
    </Box>
  );
};

const FeedbackSurveyMetricsCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 150;
  const expiredOffers = 100;
  const offersApproved = 100;
  const offersRejected = 100;


  const conversionRate = ((offersApproved / totalOffersCreated) * 100).toFixed(0);

  return (
    <Paper elevation={3} className="feedback-survey-card">

      <Box className="section left-section">
        <Box className="card-header"  >
          <Box className="icon-container">
            <img src={feedback} alt="Feedback Icon" className="feedbacksurvey-icon" />
          </Box>
          <Typography className="card-title" >Feedback Offers</Typography>
            
        </Box>

        <Box className="metrics-grid">
          <Box className="metric-card full-width">
            <Typography className="metric-label">Total Offer Created</Typography>
            <Typography className="metric-value">{totalOffersCreated}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Active Offers</Typography>
            <Typography className="metric-value">{activeOffers}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Expired Offers</Typography>
            <Typography className="metric-value">{expiredOffers}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Offers Approved</Typography>
            <Typography className="metric-value">{offersApproved}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Offers Rejected</Typography>
            <Typography className="metric-value">{offersRejected}</Typography>
          </Box>
        </Box>

        <Box className="conversion-rate">
          <ProgressCircle percentage={parseFloat(conversionRate)} />
          <Typography className="progress-label">Offer Conversion Rate</Typography>
        </Box>
      </Box>

      <Box className="divider" />

      
      <Box className="section right-section">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={survey} alt="Survey Icon" className="feedbacksurvey-icon" />
          </Box>
          <Typography className="card-title">Survey Offers</Typography>
           <IconButton className="more-options-button" size="small">
          <MoreVertIcon fontSize="small" />
        </IconButton>
        </Box>

        <Box className="metrics-grid">
          <Box className="metric-card full-width">
            <Typography className="metric-label">Total Offer Created</Typography>
            <Typography className="metric-value">{totalOffersCreated}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Active Offers</Typography>
            <Typography className="metric-value">{activeOffers}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Expired Offers</Typography>
            <Typography className="metric-value">{expiredOffers}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Offers Approved</Typography>
            <Typography className="metric-value">{offersApproved}</Typography>
          </Box>
          <Box className="metric-card">
            <Typography className="metric-label">Offers Rejected</Typography>
            <Typography className="metric-value">{offersRejected}</Typography>
          </Box>
        </Box>

        <Box className="conversion-rate">
          <ProgressCircle percentage={parseFloat(conversionRate)} />
          <Typography className="progress-label">Offer Conversion Rate</Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default FeedbackSurveyMetricsCard;
