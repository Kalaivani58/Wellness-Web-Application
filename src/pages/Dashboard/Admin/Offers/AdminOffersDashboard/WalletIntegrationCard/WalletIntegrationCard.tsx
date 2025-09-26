import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import wallet from "../../../../../../../src/assets/media/gif/wallet.gif";
import "./WalletIntegrationCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface WalletIntegrationCardProps {
  branchId: number;
  serviceId?: number;
  month?: number;
}

const WalletIntegrationCard: React.FC<WalletIntegrationCardProps> = ({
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

  const progressData = [
    { label: "Pre-Sale", value: 200, maxValue: 800 },
    { label: "Membership Renewal", value: 700, maxValue: 800 },
    { label: "PT Session", value: 100, maxValue: 800 },
    { label: "PT Renewal", value: 200, maxValue: 800 },
  ];

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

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
          showAlert("No wallet data found.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch wallet metrics.", "error");
      });
  }, [branchId, serviceId, month]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={3} className="wallet-integration-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={wallet} alt="Wallet Icon" className="wallet-icon" />
          </Box>
          <Typography className="card-title">Wallet Integration</Typography>
          <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box className="card-body">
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
                    {conversionRate}%
                  </Typography>
                </Box>
              </Box>
              <Typography className="progress-label">
                Offer Conversion Rate
              </Typography>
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
    </>
  );
};

export default WalletIntegrationCard;
