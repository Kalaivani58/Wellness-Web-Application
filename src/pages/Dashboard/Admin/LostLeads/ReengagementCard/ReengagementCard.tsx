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
import RecycleIcon from "@mui/icons-material/Recycling";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CallIcon from "@mui/icons-material/Call";
import EmailIcon from "@mui/icons-material/Email";
import ChatIcon from "@mui/icons-material/Chat";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./ReEngagementCard.scss";

const channelColors = {
  whatsapp: "#25D366",
  call: "#2979ff",
  email: "#FF5252",
  message: "#9C27B0"
};

const ReEngagementItemsCard = () => {
  const [showPercentage, setShowPercentage] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [engagementData, setEngagementData] = useState({
    target: 0,
    totalAttempts: 0,
    overallERR: 0,
    channels: []
  });
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState("error");

  const showAlert = (message, severity) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    const fetchEngagementData = () => {
      setLoading(true);
      
      apiGet(API.GET_ENGAGEMENT_METRICS_API)
        .then((response) => {
          const statusCode = response?.status?.code;
          const message = response?.status?.message;
          
          if (statusCode === 1000) {
            setEngagementData(response?.data);
          } else {
            showAlert(message || "Failed to fetch data", "error");
          }
          setLoading(false);
        })
        .catch(() => {
          showAlert("Error fetching engagement metrics data. Please try again.", "error");
          setLoading(false);
        });
    };

    fetchEngagementData();
  }, []);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleChange = (_event, newValue) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = () => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const handleBarClick = (channel) => {
    setSelectedChannel(channel === selectedChannel ? null : channel);
  };

  const getChannelIcon = (channel) => {
    switch (channel) {
      case "whatsapp":
        return <WhatsAppIcon fontSize="small" style={{ color: channelColors[channel] }} />;
      case "call":
        return <CallIcon fontSize="small" style={{ color: channelColors[channel] }} />;
      case "email":
        return <EmailIcon fontSize="small" style={{ color: channelColors[channel] }} />;
      case "message":
        return <ChatIcon fontSize="small" style={{ color: channelColors[channel] }} />;
      default:
        return null;
    }
  };

  const calculateBarWidth = (attempts) => {
    const maxAttempts = Math.max(...engagementData.channels.map(c => c.attempts));
    return (attempts / maxAttempts) * 100;
  };

  const getDisplayedERR = () => {
    if (selectedChannel) {
      const channelData = engagementData.channels.find(c => c.channel === selectedChannel);
      return channelData ? channelData.err : engagementData.overallERR;
    }
    return engagementData.overallERR;
  };

  // Get the raw ERR value without percentage symbol
  const getFormattedERR = () => {
    const errValue = getDisplayedERR();
    return showPercentage ? `${errValue}%` : errValue.toString();
  };

  if (loading) {
    return (
      <Card className="re-engagement-card loading">
        <CircularProgress size={40} />
      </Card>
    );
  }

  return (
    <Card className="re-engagement-card">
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
        <Box className="card-header">
          <Box className="card-title">
            <Box className="icon-container">
              <RecycleIcon className="recycle-icon" />
            </Box>
            <Typography variant="subtitle1" className="title-text">
              Re-Engagement Items
            </Typography>
          </Box>

          <Box className="card-controls">
            <ToggleButtonGroup
              exclusive
              size="small"
              value={showPercentage ? "%" : "#"}
              onChange={handleToggleChange}
              className="toggle-group"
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

        <Box className="metric-container">
          <Box className="metric-box">
            <Typography
              variant="body2"
              color="text.secondary"
              className="metric-label"
            >
              Total Re-engagement Attempts:
            </Typography>
            <Typography
              variant="body1"
              className="metric-value"
            >
              <CountUp
                end={engagementData.totalAttempts}
                duration={1.5}
                separator=","
              />
            </Typography>
          </Box>

          <Box className="metric-box metric-box-right">
            <Typography
              variant="body2"
              color="text.secondary"
              className="metric-label"
            >
              Target:
            </Typography>
            <Typography
              variant="body1"
              className="metric-value"
            >
              <CountUp
                end={engagementData.target}
                duration={1.5}
                separator=","
              />
            </Typography>
          </Box>
        </Box>

        <Box className="channel-bars-container">
          {engagementData.channels.map((channel) => (
            <Box 
              key={channel.channel} 
              className="channel-bar-row"
              onClick={() => handleBarClick(channel.channel)}
              sx={{ cursor: 'pointer' }}
            >
              <Box className="channel-info">
                {getChannelIcon(channel.channel)}
              </Box>
              <Box className="bar-container">
                <Box 
                  className="bar"
                  sx={{ 
                    width: `${calculateBarWidth(channel.attempts)}%`,
                    backgroundColor: channelColors[channel.channel],
                    opacity: selectedChannel && selectedChannel !== channel.channel ? 0.4 : 1
                  }}
                />
                <Box 
                  className="bar-value"
                  sx={{
                    color: channelColors[channel.channel]
                  }}
                >
                  {showPercentage ? 
                    `${Math.round((channel.attempts / engagementData.totalAttempts) * 100)}%` : 
                    `${channel.attempts}`}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>

        <Box className="err-indicator">
          <Box className="err-content">
            <Typography variant="body2" className="err-label">
              ERR {selectedChannel ? `(${selectedChannel})` : "Overall"}
            </Typography>
            <Typography variant="h4" className="err-value">
              {getFormattedERR()}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ReEngagementItemsCard;