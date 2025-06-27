import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { Send, CheckCircleOutline } from "@mui/icons-material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackOverviewCard.scss";

const overviewData = {
  requested: 1000,
  received: 500,
  responseRate: 50,
};

const FeedbackOverviewCard = () => {
  const [viewMode, setViewMode] = useState<string>("#");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleMenuClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  if (loading) {
    return (
      <Card className="metric-card overview-card loading">
        <CircularProgress size={40} />
      </Card>
    );
  }

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="metric-card1 overview-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <ListAltIcon className="title-icon" />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Feedback Overview
              </Typography>
            </Box>
            <Box className="card-controls">
              <IconButton
                size="small"
                onClick={handleMenuClick}
                className="menu-button"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
              </Menu>
            </Box>
          </Box>
          <Box className="overview-content">
            <Box className="overview-metrics">
              <Box className="metric-item">
                <Box className="metric-item-header">
                  <Send sx={{ color: "#4285F4" }} />
                  <Typography className="metric-label">
                    Total Feedback Requested
                  </Typography>
                </Box>
                <Typography className="metric-value">
                  {overviewData.requested}
                </Typography>
              </Box>
              <Box className="metric-item">
                <Box className="metric-item-header">
                  <PersonOutlineIcon sx={{ color: "#FBBC05" }} />
                  <Typography className="metric-label">
                    Total Feedback Received
                  </Typography>
                </Box>
                <Typography className="metric-value">
                  {overviewData.received}
                </Typography>
              </Box>
            </Box>
            <Box className="overview-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {/* Background Arc - horseshoe shape with gap at top */}
                  <Pie
                    data={[{ value: 100 }]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={60}
                    fill="#E5E7EB"
                    startAngle={300}
                    endAngle={600}
                    isAnimationActive={false}
                    cornerRadius={6}
                  />
                  {/* Progress Arc - green part on the left */}
                  <Pie
                    data={[{ value: overviewData.responseRate }]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={60}
                    startAngle={600 - (overviewData.responseRate / 100) * 300}
                    endAngle={600}
                    isAnimationActive={false}
                    cornerRadius={6}
                  >
                    <Cell fill="#00C70A" stroke="none" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <Box className="chart-center-text">
                <Typography variant="caption">
                  Feedback
                </Typography>
                <Typography variant="caption" className="second-line">
                  Response Rate
                </Typography>
                <Typography variant="h6" className="response-rate">
                  {overviewData.responseRate}%
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default FeedbackOverviewCard;