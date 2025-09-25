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
import filterIcon from "../../../../../assets/media/gif/conversion_rate_icon.gif";
import FilterListIcon from "@mui/icons-material/FilterList";
import CountUp from "react-countup";
import {
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip as RechartsTooltip,
  Area,
  ComposedChart,
} from "recharts";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./ConversionRateCard.scss";
import { Bold } from "lucide-react";

interface ChartDataItem {
  day: string;
  value: number;
}

interface DailyDataItem {
  date: string;
  achieved: number;
  target: number;
}

interface ConversionDataType {
  totalTarget: number;
  achieved: number;
  dailyTarget: number;
  percentage: number;
  dailyData: DailyDataItem[];
}

const ConversionRateCard: React.FC = () => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [conversionData, setConversionData] = useState<ConversionDataType>({
    totalTarget: 0,
    achieved: 0,
    dailyTarget: 0,
    percentage: 0,
    dailyData: [],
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

  useEffect(() => {
    const fetchConversionData = (): void => {
      setLoading(true);

      apiGet(API.GET_CONVERSION_RATE_API)
        .then((response) => {
          const statusCode: number = response?.status?.code;
          const message: string = response?.status?.message;

          if (statusCode === 1000) {
            setConversionData(response?.data);
          } else {
            showAlert(message || "Failed to fetch data", "error");
          }
          setLoading(false);
        })
        .catch(() => {
          showAlert(
            "Error fetching conversion rate data. Please try again.",
            "error"
          );
          setLoading(false);
        });
    };

    fetchConversionData();
  }, []);

  const chartData: ChartDataItem[] = conversionData.dailyData.map((item) => ({
    day: new Date(item.date).getDate().toString(),
    value: showPercentage
      ? Math.round((item.achieved / item.target) * 100)
      : item.achieved,
  }));

  const handleMenuClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = (): void => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const formattedDailyTarget: string = conversionData.dailyTarget
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (loading) {
    return (
      <Box className="conversion-rate-wrapper">
        <Card className="conversion-rate-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="conversion-rate-wrapper">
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

      <Card className="conversion-rate-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={filterIcon}
                  alt="Filter Icon"
                  className="filter-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Conversion Rate Per Month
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
                Achieved
              </Typography>
              <Typography
                variant="body1"
                className="metric-value metric-value-achieved"
              >
                {showPercentage ? (
                  `${conversionData.percentage}%`
                ) : (
                  <CountUp
                    end={conversionData.achieved}
                    duration={1.5}
                    separator=","
                  />
                )}
              </Typography>
            </Box>

            <Box className="metric-box metric-box-right">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Total Target
              </Typography>
              <Typography variant="body1" className="metric-value">
                <CountUp
                  end={conversionData.totalTarget}
                  duration={1.5}
                  separator=","
                />
              </Typography>
            </Box>
          </Box>

          <Box className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2979ff" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#2979ff" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis dataKey="day" hide />
                <YAxis hide domain={["dataMin - 10", "dataMax + 10"]} />

                <RechartsTooltip
                  formatter={(value: number) => [
                    showPercentage ? `${value}%` : value.toLocaleString(),
                    showPercentage ? "Achieved %" : "Achieved",
                  ]}
                  labelFormatter={(label: string) => `Day ${label}`}
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.8)",
                    border: "none",
                    borderRadius: 4,
                    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="value"
                  fill="url(#colorBlue)"
                  activeDot={false}
                  tooltipType="none"
                />

                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#1565C0"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#1565C0" }}
                />
                <ReferenceLine
                  y={showPercentage ? 100 : conversionData.dailyTarget}
                  stroke="#f44336"
                  strokeDasharray="3 3"
                  strokeWidth={2}
                  label={({ viewBox }) => {
                    const { x, y, width } = viewBox;
                    const labelText = `Daily Target: ${
                      showPercentage ? "100%" : formattedDailyTarget
                    }`;
                    const textWidth = labelText.length * 6;
                    const textHeight = 14;

                    return (
                      <g>
                        <rect
                          x={x + width - textWidth - 2}
                          y={y + 10}
                          width={textWidth - 10}
                          height={textHeight + 6}
                          fill="rgba(255, 255, 255, 0.8)"
                          stroke="#1565C0"
                          strokeWidth={1}
                          rx={4}
                        />

                        <text
                          x={x + width - 25}
                          y={y + 22}
                          fill="black"
                          fontSize="10px"
                          textAnchor="end"
                        >
                          Daily Target:{" "}
                          <tspan fill="#f44336" fontWeight="bold">
                            {showPercentage ? "100%" : formattedDailyTarget}
                          </tspan>
                        </text>
                      </g>
                    );
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ConversionRateCard;
