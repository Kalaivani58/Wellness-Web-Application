import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  IconButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert"; // ✅ 3 dots icon
import booking from "../../../../../../../src/assets/media/gif/booking.gif";
import "./CardBookingOffersCard.scss";

const OfferConversionRate: React.FC<{ rate: number }> = ({ rate }) => {
  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset =
    circumference - (rate / 100) * circumference;

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = rate;
    const duration = 500;
    const stepTime = 10;
    const increment = end / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        start = end;
        clearInterval(timer);
      }
      setDisplayValue(Math.round(start));
    }, stepTime);

    return () => clearInterval(timer);
  }, [rate]);

  return (
    <Box className="offer-conversion-container">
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
          <Typography className="progress-percentage">{displayValue}%</Typography>
        </Box>
      </Box>
      <Typography className="progress-label">Offer Conversion Rate</Typography>
    </Box>
  );
};

const CardBookingOffersCard: React.FC = () => {
  const totalOffersCreated = 150;
  const activeOffers = 150;
  const expiredOffers = 100;
  const offersApproved = 100;
  const offersRejected = 100;

  const conversionRate = ((offersApproved / totalOffersCreated) * 100).toFixed(0);

  const classData = [
    { name: "Zumba", withoutOffer: 220, withOffer: 180, color: "#F87171" },
    { name: "Yoga", withoutOffer: 150, withOffer: 170, color: "#4ADE80" },
    { name: "Dance Fitness", withoutOffer: 180, withOffer: 200, color: "#60A5FA" },
    { name: "Pilates", withoutOffer: 80, withOffer: 90, color: "#FBBF24" },
  ];
  const maxVal = 250;
  const axisLabels = [50, 100, 150, 200, 250];

  return (
    <Paper elevation={0} className="card-booking-offers-card">
      <Box className="card-header">
        <Box className="icon-container">
          <img src={booking} alt="Booking Icon" className="booking-icon" />
        </Box>
        <Typography className="card-title">
          Class Booking Offers
        </Typography>
        {/* ✅ Added 3 dots menu here */}
        <IconButton className="header-menu-button" size="small">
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
              <Typography className="metric-label">Offers Approved</Typography>
              <Typography className="metric-value">{offersApproved}</Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Offers Rejected</Typography>
              <Typography className="metric-value">{offersRejected}</Typography>
            </Box>
          </Box>

          <OfferConversionRate rate={parseFloat(conversionRate)} />
        </Box>

        <Box className="right-section">
          <Box className="chart-headers">
            <Typography className="chart-header-title">Without Offer</Typography>
            <Typography className="chart-header-title">With Offer</Typography>
          </Box>
          <Box className="butterfly-chart">
            <Box className="chart-bars left">
              <Box className="vertical-grid-lines">
                {[...Array(5)].map((_, i) => (
                  <div key={`grid-left-${i}`} className="grid-line" />
                ))}
              </Box>
              {classData.map(item => (
                <Box key={item.name} className="bar-container">
                  <Box
                    className="bar left-bar"
                    style={{
                      width: `${(item.withoutOffer / maxVal) * 100}%`,
                      backgroundColor: item.color
                    }}
                  ></Box>
                </Box>
              ))}
            </Box>

            <Box className="chart-categories">
              {classData.map(item => (
                <Typography key={item.name} className="category-label">{item.name}</Typography>
              ))}
            </Box>

            <Box className="chart-bars right">
              <Box className="vertical-grid-lines">
                {[...Array(5)].map((_, i) => (
                  <div key={`grid-right-${i}`} className="grid-line" />
                ))}
              </Box>
              {classData.map(item => (
                <Box key={item.name} className="bar-container">
                  <Box
                    className="bar right-bar"
                    style={{
                      width: `${(item.withOffer / maxVal) * 100}%`,
                      backgroundColor: item.color
                    }}
                  ></Box>
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="x-axis-labels-container">
            <Box className="x-axis-labels left">
              {axisLabels.slice().reverse().map((label, index) => (
                <Typography key={`x-left-${index}`} className="x-axis-label">{label}</Typography>
              ))}
            </Box>
            <Box className="x-axis-labels center" />
            <Box className="x-axis-labels right">
              {axisLabels.map((label, index) => (
                <Typography key={`x-right-${index}`} className="x-axis-label">{label}</Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default CardBookingOffersCard;
