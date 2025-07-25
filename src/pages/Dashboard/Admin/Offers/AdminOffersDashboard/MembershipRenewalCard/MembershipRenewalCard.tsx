import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; // 3 dots icon

import "./MembershipRenewalCard.scss";
import membership from "../../../../../../../src/assets/media/gif/membership.gif";

const MembershipRenewalCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 150;
  const expiredOffers = 100;
  const offersApproved = 100;
  const offersRejected = 100;

  const totalOffersIssued = totalOffersCreated;
  const offersRedeemed = offersApproved;

  const conversionRate = Math.round(
    (offersRedeemed / totalOffersIssued) * 100
  );

  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = conversionRate;
    const duration = 600;
    const increment = end / (duration / 10);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        start = end;
        clearInterval(timer);
      }
      setAnimatedValue(Math.round(start));
    }, 10);

    return () => clearInterval(timer);
  }, [conversionRate]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const CHART_HEIGHT_PX = 200;
  const MAX_Y_AXIS_VALUE = 500;
  const scaleFactor = CHART_HEIGHT_PX / MAX_Y_AXIS_VALUE;

  return (
    <Paper elevation={2} className="membership-renewal-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img
            src={membership}
            alt="Membership Icon"
            className="membership-icon"
          />
        </Box>
        <Typography className="card-title">
          Membership Renewal Card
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
              <Typography className="y-axis-label">0</Typography>
              <Typography className="y-axis-label">100</Typography>
              <Typography className="y-axis-label">200</Typography>
              <Typography className="y-axis-label">300</Typography>
              <Typography className="y-axis-label">400</Typography>
              <Typography className="y-axis-label">500</Typography>
            </Box>

            <Box className="bar-chart">
              {[
                { label: "1 Month", withOffer: 360, withoutOffer: 130 },
                { label: "3 Months", withOffer: 200, withoutOffer: 120 },
                { label: "6 Months", withOffer: 280, withoutOffer: 130 },
                { label: "12 Months", withOffer: 120, withoutOffer: 120 },
              ].map((data, idx) => (
                <Box key={idx} className="bar-group">
                  <Box
                    className="bar without-offers"
                    style={{
                      height: `${data.withoutOffer * scaleFactor}px`,
                    }}
                  />
                  <Box
                    className="bar with-offers"
                    style={{
                      height: `${data.withOffer * scaleFactor}px`,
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
    </Paper>
  );
};

export default MembershipRenewalCard;
