import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Message as MessageIcon,
} from "@mui/icons-material";
import BarChart from "@mui/icons-material/BarChart";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./LostReasonCard.scss";

interface LostReasonData {
  totalLostCustomers: number;
  reachedForFeedback: number;
  reasons: {
    id: number;
    reason: string;
    count: number;
  }[];
}

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataItem;
  }>;
}

interface LostReasonCardProps {
  onSettingsClick?: () => void;
}

const LostReasonCard: React.FC<LostReasonCardProps> = ({
  onSettingsClick = () => {},
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(true);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [lostReasonData, setLostReasonData] = useState<LostReasonData>({
    totalLostCustomers: 0,
    reachedForFeedback: 0,
    reasons: [],
  });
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

  const getChartData = (): ChartDataItem[] => {
    if (!lostReasonData.reasons || lostReasonData.reasons.length === 0) return [];

    const totalFeedbackCount = lostReasonData.reasons.reduce(
      (sum, reason) => sum + reason.count,
      0
    );

    return lostReasonData.reasons.map((reason) => {
      const percentage = totalFeedbackCount > 0
        ? (reason.count / totalFeedbackCount) * 100
        : 0;
      
      return {
        name: reason.reason,
        value: showPercentage ? Number(percentage.toFixed(0)) : reason.count,
        color: getColorForReason(reason.reason),
      };
    });
  };

  const getColorForReason = (reasonName: string): string => {
    const colorMap: Record<string, string> = {
      "Price too high": "#6470f3",
      "Pricing": "#7086FD",
      "Poor Customer Service": "#4caf91",
      "Better Competitor Offer": "#ffc658",
      "Product/Service Issues": "#00C8E0",
      "Other": "#B39DDB",
    };

    return colorMap[reasonName] || "#9e9e9e";
  };

  useEffect(() => {
    const fetchLostReasonData = (): void => {
      setLoading(true);

      apiGet(API.GET_LOST_REASONS_COUNT)
        .then((response) => {
          const statusCode: number = response?.status?.code;
          const message: string = response?.status?.message;

          if (statusCode === 1000) {
            const data = response?.data;
            setLostReasonData(data);
          } else {
            setLostReasonData({
              totalLostCustomers: 0,
              reachedForFeedback: 0,
              reasons: [],
            });
            showAlert(message, "error");
          }
        })
        .catch(() => {
          setLostReasonData({
            totalLostCustomers: 0,
            reachedForFeedback: 0,
            reasons: [],
          });
          showAlert(
            "Error occurred while fetching lost reason data. Please try again.",
            "error"
          );
        })
        .finally(() => {
          setLoading(false);
        });
    };

    fetchLostReasonData();
  }, []);

  const handleToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleSettingsClick = (): void => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const getFeedbackPercentage = (): number => {
    if (lostReasonData.totalLostCustomers === 0) return 0;
    return Math.round(
      (lostReasonData.reachedForFeedback / lostReasonData.totalLostCustomers) * 100
    );
  };

  const getTotalFeedbackCount = (): number => {
    return lostReasonData.reasons.reduce((sum, reason) => sum + reason.count, 0);
  };

  const CustomTooltip: React.FC<TooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Box className="custom-tooltip">
          <Box className="tooltip-header">
            <Box
              className="color-indicator"
              sx={{ backgroundColor: data.color }}
            />
            <Typography variant="caption" className="tooltip-title">
              {data.name}
            </Typography>
          </Box>
          <Typography variant="body2" className="tooltip-value">
            {showPercentage ? `${data.value}%` : data.value}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card className="loading-card">
        <CircularProgress size={40} />
      </Card>
    );
  }

  return (
    <Card className="chart-card lost-reason-chart">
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
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>

      <CardContent className="card-content">
        <Box className="card-header">
          <Box className="title-container">
            <Box className="icon-container">
              <BarChart className="lost-reason-icon" />
            </Box>
            <Typography variant="subtitle1" className="card-title">
              Reason for Loss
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
              onClick={handleMenuOpen}
              className="menu-button"
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleSettingsClick}>
                <Typography variant="body2">Settings</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        <Box className="metric-container">
          <Box className="lost-metrics">
            <Typography
              variant="body2"
              color="text.secondary"
              className="metric-label"
            >
              Total Lost Customer
            </Typography>
            <Typography variant="h6" className="metric-value">
              <CountUp
                end={lostReasonData.totalLostCustomers}
                duration={1.5}
                separator=","
                prefix=""
              />
            </Typography>
          </Box>
          <Box className="feedback-metrics">
            <Typography
              variant="body2"
              color="text.secondary"
              className="metric-label"
            >
              Reached for Feedback
            </Typography>
            <Typography variant="h6" className="metric-value feedback-value">
              <CountUp
                end={lostReasonData.reachedForFeedback}
                duration={1.5}
                separator=","
                prefix=""
              />
            </Typography>
          </Box>
        </Box>

        <Box className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={getChartData()}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={115}
                paddingAngle={2}
              >
                {getChartData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip
                content={<CustomTooltip />}
                wrapperStyle={{ zIndex: 1000 }}
                cursor={{ fill: "transparent" }}
              />
            </PieChart>
          </ResponsiveContainer>

          <Box className="center-stats">
            <Typography
              variant="body2"
              color="text.secondary"
              className="center-label"
            >
              Gave Feedback
            </Typography>
            <Typography className="center-value">
              {getTotalFeedbackCount()}
            </Typography>
          </Box>

          <Box className="legend-container">
            {getChartData().map((item, index) => (
              <Box key={index} className="legend-item">
                <Box
                  className="legend-color"
                  sx={{ backgroundColor: item.color }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  className="legend-text"
                >

                  
                  {item.name}-
                  
                  {item.value}{showPercentage ? '%' : ''}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LostReasonCard;