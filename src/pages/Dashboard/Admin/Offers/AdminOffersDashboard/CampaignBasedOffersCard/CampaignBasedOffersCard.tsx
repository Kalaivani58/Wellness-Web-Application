import React, { useEffect, useState } from "react";
import { Box, Typography, Paper } from "@mui/material";
//import MoreVertIcon from "@mui/icons-material/MoreVert";
import Campaign from "../../../../../../../src/assets/media/gif/Campaign.gif";
import "./CampaignBasedOffersCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface CampaignBasedOffersCardProps {
  branchId: number;
  serviceId?: number;
  month?: number;
}

const CampaignBasedOffersCard: React.FC<CampaignBasedOffersCardProps> = ({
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

  const campaignData = [
    { name: "DIWALI10", reach: 200, redemptions: 80 },
    { name: "FESTIVE25", reach: 300, redemptions: 150 },
    { name: "WELCOME10", reach: 120, redemptions: 60 },
    { name: "PONGAL05", reach: 250, redemptions: 120 },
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
          showAlert("No campaign data found.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch campaign metrics.", "error");
      });
  }, [branchId, serviceId, month]);

  const radius = 20;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const maxValue = 350;
  const maxChartHeightPx = 220;
  const yAxisLabels = [0, 100, 200, 300];

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={3} className="campaign-offers-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={Campaign} alt="Campaign Icon" className="Campaign-icon" />
          </Box>
          <Typography className="card-title">Campaign Based Offers</Typography>
          {/* <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>              may be used in the future */}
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
            <Box className="bar-chart-container">
              <Box className="y-axis">
                {yAxisLabels
                  .slice()
                  .reverse()
                  .map((label, index) => (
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
                          height: `${
                            (data.reach / maxValue) * maxChartHeightPx
                          }px`,
                        }}
                      />
                      <Box
                        className="bar redemptions-bar"
                        style={{
                          height: `${
                            (data.redemptions / maxValue) * maxChartHeightPx
                          }px`,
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
    </>
  );
};

export default CampaignBasedOffersCard;
