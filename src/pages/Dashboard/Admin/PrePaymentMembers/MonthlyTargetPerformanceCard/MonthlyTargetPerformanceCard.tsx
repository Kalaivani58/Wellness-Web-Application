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
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import targetIcon from "../../../../../assets/media/gif/monthly_target_performance_icon.gif";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import moment from "moment";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./MonthlyTargetPerformanceCard.scss";

interface PerformanceData {
  total_target: number;
  achieved: number;
  balancePercent: number;
  deadline: string;
  segments: Record<string, number>;
  segmentsPercentage: Record<string, number>;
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

interface MonthlyTargetPerformanceCardProps {
  onSettingsClick?: () => void;
}

const MonthlyTargetPerformanceCard: React.FC<
  MonthlyTargetPerformanceCardProps
> = ({ onSettingsClick = () => {} }) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(true);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    total_target: 0,
    achieved: 0,
    balancePercent: 0,
    deadline: "",
    segments: {},
    segmentsPercentage: {},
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
    if (!performanceData.segments) return [];

    return Object.entries(
      showPercentage
        ? performanceData.segmentsPercentage
        : performanceData.segments
    ).map(([name, value]) => ({
      name,
      value: Number(value),
      color: getColorForSegment(name),
    }));
  };

  const getColorForSegment = (segmentName: string): string => {
    const colorMap: Record<string, string> = {
      Miscellaneous: "#39D2FF",
      "3 Months Plan": "#7086FD",
      "6 Months Plan": "#6FD195",
      "12 Months Plan": "#FFAE4C",
    };

    return colorMap[segmentName] || "#9e9e9e";
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(value);
  };

  const calculateDaysLeft = (deadlineDate: string): string => {
    const today = moment();
    const deadline = moment(deadlineDate);
    const daysLeft = deadline.diff(today, "days");

    if (daysLeft <= 0) return "Overdue";
    if (daysLeft === 1) return "1 day left";
    return `${daysLeft} days left`;
  };

  useEffect(() => {
    const fetchPerformanceData = (): void => {
      setLoading(true);

      apiGet(API.GET_MONTHLY_TARGET_PERFORMANCE)
        .then((response) => {
          const statusCode: number = response?.status?.code;
          const message: string = response?.status?.message;

          if (statusCode === 1000) {
            const data = response?.data;
            setPerformanceData(data);
          } else {
            setPerformanceData({
              total_target: 0,
              achieved: 0,
              balancePercent: 0,
              deadline: "",
              segments: {},
              segmentsPercentage: {},
            });
            showAlert(message, "error");
          }
        })
        .catch(() => {
          setPerformanceData({
            total_target: 0,
            achieved: 0,
            balancePercent: 0,
            deadline: "",
            segments: {},
            segmentsPercentage: {},
          });
          showAlert(
            "Error occurred while fetching monthly target performance. Please try again.",
            "error"
          );
        })
        .finally(() => {
          setLoading(false);
        });
    };

    fetchPerformanceData();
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

  const CustomTooltip: React.FC<TooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const tooltipStyle =
        data.name === "6 Months Plan" ? { right: "auto", left: "-120px" } : {};
      return (
        <Box className="custom-tooltip" sx={tooltipStyle}>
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
            {showPercentage ? `${data.value}%` : formatCurrency(data.value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Box className="monthly-target-wrapper">
        <Card className="loading-card">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="monthly-target-wrapper">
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

      <Card className="chart-card target-chart">
        <CardContent className="monthly-target-card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="icon-container">
                <img src={targetIcon} alt="Target Icon" className="target-icon" />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Monthly Target Performance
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
            <Box className="target-metrics">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Total Target
              </Typography>
              <Typography variant="h6" className="metric-value">
                <CountUp
                  end={performanceData.total_target}
                  duration={1.5}
                  separator=","
                  prefix=""
                />
              </Typography>
            </Box>

            <Box className="deadline-metrics">
              <Typography className="label deadline-label">Deadline</Typography>
              <Typography className="colon deadline-colon">:</Typography>
              <Typography className="value deadline-value">
                {calculateDaysLeft(performanceData.deadline)}
              </Typography>

              <Typography className="label balance-label">Balance</Typography>
              <Typography className="colon balance-colon">:</Typography>
              <Typography className="value balance-value">
                {performanceData.balancePercent}%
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
                  paddingAngle={0}
                  stroke="none"
                  strokeWidth={0}
                  isAnimationActive={true}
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
                Achieved
              </Typography>
              <Typography className="center-value">
                {showPercentage
                  ? `${(
                      (performanceData.achieved / performanceData.total_target) *
                      100
                    ).toFixed(0)}%`
                  : formatCurrency(performanceData.achieved)}
              </Typography>
            </Box>

            <Box className="legend-container">
              {[
                "Miscellaneous",
                "3 Months Plan",
                "6 Months Plan",
                "12 Months Plan",
              ].map((name) => {
                const item = getChartData().find(
                  (dataItem) => dataItem.name === name
                );

                if (!item) return null;

                return (
                  <Box className="legend-container">
                    <Box className="legend-row">
                      {["Miscellaneous", "3 Months Plan"].map((name) => {
                        const item = getChartData().find(
                          (dataItem) => dataItem.name === name
                        );

                        if (!item) return null;

                        return (
                          <Box key={name} className="legend-item">
                            <Box
                              className="legend-color"
                              sx={{ backgroundColor: item.color }}
                            />
                            <Box className="legend-content">
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                className="legend-name"
                              >
                                {item.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                className="legend-colon"
                              >
                                :
                              </Typography>
                              <Typography
                                variant="caption"
                                className="legend-value"
                                style={{
                                  color: item.color,
                                  fontWeight: 700,
                                }}
                              >
                                {showPercentage
                                  ? `${item.value}%`
                                  : formatCurrency(item.value)}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>

                    <Box className="legend-row">
                      {["6 Months Plan", "12 Months Plan"].map((name) => {
                        const item = getChartData().find(
                          (dataItem) => dataItem.name === name
                        );

                        if (!item) return null;

                        return (
                          <Box key={name} className="legend-item">
                            <Box
                              className="legend-color"
                              sx={{ backgroundColor: item.color }}
                            />
                            <Box className="legend-content">
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                className="legend-name"
                              >
                                {item.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                className="legend-colon"
                              >
                                :
                              </Typography>
                              <Typography
                                variant="caption"
                                className="legend-value"
                                style={{
                                  color: item.color,
                                  fontWeight: 700,
                                }}
                              >
                                {showPercentage
                                  ? `${item.value}%`
                                  : formatCurrency(item.value)}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default MonthlyTargetPerformanceCard;