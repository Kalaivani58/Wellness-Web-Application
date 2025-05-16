import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./LostCustomerCard.scss";

interface LostData {
  totalLost: number;
  averageAgeing: number;
  totalRevenueLost: number;
  timeBuckets: {
    "30": number;
    "60": number;
    "90": number;
    ">90": number;
  };
}

interface ApiResponse {
  data: LostData;
  status: {
    code: number;
    message: string;
  };
}

const LostCustomerCard: React.FC = () => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTimeBucket, setSelectedTimeBucket] = useState<string | null>(null);
  const [lostData, setLostData] = useState<LostData>({
    totalLost: 0,
    averageAgeing: 0,
    totalRevenueLost: 0,
    timeBuckets: {
      "30": 0,
      "60": 0,
      "90": 0,
      ">90": 0
    }
  });
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "info" | "success" | "warning">("error");

  const showAlert = (message: string, severity: "error" | "info" | "success" | "warning") => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    const fetchLostData = () => {
      setLoading(true);
      
      apiGet(API.LOST_LEADS_SUMMARY)
        .then((response: ApiResponse) => {
          const statusCode = response?.status?.code;
          const message = response?.status?.message;
          
          if (statusCode === 1000) {
            setLostData(response?.data);
          } else {
            showAlert(message || "Failed to fetch data", "error");
          }
          setLoading(false);
        })
        .catch(() => {
          showAlert("Error fetching lost customer data. Please try again.", "error");
          setLoading(false);
        });
    };

    fetchLostData();
  }, []);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleChange = (_event: React.MouseEvent<HTMLElement>, newValue: string | null) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = () => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const handleBarClick = (bucket: string) => {
    setSelectedTimeBucket(bucket === selectedTimeBucket ? null : bucket);
  };

  const calculateBarHeight = (count: number) => {
    const maxCount = Math.max(...Object.values(lostData.timeBuckets));
    return maxCount > 0 ? (count / maxCount) * 100 : 0;
  };

  if (loading) {
    return (
      <Card className="lost-customer-card">
        <Box className="loading-container">
          <CircularProgress size={40} />
        </Box>
      </Card>
    );
  }

  return (
    <Card className="lost-customer-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      
      <Box 
        className="message-indicator"
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
      >
        {showMessageIcon && (
          <MessageIcon className="message-icon" />
        )}
      </Box>

      <CardContent className="card-content">
        <Box className="header">
          <Box className="title-container">
            <Box className="icon-container">
              <PersonOffIcon className="person-off-icon" />
            </Box>
            <Typography variant="subtitle1" className="title black-title">
              Total Lost Customer
            </Typography>
          </Box>

          <Box className="controls">
            <ToggleButtonGroup
              exclusive
              size="small"
              value={showPercentage ? "%" : "#"}
              onChange={handleToggleChange}
              className="toggle-button-group"
            >
              <ToggleButton value="#" aria-label="numbers">
                #
              </ToggleButton>
              <ToggleButton value="%" aria-label="percentage">
                %
              </ToggleButton>
            </ToggleButtonGroup>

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

        <Box className="stats-summary">
          <Box className="stats-item">
            <Typography
              variant="body2"
              className="stats-label"
            >
              Total Lost:
            </Typography>
            <Typography
              variant="body1"
              className="stats-value"
            >
              <CountUp
                end={lostData.totalLost}
                duration={1.5}
                separator=","
              />
            </Typography>
          </Box>
          
          <Box className="stats-item-right">
            <Typography
              variant="body2"
              className="stats-label"
            >
              Average Ageing
            </Typography>
            <Typography
              variant="body1"
              className="stats-value-green"
            >
              {lostData.averageAgeing}
            </Typography>
          </Box>
        </Box>

        <Box className="visualization-container">
          <Box className="bar-chart">
            {Object.entries(lostData.timeBuckets).map(([bucket, count]) => (
              <Box
                key={bucket}
                onClick={() => handleBarClick(bucket)}
                className={`bar-container ${selectedTimeBucket && selectedTimeBucket !== bucket ? 'faded' : ''}`}
              >
                <Typography
                  variant="caption"
                  className={`bar-value ${selectedTimeBucket === bucket ? 'selected' : ''}`}
                >
                  {showPercentage 
                    ? `${Math.round((count / lostData.totalLost) * 100)}%` 
                    : count}
                </Typography>
                <Box
                  className="bar"
                  style={{ height: `${Math.max(10, calculateBarHeight(count))}%` }}
                ></Box>
                <Typography
                  variant="caption"
                  className="bar-label"
                >
                  {bucket} Days
                </Typography>
              </Box>
            ))}
          </Box>

          <Box className="revenue-text">
            <Typography 
              variant="body2" 
              className="revenue-label"
            >
              Revenue Lost Total
            </Typography>
            <Typography 
              variant="h6" 
              className="revenue-value"
            >
              ₹{lostData.totalRevenueLost}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LostCustomerCard;