import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Button } from "@mui/material";
import { IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; 

import "./PTSubscriptionOffersCard.scss";
import subcription from "../../../../../../../src/assets/media/gif/subcription.gif";

const PTSubscriptionOffersCard: React.FC = () => {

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

  const CHART_WIDTH_PX = 280;
  const CHART_HEIGHT_PX = 200;
  const MAX_Y_AXIS_VALUE = 500;

  const offerDrivenData = [80, 150, 220, 280, 350];
  const nonOfferData = [160, 250, 300, 400, 480];

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const generatePolylinePoints = (data: number[]) => {
    return data
      .map((value, idx) => {
        const x = ((idx + 0.5) / data.length) * CHART_WIDTH_PX;
        const y = CHART_HEIGHT_PX - (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
        return `${x},${y}`;
      })
      .join(" ");
  };

  const generateShadedAreaPath = () => {
    let pathD = `M ${((0 + 0.5) / offerDrivenData.length) * CHART_WIDTH_PX},${
      CHART_HEIGHT_PX -
      (offerDrivenData[0] / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
    }`;

    offerDrivenData.forEach((value, idx) => {
      const x = ((idx + 0.5) / offerDrivenData.length) * CHART_WIDTH_PX;
      const y =
        CHART_HEIGHT_PX - (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
      pathD += ` L ${x},${y}`;
    });

    for (let idx = nonOfferData.length - 1; idx >= 0; idx--) {
      const value = nonOfferData[idx];
      const x = ((idx + 0.5) / nonOfferData.length) * CHART_WIDTH_PX;
      const y =
        CHART_HEIGHT_PX - (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
      pathD += ` L ${x},${y}`;
    }

    pathD += ` Z`;
    return pathD;
  };

  const [activeFilter, setActiveFilter] = useState("W");

  return (
    <Paper elevation={2} className="pt-subscription-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img
            src={subcription}
            alt="Subscription Icon"
            className="subcription-icon"
          />
        </Box>
        <Typography className="card-title">PT Subscription Offers</Typography>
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
              <Typography className="progress-text">Offer Conversion Rate</Typography>
            </Box>
          </Box>
        </Box>

    
        <Box className="right-section">
          <Box className="chart-header">
            <Box className="time-filters">
              <Button
                size="small"
                className={`filter-button ${
                  activeFilter === "D" ? "active" : ""
                }`}
                onClick={() => setActiveFilter("D")}
              >
                D
              </Button>
              <Button
                size="small"
                className={`filter-button ${
                  activeFilter === "W" ? "active" : ""
                }`}
                onClick={() => setActiveFilter("W")}
              >
                W
              </Button>
              <Button
                size="small"
                className={`filter-button ${
                  activeFilter === "1M" ? "active" : ""
                }`}
                onClick={() => setActiveFilter("1M")}
              >
                1M
              </Button>
              <Button
                size="small"
                className={`filter-button ${
                  activeFilter === "3M" ? "active" : ""
                }`}
                onClick={() => setActiveFilter("3M")}
              >
                3M
              </Button>
            </Box>
          </Box>

          <Box className="line-chart-container">
            <Box className="y-axis-labels">
              {[500, 400, 300, 200, 100, 0].map((value) => (
                <Typography key={value} className="y-axis-label">
                  {value}
                </Typography>
              ))}
            </Box>
            <Box className="chart-area">
              <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${CHART_WIDTH_PX} ${CHART_HEIGHT_PX}`}
                preserveAspectRatio="none"
              >
                {[0, 100, 200, 300, 400, 500].map((value, index) => (
                  <line
                    key={`h-grid-${index}`}
                    x1="0"
                    y1={
                      CHART_HEIGHT_PX -
                      (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
                    }
                    x2={CHART_WIDTH_PX}
                    y2={
                      CHART_HEIGHT_PX -
                      (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
                    }
                    className="grid-line-svg horizontal"
                  />
                ))}
                {["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"].map(
                  (_, index) => (
                    <line
                      key={`v-grid-${index}`}
                      x1={((index + 0.5) / 5) * CHART_WIDTH_PX}
                      y1="0"
                      x2={((index + 0.5) / 5) * CHART_WIDTH_PX}
                      y2={CHART_HEIGHT_PX}
                      className="grid-line-svg vertical"
                    />
                  )
                )}

                <path d={generateShadedAreaPath()} className="shaded-area" />

                <polyline
                  points={generatePolylinePoints(offerDrivenData)}
                  className="line offer-driven-line"
                />
                <polyline
                  points={generatePolylinePoints(nonOfferData)}
                  className="line non-offer-line"
                />

                {offerDrivenData.map((value, idx) => (
                  <circle
                    key={`offer-circle-${idx}`}
                    cx={((idx + 0.5) / 5) * CHART_WIDTH_PX}
                    cy={
                      CHART_HEIGHT_PX -
                      (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
                    }
                    r="3"
                    className="data-point-circle offer-driven-color"
                  />
                ))}
                {nonOfferData.map((value, idx) => (
                  <circle
                    key={`non-offer-circle-${idx}`}
                    cx={((idx + 0.5) / 5) * CHART_WIDTH_PX}
                    cy={
                      CHART_HEIGHT_PX -
                      (value / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
                    }
                    r="3"
                    className="data-point-circle non-offer-color"
                  />
                ))}
              </svg>
            </Box>
            <Box className="x-axis-labels">
              <Typography className="x-axis-label">Week 1</Typography>
              <Typography className="x-axis-label">Week 2</Typography>
              <Typography className="x-axis-label">Week 3</Typography>
              <Typography className="x-axis-label">Week 4</Typography>
              <Typography className="x-axis-label">Week 5</Typography>
            </Box>
          </Box>

          <Box className="chart-legend">
            <Box className="legend-item">
              <Box className="legend-color offer-driven-color" />
              <Typography>Offer-driven</Typography>
            </Box>
            <Box className="legend-item">
              <Box className="legend-color non-offer-color" />
              <Typography>Non-offer</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default PTSubscriptionOffersCard;
