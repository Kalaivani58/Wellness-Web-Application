import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, IconButton } from "@mui/material";
// import MoreVertIcon from "@mui/icons-material/MoreVert";
import booking from "../../../../../../../src/assets/media/gif/booking.gif";
import "./CardBookingOffersCard.scss";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface CardBookingOffersCardProps {
  branchId: number;
  serviceId?: number;
  month: number;
}

interface ClassMetric {
  name: string;
  withoutOffer: number;
  withOffer: number;
  color: string;
}

const OfferConversionRate: React.FC<{ rate: number }> = ({ rate }) => {
  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (rate / 100) * circumference;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 500;
    const stepTime = 10;
    const increment = rate / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= rate) {
        start = rate;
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
          <Typography className="progress-percentage">
            {displayValue}%
          </Typography>
        </Box>
      </Box>
      <Typography className="progress-label">Offer Conversion Rate</Typography>
    </Box>
  );
};

const CardBookingOffersCard: React.FC<CardBookingOffersCardProps> = ({
  branchId,
  serviceId,
  month,
}) => {
  const [totalOffersCreated, setTotalOffersCreated] = useState(0);
  const [activeOffers, setActiveOffers] = useState(0);
  const [expiredOffers, setExpiredOffers] = useState(0);
  const [offersApproved, setOffersApproved] = useState(0);
  const [offersRejected, setOffersRejected] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [classData, setClassData] = useState<ClassMetric[]>([]);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const maxVal = 250;
  const axisLabels = [50, 100, 150, 200, 250];

  useEffect(() => {
    if (!branchId || serviceId === undefined || !month) return;

    const query = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(`${API.GET_OFFERS_METRICS_BASE_API}?${query.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data) {
          const d = res.data;
          setTotalOffersCreated(d.total_created ?? 0);
          setActiveOffers(d.active ?? 0);
          setExpiredOffers(d.expired ?? 0);
          setOffersApproved(d.approved ?? 0);
          setOffersRejected(d.rejected ?? 0);
          setConversionRate(Math.round(d.conversion_rate ?? 0));
        } else {
          showAlert("No card booking data found.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch card booking offer metrics.", "error");
      });

    apiGet(`${API.GET_OFFERS_METRICS_CLASS_BOOKING}?${query.toString()}`)
      .then((res) => {
        if (
          res?.status?.code === 1000 &&
          Array.isArray(res.data?.service_category_stats)
        ) {
          const colors = [
            "#F87171",
            "#4ADE80",
            "#60A5FA",
            "#FBBF24",
            "#A78BFA",
            "#F472B6",
          ];

          const mappedData = res.data.service_category_stats.map(
            (item: any, i: number) => ({
              name: item.category_name,
              withOffer: item.with_offer,
              withoutOffer: item.without_offer,
              color: colors[i % colors.length],
            })
          );

          setClassData(mappedData);
        } else {
          showAlert("No class metrics found.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch class booking data.", "error");
      });
  }, [branchId, serviceId, month]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={0} className="card-booking-offers-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={booking} alt="Booking Icon" className="booking-icon" />
          </Box>
          <Typography className="card-title">Class Booking Offers</Typography>
           {/* <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>              may be used in the future */}   
        </Box>

        <Box className="card-body-content">
          <Box className="left-section">
            <Box className="metric-card full-width">
              <Typography className="metric-label">
                Total Offer Created
              </Typography>
              <Typography className="metric-value">
                {totalOffersCreated}
              </Typography>
            </Box>
            <Box className="metrics-grid">
              <Box className="metric-card">
                <Typography className="metric-label">Active Offers</Typography>
                <Typography className="metric-value">{activeOffers}</Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">Expired Offers</Typography>
                <Typography className="metric-value">
                  {expiredOffers}
                </Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">
                  Offers Approved
                </Typography>
                <Typography className="metric-value">
                  {offersApproved}
                </Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">
                  Offers Rejected
                </Typography>
                <Typography className="metric-value">
                  {offersRejected}
                </Typography>
              </Box>
            </Box>
            <OfferConversionRate rate={conversionRate} />
          </Box>

          <Box className="right-section scrollable-y">
            <Box className="chart-headers">
              <Typography className="chart-header-title">
                Without Offer
              </Typography>
              <Typography className="chart-header-title">With Offer</Typography>
            </Box>
            <Box className="butterfly-chart">
              <Box className="chart-bars left">
                <Box className="vertical-grid-lines">
                  {[...Array(5)].map((_, i) => (
                    <div key={`grid-left-${i}`} className="grid-line" />
                  ))}
                </Box>
                {classData.map((item) => (
                  <Box key={item.name} className="bar-container">
                    <Box
                      className="bar left-bar"
                      style={{
                        width: `${(item.withoutOffer / maxVal) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    ></Box>
                  </Box>
                ))}
              </Box>

              <Box className="chart-categories">
                {classData.map((item) => (
                  <Typography key={item.name} className="category-label">
                    {item.name}
                  </Typography>
                ))}
              </Box>

              <Box className="chart-bars right">
                <Box className="vertical-grid-lines">
                  {[...Array(5)].map((_, i) => (
                    <div key={`grid-right-${i}`} className="grid-line" />
                  ))}
                </Box>
                {classData.map((item) => (
                  <Box key={item.name} className="bar-container">
                    <Box
                      className="bar right-bar"
                      style={{
                        width: `${(item.withOffer / maxVal) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    ></Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box className="x-axis-labels-container">
              <Box className="x-axis-labels left">
                {axisLabels
                  .slice()
                  .reverse()
                  .map((label, index) => (
                    <Typography
                      key={`x-left-${index}`}
                      className="x-axis-label"
                    >
                      {label}
                    </Typography>
                  ))}
              </Box>
              <Box className="x-axis-labels center" />
              <Box className="x-axis-labels right">
                {axisLabels.map((label, index) => (
                  <Typography key={`x-right-${index}`} className="x-axis-label">
                    {label}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </>
  );
};

export default CardBookingOffersCard;
