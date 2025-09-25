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
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CallIcon from "@mui/icons-material/Call";
import EmailIcon from "@mui/icons-material/Email";
import ChatIcon from "@mui/icons-material/Chat";
import CountUp from "react-countup";
import reengagementCardIcon from "../../../../../assets/media/gif/reengagement_card.gif";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./ReEngagementCard.scss";

const channelColors = {
  whatsapp: "#25D366",
  call: "#25D366",
  email: "#25D366",
  message: "#25D366",
};

interface EngagementData {
  target: number;
  totalAttempts: number;
  overallERR: number;
  channels: ChannelData[];
}

interface ChannelData {
  channel: string;
  attempts: number;
  responses: number;
  err: number;
}

interface ApiResponse {
  data: EngagementData;
  status: {
    code: number;
    message: string;
  };
}

const ReEngagementItemsCard: React.FC = () => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [engagementData, setEngagementData] = useState<EngagementData>({
    target: 0,
    totalAttempts: 0,
    overallERR: 0,
    channels: [],
  });
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "info" | "success" | "warning"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "info" | "success" | "warning"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    const fetchEngagementData = () => {
      setLoading(true);

      apiGet(API.GET_ENGAGEMENT_METRICS_API)
        .then((response: ApiResponse) => {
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
          showAlert(
            "Error fetching engagement metrics data. Please try again.",
            "error"
          );
          setLoading(false);
        });
    };

    fetchEngagementData();
  }, []);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = () => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const handleBarClick = (channel: string) => {
    setSelectedChannel(channel === selectedChannel ? null : channel);
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "whatsapp":
        return (
          <WhatsAppIcon
            fontSize="small"
            style={{ color: channelColors[channel] }}
          />
        );
      case "call":
        return (
          <CallIcon
            fontSize="small"
            style={{ color: channelColors[channel] }}
          />
        );
      case "email":
        return (
          <EmailIcon
            fontSize="small"
            style={{ color: channelColors[channel] }}
          />
        );
      case "message":
        return (
          <ChatIcon
            fontSize="small"
            style={{ color: channelColors[channel] }}
          />
        );
      default:
        return null;
    }
  };

  const calculateBarWidth = (attempts: number) => {
    const maxAttempts = Math.max(
      ...engagementData.channels.map((c) => c.attempts)
    );
    return (attempts / maxAttempts) * 100;
  };

  const getDisplayedERR = () => {
    if (selectedChannel) {
      const channelData = engagementData.channels.find(
        (c) => c.channel === selectedChannel
      );
      if (channelData) {
        return showPercentage
          ? (channelData.responses / channelData.attempts) * 100
          : channelData.err;
      }
    }
    return showPercentage
      ? (engagementData.overallERR / engagementData.totalAttempts) * 100
      : engagementData.overallERR;
  };

  const getFormattedERR = () => {
    const errValue = getDisplayedERR();
    return showPercentage ? `${errValue.toFixed(2)}%` : errValue.toFixed(1);
  };

  const getBarColor = (attempts: number) => {
    if (attempts >= engagementData.target) {
      return "#39D2ff";
    } else {
      return "red";
    }
  };

  const calculateTargetPosition = () => {
    if (engagementData.channels.length === 0 || engagementData.target === 0)
      return 0;

    const unit = 20;
    const targetBlocks = Math.floor(engagementData.target / unit);
    const maxAttempts = Math.max(
      ...engagementData.channels.map((c) => c.attempts)
    );
    const maxBlocks = Math.floor(maxAttempts / unit);

    if (maxBlocks === 0) return 0;

    const blockWidth = 0.75;
    const blockMargin = 0.1;

    const targetPositionInRem = targetBlocks * (blockWidth + blockMargin);
    const iconAreaInRem = 2.0;

    return `${iconAreaInRem + targetPositionInRem}rem`;
  };

  if (loading) {
    return (
      <Box className="re-engagement-wrapper">
        <Card className="re-engagement-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="re-engagement-wrapper">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box
        className="blue-line-indicator"
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
      >
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>

      <Card className="re-engagement-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="title-icon-wrapper">
                <img
                  src={reengagementCardIcon}
                  alt="Re-Engagement Items"
                  className="title-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="card-title">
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
                Total Re-engagement Attempts
              </Typography>
              <Typography variant="body1" className="metric-value">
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
                Attempt Target
              </Typography>
              <Typography variant="body1" className="metric-value">
                <CountUp
                  end={engagementData.target}
                  duration={1.5}
                  separator=","
                />
              </Typography>
            </Box>
          </Box>

          <Box className="channel-bars-container">
            <Box
              className="target-line"
              sx={{
                left: calculateTargetPosition(),
              }}
            />
            {engagementData.channels.map((channel) => {
              const unit = 20;
              const numBlocks = Math.floor(channel.attempts / unit);

              return (
                <Box
                  key={channel.channel}
                  className="channel-block-row"
                  onClick={() => handleBarClick(channel.channel)}
                  sx={{ cursor: "pointer" }}
                >
                  <Box className="channel-info">
                    {getChannelIcon(channel.channel)}
                  </Box>
                  <Box className="block-bar">
                    {Array.from({ length: numBlocks }).map((_, idx) => (
                      <Box
                        key={idx}
                        className="block"
                        sx={{
                          backgroundColor: getBarColor(channel.attempts),
                          opacity:
                            selectedChannel &&
                            selectedChannel !== channel.channel
                              ? 0.4
                              : 1,
                        }}
                      />
                    ))}
                    <Box className="block-value">{channel.attempts}</Box>
                  </Box>
                </Box>
              );
            })}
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
    </Box>
  );
};

export default ReEngagementItemsCard;
