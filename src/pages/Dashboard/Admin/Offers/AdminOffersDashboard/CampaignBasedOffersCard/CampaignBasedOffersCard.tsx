import React from "react";
import {
  Box,
  Typography,
  Paper,
} from "@mui/material";
import Campaign from "../../../../../../../src/assets/media/gif/Campaign.gif";
import { IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 
import "./CampaignBasedOffersCard.scss";

const CampaignBasedOffersCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 120;
  const expiredOffers = 30;
  const offersApproved = 100; 
  const offersRejected = 20;

  
  const offersRedeemed = offersApproved; 
  const totalOffersIssued = totalOffersCreated;
  const conversionRate = ((offersRedeemed / totalOffersIssued) * 100).toFixed(0);

  const campaignData = [
    { name: "DIWALI10", reach: 200, redemptions: 80 },
    { name: "FESTIVE25", reach: 300, redemptions: 150 },
    { name: "WELCOME10", reach: 120, redemptions: 60 },
    { name: "PONGAL05", reach: 250, redemptions: 120 },
  ];

  const maxValue = 350;
  const maxChartHeightPx = 220;

  const yAxisLabels = [0, 100, 200, 300];

  const radius = 20;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (parseFloat(conversionRate) / 100) * circumference;

  return (
    <Paper elevation={3} className="campaign-offers-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img src={Campaign} alt="Campaign Icon" className="Campaign-icon" />
        </Box>
        <Typography className="card-title">
          Campaign Based Offers
        </Typography>
           <IconButton className="more-options-button" size="small">
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box className="card-body">
      
        <Box className="left-section">
          <Box className="metric-card full-width">
            <Typography className="metric-label">Total Offer Created</Typography>
            <Typography className="metric-value">{totalOffersCreated}</Typography>
          </Box>

          <Box className="metrics-grid">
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
            <Box className="progress-circle-wrapper">
              <svg className="progress-circle-svg" viewBox="0 0 40 40">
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
                <Typography
                  className="progress-percentage"
                  style={{ fontSize: "0.65rem" }}
                >
                  {conversionRate}%
                </Typography>
              </Box>
            </Box>
            <Typography className="progress-label">Offer Conversion Rate</Typography>
          </Box>
        </Box>

   
        <Box className="right-section">
          <Box className="bar-chart-container">
            <Box className="y-axis">
              {yAxisLabels.slice().reverse().map((label, index) => (
                <Box key={index} className="y-axis-line">
                  <Typography className="y-axis-label">{label}</Typography>
                  <Box className="y-line" />
                </Box>
              ))}
            </Box>

            <Box className="bars-wrapper">
              {campaignData.map((data, idx) => (
                <Box key={idx} className="bar-group">
                  <Box className="bar-pair">
                    <Box
                      className="bar reach-bar"
                      style={{
                        height: `${(data.reach / maxValue) * maxChartHeightPx}px`,
                      }}
                    />
                    <Box
                      className="bar redemptions-bar"
                      style={{
                        height: `${(data.redemptions / maxValue) * maxChartHeightPx}px`,
                      }}
                    />
                  </Box>
                  <Typography className="bar-label">{data.name}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="chart-legend">
            <Box className="legend-item">
              <Box className="legend-color reach-color" />
              <Typography>Reach</Typography>
            </Box>
            <Box className="legend-item">
              <Box className="legend-color redemptions-color" />
              <Typography>Redemptions</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default CampaignBasedOffersCard;
