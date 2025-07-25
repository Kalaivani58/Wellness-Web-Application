import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
} from "@mui/material";
import { IconButton } from "@mui/material";
import Renewal  from "../../../../../../../src/assets/media/gif/Renewal.gif";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 
import "./PTRenewalCard.scss";

const PTRenewalCard: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('W');


  const totalOffersCreated = 150;
  const activeOffers = 150;
  const expiredOffers = 100;
  const offersApproved = 100;
  const offersRejected = 100;


  const offerConversionRate = ((offersApproved / totalOffersCreated) * 100).toFixed(0);


  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(offerConversionRate);
    const duration = 600; 
    const stepTime = 10;
    const increment = end / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        start = end;
        clearInterval(timer);
      }
      setAnimatedValue(parseFloat(start.toFixed(0)));
    }, stepTime);

    return () => clearInterval(timer);
  }, [offerConversionRate]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (parseFloat(offerConversionRate) / 100) * circumference;


  const ptRenewalData = [
    { name: "Transformation", withOffer: 80, withoutOffer: 100 },
    { name: "Fat Loss", withOffer: 60, withoutOffer: 80 },
    { name: "Muscle Building", withOffer: 40, withoutOffer: 50 },
  ];
  const maxBarValue = 150;

  return (
    <Paper elevation={2} className="pt-renewal-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img
            src={Renewal}
            alt="Renewal Icon"
            className="Renewal-icon"
          />
        </Box>
        <Typography className="card-title">
          PT Renewal Offers
        </Typography>

      
        <IconButton className="more-options-button" size="small">
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box className="card-body-content">
    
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
              <Typography className="metric-label">Offers Approve</Typography>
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
                <Typography className="progress-percentage">
                  {animatedValue}%
                </Typography>
              </Box>
            </Box>
            <Box className="progress-label">
              <Typography className="progress-text">
                Offer Conversion Rate
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box className="right-section">
          <Box className="chart-top-row">
            <Box className="chart-top-labels">
              <Typography className="label-pt-name">PT Name</Typography>
              <Typography className="label-without-offer">Without Offer</Typography>
              <Typography className="label-with-offer">With Offer</Typography>
            </Box>
            <Box className="time-filters">
              <Button size="small" className={`filter-button ${activeFilter === 'D' ? 'active' : ''}`} onClick={() => setActiveFilter('D')}>D</Button>
              <Button size="small" className={`filter-button ${activeFilter === 'W' ? 'active' : ''}`} onClick={() => setActiveFilter('W')}>W</Button>
              <Button size="small" className={`filter-button ${activeFilter === '1M' ? 'active' : ''}`} onClick={() => setActiveFilter('1M')}>1M</Button>
              <Button size="small" className={`filter-button ${activeFilter === '3M' ? 'active' : ''}`} onClick={() => setActiveFilter('3M')}>3M</Button>
            </Box>
          </Box>

          <Box className="horizontal-bar-chart">
            <Box className="vertical-grid-lines">
              {[-150, -100, -50, 0, 50, 100, 150].map((val, index) => (
                <div
                  key={`grid-line-${index}`}
                  className="grid-line"
                  style={{
                    left: `${((val + maxBarValue) / (maxBarValue * 2)) * 100}%`,
                  }}
                />
              ))}
            </Box>

            {ptRenewalData.map((item, index) => (
              <Box key={index} className="bar-row">
                <Typography className="row-label">{item.name}</Typography>
                <Box className="bars-container">
                  <Box
                    className="bar without-offer-bar"
                    style={{ width: `${(item.withoutOffer / maxBarValue) * 50}%` }}
                  />
                  <Box
                    className="bar with-offer-bar"
                    style={{ width: `${(item.withOffer / maxBarValue) * 50}%` }}
                  />
                </Box>
              </Box>
            ))}

            <Box className="x-axis-horizontal">
              {[-150, -100, -50, 0, 50, 100, 150].map((val) => (
                <Typography key={val} className="x-axis-tick">
                  {val}
                </Typography>
              ))}
            </Box>
          </Box>

          <Box className="chart-legend">
            <Box className="legend-item">
              <Box className="legend-color without-offer-color" />
              <Typography>Without Offer</Typography>
            </Box>
            <Box className="legend-item">
              <Box className="legend-color with-offer-color" />
              <Typography>With Offer</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default PTRenewalCard;
