import React, { useEffect, useState } from "react";
import { Box, Typography, Card, IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 
import "./PreSaleOffersCard.scss";
import presale from "../../../../../../../src/assets/media/gif/presales.gif";

const PreSaleOffersCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 120;
  const expiredOffers = 30;
  const offersApproved = 100;
  const offersRejected = 20;

  const totalOffersIssued = totalOffersCreated;
  const offersRedeemed = offersApproved;

  const conversionRateValue = (offersRedeemed / totalOffersIssued) * 100;

  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let current = 0;
    const duration = 600;
    const stepTime = 10;
    const increment = conversionRateValue / (duration / stepTime);

    const timer = setInterval(() => {
      current += increment;
      if (current >= conversionRateValue) {
        current = conversionRateValue;
        clearInterval(timer);
      }
      setAnimatedValue(Math.round(current));
    }, stepTime);

    return () => clearInterval(timer);
  }, [conversionRateValue]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRateValue / 100) * circumference;

  const chartData = [
    { label: "1 Month", withOffer: 60, withoutOffer: 40 },
    { label: "3 Months", withOffer: 80, withoutOffer: 20 },
    { label: "6 Months", withOffer: 75, withoutOffer: 25 },
    { label: "12 Months", withOffer: 50, withoutOffer: 50 },
  ];

  const SCALE_FACTOR = 1.5;

  return (
    <Card elevation={3} className="pre-sale-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img src={presale} alt="Pre-Sale Icon" className="presale-icon" />
        </Box>
        <Typography className="card-title">Pre-Sale Based Offers</Typography>

      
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
          <Box className="bar-chart-container">
            <Box className="y-axis-labels">
              {[200, 150, 100, 50, 0].map((val) => (
                <Typography key={val} className="y-axis-label">
                  {val}
                </Typography>
              ))}
            </Box>

            <Box className="grid-lines">
              {[...Array(5)].map((_, idx) => (
                <Box key={idx} className="grid-line"></Box>
              ))}
            </Box>

            <Box className="bar-chart">
              {chartData.map((data, idx) => (
                <Box key={idx} className="bar-group">
                  <Box
                    className="bar without-offers"
                    style={{
                      height: `${data.withoutOffer * SCALE_FACTOR}px`,
                    }}
                  />
                  <Box
                    className="bar with-offers"
                    style={{
                      height: `${data.withOffer * SCALE_FACTOR}px`,
                    }}
                  />
                  <Typography className="bar-label">{data.label}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="chart-legend">
            <Box className="legend-item">
              <Box className="legend-color with-offers" />
              <Typography>With Offers</Typography>
            </Box>
            <Box className="legend-item">
              <Box className="legend-color without-offers" />
              <Typography>Without Offers</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default PreSaleOffersCard;
