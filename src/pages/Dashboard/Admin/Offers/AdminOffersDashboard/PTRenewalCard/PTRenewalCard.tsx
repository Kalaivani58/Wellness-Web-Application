import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  CircularProgress,
} from "@mui/material";
import Renewal from "../../../../../../../src/assets/media/gif/Renewal.gif";
//import MoreVertIcon from "@mui/icons-material/MoreVert";
import "./PTRenewalCard.scss";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface PTRenewalCardProps {
  branchId: number;
  serviceId: number;
  month: number;
}

const PTRenewalCard: React.FC<PTRenewalCardProps> = ({
  branchId,
  serviceId,
  month,
}) => {
  const [activeFilter, setActiveFilter] = useState("W");
  const [loading, setLoading] = useState(false);

  const [totalOffersCreated, setTotalOffersCreated] = useState(0);
  const [activeOffers, setActiveOffers] = useState(0);
  const [expiredOffers, setExpiredOffers] = useState(0);
  const [offersApproved, setOffersApproved] = useState(0);
  const [offersRejected, setOffersRejected] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [animatedValue, setAnimatedValue] = useState(0);

  const [ptRenewalData, setPTRenewalData] = useState<any[]>([]);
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

  const maxBarValue = 150;
  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(`${API.GET_OFFERS_METRICS_BASE_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data) {
          const data = res.data;
          setTotalOffersCreated(data.total_created || 0);
          setActiveOffers(data.active || 0);
          setExpiredOffers(data.expired || 0);
          setOffersApproved(data.approved || 0);
          setOffersRejected(data.rejected || 0);
          setConversionRate(data.conversion_rate || 0);
        } else {
          showAlert("Failed to load PT renewal metrics.", "error");
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching PT renewal metrics.", "error");
      });
  }, [branchId, serviceId, month]);

  useEffect(() => {
    let start = 0;
    const end = conversionRate;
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
  }, [conversionRate]);

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

    setLoading(true);

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
      filter: activeFilter,
    });
    apiGet(`${API.GET_OFFERS_METRICS_PT_RENEWAL}?${queryParams.toString()}`)
      .then((res) => {
        if (
          res?.status?.code === 1000 &&
          Array.isArray(res.data?.service_category_stats)
        ) {
          if (res.data.service_category_stats.length === 0) {
            showAlert("No data available for the selected filter.", "info");
          }
          setPTRenewalData(res.data.service_category_stats);
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch PT Renewal data.",
            "error"
          );
          setPTRenewalData([]);
        }
      })
      .catch((err) => {
        console.error("API Error:", err);
        showAlert("An error occurred while fetching PT Renewal data.", "error");
        setPTRenewalData([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [branchId, serviceId, month, activeFilter]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={2} className="pt-renewal-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={Renewal} alt="Renewal Icon" className="Renewal-icon" />
          </Box>
          <Typography className="card-title">PT Renewal Offers</Typography>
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
                <Typography className="label-without-offer">
                  Without Offer
                </Typography>
                <Typography className="label-with-offer">With Offer</Typography>
              </Box>
              <Box className="time-filters">
                {["D", "W", "M"].map((key) => (
                  <Button
                    key={key}
                    size="small"
                    className={`filter-button ${
                      activeFilter === key ? "active" : ""
                    }`}
                    onClick={() => setActiveFilter(key)}
                  >
                    {key}
                  </Button>
                ))}
              </Box>
            </Box>

            <Box className="horizontal-bar-chart-wrapper">
              {loading ? (
                <Box className="loading-container">
                  <CircularProgress size={30} />
                </Box>
              ) : (
                <Box className="horizontal-bar-chart">
                  <Box className="vertical-grid-lines">
                    {[-150, -100, -50, 0, 50, 100, 150].map((val, index) => (
                      <div
                        key={`grid-line-${index}`}
                        className="grid-line"
                        style={{
                          left: `${
                            ((val + maxBarValue) / (maxBarValue * 2)) * 100
                          }%`,
                        }}
                      />
                    ))}
                  </Box>

                  {ptRenewalData.map((item, index) => (
                    <Box key={index} className="bar-row">
                      <Typography className="row-label">
                        {item.category_name}
                      </Typography>
                      <Box className="bars-container">
                        <Box
                          className="bar without-offer-bar"
                          style={{
                            width: `${
                              (item.without_offer / maxBarValue) * 50
                            }%`,
                          }}
                        />
                        <Box
                          className="bar with-offer-bar"
                          style={{
                            width: `${(item.with_offer / maxBarValue) * 50}%`,
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}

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
    </>
  );
};

export default PTRenewalCard;
