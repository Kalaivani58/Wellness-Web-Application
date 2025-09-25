import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, IconButton } from "@mui/material";
//import MoreVertIcon from "@mui/icons-material/MoreVert";
import feedback from "../../../../../../../src/assets/media/gif/feedback.gif";
import survey from "../../../../../../../src/assets/media/gif/survey.gif";
import "./FeedbackSurveyMetricsCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface FeedbackSurveyMetricsCardProps {
  branchId: number;
  feedbackServiceId?: number;
  surveyServiceId?: number;
  month?: number;
}

const ProgressCircle: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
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
        <Typography className="progress-percentage">{percentage}%</Typography>
      </Box>
    </Box>
  );
};

const FeedbackSurveyMetricsCard: React.FC<FeedbackSurveyMetricsCardProps> = ({
  branchId,
  feedbackServiceId,
  surveyServiceId,
  month,
}) => {
  const [feedbackStats, setFeedbackStats] = useState({
    total: 0,
    active: 0,
    expired: 0,
    approved: 0,
    rejected: 0,
    rate: 0,
  });

  const [surveyStats, setSurveyStats] = useState({
    total: 0,
    active: 0,
    expired: 0,
    approved: 0,
    rejected: 0,
    rate: 0,
  });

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

  const fetchOfferStats = (
    offerType: string,
    serviceId: number | undefined,
    setStats: Function
  ) => {
    if (!branchId || !serviceId || !month) return;

    const query = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
      offerType,
    });

    apiGet(`${API.GET_OFFERS_METRICS_BASE_API}?${query.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data) {
          const d = res.data;
          setStats({
            total: d.total_created ?? 0,
            active: d.active ?? 0,
            expired: d.expired ?? 0,
            approved: d.approved ?? 0,
            rejected: d.rejected ?? 0,
            rate: Math.round(d.conversion_rate ?? 0),
          });
        } else {
          showAlert(`No ${offerType} data found.`, "error");
        }
      })
      .catch(() => {
        showAlert(`Failed to fetch ${offerType} metrics.`, "error");
      });
  };

  useEffect(() => {
    fetchOfferStats("feedback", feedbackServiceId, setFeedbackStats);
    fetchOfferStats("survey", surveyServiceId, setSurveyStats);
  }, [branchId, feedbackServiceId, surveyServiceId, month]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={3} className="feedback-survey-card">
        <Box className="section left-section">
          <Box className="card-header">
            <Box className="icon-container">
              <img
                src={feedback}
                alt="Feedback Icon"
                className="feedbacksurvey-icon"
              />
            </Box>
            <Typography className="card-title">Feedback Offers</Typography>
          </Box>

          <Box className="metrics-grid">
            <Box className="metric-card full-width">
              <Typography className="metric-label">
                Total Offer Created
              </Typography>
              <Typography className="metric-value">
                {feedbackStats.total}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Active Offers</Typography>
              <Typography className="metric-value">
                {feedbackStats.active}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Expired Offers</Typography>
              <Typography className="metric-value">
                {feedbackStats.expired}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Offers Approved</Typography>
              <Typography className="metric-value">
                {feedbackStats.approved}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Offers Rejected</Typography>
              <Typography className="metric-value">
                {feedbackStats.rejected}
              </Typography>
            </Box>
          </Box>

          <Box className="conversion-rate">
            <ProgressCircle percentage={feedbackStats.rate} />
            <Typography className="progress-label">
              Offer Conversion Rate
            </Typography>
          </Box>
        </Box>

        <Box className="divider" />

        <Box className="section right-section">
          <Box className="card-header">
            <Box className="icon-container">
              <img
                src={survey}
                alt="Survey Icon"
                className="feedbacksurvey-icon"
              />
            </Box>
            <Typography className="card-title">Survey Offers</Typography>
            {/* <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>              may be used in the future */}
          </Box>

          <Box className="metrics-grid">
            <Box className="metric-card full-width">
              <Typography className="metric-label">
                Total Offer Created
              </Typography>
              <Typography className="metric-value">
                {surveyStats.total}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Active Offers</Typography>
              <Typography className="metric-value">
                {surveyStats.active}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Expired Offers</Typography>
              <Typography className="metric-value">
                {surveyStats.expired}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Offers Approved</Typography>
              <Typography className="metric-value">
                {surveyStats.approved}
              </Typography>
            </Box>
            <Box className="metric-card">
              <Typography className="metric-label">Offers Rejected</Typography>
              <Typography className="metric-value">
                {surveyStats.rejected}
              </Typography>
            </Box>
          </Box>

          <Box className="conversion-rate">
            <ProgressCircle percentage={surveyStats.rate} />
            <Typography className="progress-label">
              Offer Conversion Rate
            </Typography>
          </Box>
        </Box>
      </Paper>
    </>
  );
};

export default FeedbackSurveyMetricsCard;
