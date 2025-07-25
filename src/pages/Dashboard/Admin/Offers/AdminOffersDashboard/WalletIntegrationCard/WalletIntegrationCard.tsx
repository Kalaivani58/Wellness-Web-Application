import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import wallet from "../../../../../../../src/assets/media/gif/wallet.gif";
import { IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 
import "./WalletIntegrationCard.scss";

const WalletIntegrationCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 150;
  const expiredOffers = 100;
  const offersApproved = 100;
  const offersRejected = 100;


  const offersRedeemed = offersApproved;
  const totalOffersIssued = totalOffersCreated;
  const conversionRate = ((offersRedeemed / totalOffersIssued) * 100).toFixed(0);

  const progressData = [
    { label: "Pre-Sale", value: 200, maxValue: 800 },
    { label: "Membership Renewal", value: 700, maxValue: 800 },
    { label: "PT Session", value: 100, maxValue: 800 },
    { label: "PT Renewal", value: 200, maxValue: 800 },
  ];

  return (
    <Paper elevation={3} className="wallet-integration-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img src={wallet} alt="wallet Icon" className="wallet-icon" />
        </Box>
        <Typography className="card-title">Wallet Integration</Typography>
           <IconButton className="more-options-button" size="small">
                  <MoreVertIcon fontSize="small" />
                </IconButton>
      </Box>

      <Box className="card-body">
        {/* Left Section */}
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
                  r="18"
                  strokeWidth="4"
                />
                <circle
                  className="progress-circle-fg"
                  cx="20"
                  cy="20"
                  r="18"
                  strokeWidth="4"
                  strokeDasharray={2 * Math.PI * 18}
                  strokeDashoffset={(1 - parseFloat(conversionRate) / 100) * 2 * Math.PI * 18}
                />
              </svg>
              <Box className="progress-text-container">
                <Typography className="progress-percentage">{conversionRate}%</Typography>
              </Box>
            </Box>
            <Typography className="progress-label">Offer Conversion Rate</Typography>
          </Box>
        </Box>

    
        <Box className="right-section">
          {progressData.map((item, idx) => (
            <Box key={idx} className="progress-bar-group">
              <Box className="bar-header">
                <Typography className="label-text">{item.label}</Typography>
                <Typography className="bar-value">{item.value}</Typography>
              </Box>
              <Box className="progress-bar-container">
                <Box
                  className="progress-bar-fill"
                  style={{
                    width: `${(item.value / item.maxValue) * 100}%`,
                  }}
                ></Box>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
};

export default WalletIntegrationCard;
