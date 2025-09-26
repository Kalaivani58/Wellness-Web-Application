import React, { useState, useEffect } from "react";
import {
  Phone,
  Check,
  Clock,
  Users,
  DollarSign,
  MoreVertical,
  Settings,
} from "lucide-react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Menu,
  MenuItem,
  IconButton,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import MessageIcon from "@mui/icons-material/Message";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import winbackRateIcon from "../../../../../assets/media/gif/winback_rate.gif";
import "./WinBackRateCard.scss";

interface ChartDataPoint {
  day: string;
  displayDay: string;
  attempts: number;
  winBackRate: number;
  successfullyReached: number;
}

interface TimeSlotData {
  days: string;
  attempts: number;
  avgTimeTaken: string;
  successfullyReached: number;
  engaged: number;
  winBackScore: number;
  potentialRevenue: number;
}

interface WinBackData {
  totalLostCustomers: number;
  timeBuckets: TimeSlotData[];
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

const WinBackRateCard: React.FC = () => {
  const [viewMode, setViewMode] = useState<"number" | "percent">("number");
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [winBackData, setWinBackData] = useState<WinBackData>({
    totalLostCustomers: 0,
    timeBuckets: [],
  });
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [selectedBucketIndex, setSelectedBucketIndex] = useState<number | null>(
    null
  );
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<HTMLElement | null>(
    null
  );

  const [metricsTitle, setMetricsTitle] = useState<string>(
    "Key Metrics - Overall"
  );
  const [currentMetrics, setCurrentMetrics] = useState<{
    attempts: number;
    avgTimeTaken: string;
    successfullyReached: number;
    engaged: number;
    winBackScore: number;
    potentialRevenue: number;
  }>({
    attempts: 0,
    avgTimeTaken: "0 min",
    successfullyReached: 0,
    engaged: 0,
    winBackScore: 0,
    potentialRevenue: 0,
  });

  const [totalMetrics, setTotalMetrics] = useState<{
    attempts: number;
    avgTimeTaken: string;
    successfullyReached: number;
    engaged: number;
    winBackScore: number;
    potentialRevenue: number;
  }>({
    attempts: 0,
    avgTimeTaken: "0 min",
    successfullyReached: 0,
    engaged: 0,
    winBackScore: 0,
    potentialRevenue: 0,
  });

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const getDayRangeDisplay = (days: string): string => {
    switch (days) {
      case "30":
        return "0-30";
      case "60":
        return "31-60";
      case "90":
        return "61-90";
      case ">90":
        return ">90";
      default:
        return days;
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = (): void => {
    setLoading(true);

    apiGet(API.GET_WINBACK_RATE_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: WinBackData = response.data;
          setWinBackData(data);

          const formattedChartData: ChartDataPoint[] = data.timeBuckets.map(
            (bucket) => {
              const winBackRateValue =
                (bucket.successfullyReached / data.totalLostCustomers) * 100;

              return {
                day: bucket.days,
                displayDay: getDayRangeDisplay(bucket.days),
                attempts: bucket.attempts,
                winBackRate: Number(winBackRateValue.toFixed(1)),
                successfullyReached: bucket.successfullyReached,
              };
            }
          );

          setChartData(formattedChartData);

          calculateOverallMetrics(data.timeBuckets);

          setLoading(false);
        } else {
          showAlert(message, "error");
          resetData();
          setLoading(false);
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching win back rate data. Please try again.",
          "error"
        );
        resetData();
        setLoading(false);
      });
  };

  const calculateOverallMetrics = (timeBuckets: TimeSlotData[]): void => {
    const totalAttempts = timeBuckets.reduce(
      (sum, bucket) => sum + bucket.attempts,
      0
    );

    const weightedTime = timeBuckets.reduce((sum, bucket) => {
      const minutes = parseInt(bucket.avgTimeTaken.split(" ")[0]);
      return sum + minutes * bucket.attempts;
    }, 0);
    const avgTime = Math.round(weightedTime / totalAttempts);

    const totalReached = timeBuckets.reduce(
      (sum, bucket) => sum + bucket.successfullyReached,
      0
    );
    const totalEngaged = timeBuckets.reduce(
      (sum, bucket) => sum + bucket.engaged,
      0
    );
    const avgScore = Math.round(
      timeBuckets.reduce((sum, bucket) => sum + bucket.winBackScore, 0) /
        timeBuckets.length
    );
    const totalRevenue = timeBuckets.reduce(
      (sum, bucket) => sum + bucket.potentialRevenue,
      0
    );

    setTotalMetrics({
      attempts: totalAttempts,
      avgTimeTaken: `${avgTime} min`,
      successfullyReached: totalReached,
      engaged: totalEngaged,
      winBackScore: avgScore,
      potentialRevenue: totalRevenue,
    });
    setCurrentMetrics({
      attempts: totalAttempts,
      avgTimeTaken: `${avgTime} min`,
      successfullyReached: totalReached,
      engaged: totalEngaged,
      winBackScore: avgScore,
      potentialRevenue: totalRevenue,
    });

    setMetricsTitle("Key Metrics - Overall");
    setSelectedBucketIndex(null);
  };

  const resetData = (): void => {
    setWinBackData({
      totalLostCustomers: 0,
      timeBuckets: [],
    });
    setChartData([]);
    setCurrentMetrics({
      attempts: 0,
      avgTimeTaken: "0 min",
      successfullyReached: 0,
      engaged: 0,
      winBackScore: 0,
      potentialRevenue: 0,
    });
  };

  const handleOpenSettings = (event: React.MouseEvent<HTMLElement>): void => {
    setSettingsAnchorEl(event.currentTarget);
  };

  const handleCloseSettings = (): void => {
    setSettingsAnchorEl(null);
  };

  const handleBarClick = (_data: any, index: number): void => {
    if (selectedBucketIndex === index) {
      setSelectedBucketIndex(null);
      setMetricsTitle("Key Metrics - Overall");
      setCurrentMetrics(totalMetrics);
      return;
    }
    const selectedBucket = winBackData.timeBuckets[index];
    setSelectedBucketIndex(index);
    setMetricsTitle(
      `Key Metrics - (${getDayRangeDisplay(selectedBucket.days)} Days)`
    );
    setCurrentMetrics({
      attempts: selectedBucket.attempts,
      avgTimeTaken: selectedBucket.avgTimeTaken,
      successfullyReached: selectedBucket.successfullyReached,
      engaged: selectedBucket.engaged,
      winBackScore: selectedBucket.winBackScore,
      potentialRevenue: selectedBucket.potentialRevenue,
    });
  };

  const formatIndianCurrency = (amount: number): string => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const formatMetricValue = (key: string, value: number): string | number => {
    if (
      viewMode === "percent" &&
      (key === "successfullyReached" ||
        key === "engaged" ||
        key === "winBackScore")
    ) {
      if (key === "successfullyReached") {
        return `${Math.round((value / currentMetrics.attempts) * 100)}%`;
      } else if (key === "engaged") {
        return `${Math.round((value / currentMetrics.attempts) * 100)}%`;
      } else if (key === "winBackScore") {
        return `${value}%`;
      }
    }
    return value;
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setViewMode(newValue === "%" ? "percent" : "number");
    }
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  return (
    <Box className="winback-metrics-wrapper">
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

      <Card className="call-metrics-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={winbackRateIcon}
                  alt="Win Back Rate Icon"
                  className="filter-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Win Back Rate
              </Typography>
            </Box>

            <Box className="card-controls">
              <ToggleButtonGroup
                exclusive
                size="small"
                value={viewMode === "percent" ? "%" : "#"}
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
                onClick={handleOpenSettings}
                className="menu-button"
              >
                <MoreVertical size={18} />
              </IconButton>

              <Menu
                anchorEl={settingsAnchorEl}
                open={Boolean(settingsAnchorEl)}
                onClose={handleCloseSettings}
                slotProps={{
                  paper: {
                    elevation: 3,
                    sx: { minWidth: 150 },
                  },
                }}
              >
                <MenuItem onClick={handleCloseSettings}>
                  <Settings size={14} style={{ marginRight: 8 }} />
                  Settings
                </MenuItem>
              </Menu>
            </Box>
          </Box>

          <Box className="subtitle-container">
            <Typography variant="body1" className="subtitle-text">
              Total Lost Customer {winBackData.totalLostCustomers}
            </Typography>
          </Box>

          <Box className="main-content">
            <Box className="chart-container">
              {loading ? (
                <Box className="loading-container">
                  <CircularProgress size={36} />
                </Box>
              ) : (
                <>
                  <Box className="legend-container">
                    <Box className="legend-item">
                      <Box className="legend-dot-wrapper calls-wrapper">
                        <Box className="legend-dot calls-dot" />
                      </Box>
                      <Typography variant="caption" className="legend-text">
                        Attempts
                      </Typography>
                    </Box>

                    <Box className="legend-item">
                      <Box className="legend-dot-wrapper adherence-wrapper">
                        <Box className="legend-dot adherence-dot" />
                      </Box>
                      <Typography variant="caption" className="legend-text">
                        Win Back Rate
                      </Typography>
                    </Box>
                  </Box>

                  <Box className="chart-wrapper no-scroll">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData}
                        margin={{ top: 5, right: 10, bottom: 20, left: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="5 5"
                          strokeWidth={2}
                          vertical={false}
                          stroke="#e0e0e0"
                        />
                        <XAxis
                          dataKey="displayDay"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10 }}
                          domain={[0, "dataMax + 10"]}
                          tickCount={6}
                          allowDecimals={false}
                        />
                        <RechartsTooltip
                          formatter={(value: number | string, name: string) => {
                            if (
                              name === "winBackRate" &&
                              typeof value === "number"
                            ) {
                              if (viewMode === "percent") {
                                return [
                                  `${value.toFixed(1)}%`,
                                  "Win Back Rate",
                                ];
                              } else {
                                const chartPoint = chartData.find(
                                  (point) => point.winBackRate === value
                                );
                                const numericValue = chartPoint
                                  ? chartPoint.successfullyReached
                                  : 0;
                                return [`${numericValue}`, "Win Back Rate"];
                              }
                            }
                            if (name === "attempts") {
                              return [`${value}`, "Attempts"];
                            }
                            return [value, name];
                          }}
                          labelFormatter={(label) => (
                            <span style={{ fontSize: "10px", color: "#666" }}>
                              {label}
                            </span>
                          )}
                          contentStyle={{
                            backgroundColor: "rgba(255, 255, 255, 0.95)",
                            border: "none",
                            borderRadius: 8,
                            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="attempts"
                          fill="#6366f1"
                          radius={[4, 4, 0, 0]}
                          barSize={32}
                          onClick={(data, index) => handleBarClick(data, index)}
                          cursor="pointer"
                          shape={(props : any) => {
                            const { x, y, width, height, index } = props;
                            const isSelected =
                              selectedBucketIndex === null ||
                              selectedBucketIndex === index;
                            return (
                              <g>
                                <rect
                                  x={x}
                                  y={y}
                                  width={width}
                                  height={height}
                                  fill="#6366f1"
                                  rx={4}
                                  ry={4}
                                  opacity={isSelected ? 1 : 0.3}
                                  style={{
                                    filter: isSelected ? "none" : "blur(1px)",
                                    transition: "all 0.3s ease",
                                  }}
                                />
                              </g>
                            );
                          }}
                        />

                        <Line
                          type="monotone"
                          dataKey="winBackRate"
                          stroke="#10b981"
                          strokeWidth={2}
                          dot={{
                            r: 4,
                            stroke: "#10b981",
                            fill: "white",
                            strokeWidth: 2,
                          }}
                          activeDot={{
                            r: 6,
                            stroke: "#10b981",
                            fill: "white",
                            strokeWidth: 2,
                          }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Box>
                </>
              )}
            </Box>

            <Box className="metric-container">
              <Box className="metrics-box">
                <Typography variant="subtitle1" className="metrics-title">
                  {metricsTitle}
                </Typography>

                <Box className="metrics-rows">
                  <MetricRow
                    icon={<Phone size={14} color="#4383ff" />}
                    label="Number of Attempts"
                    value={currentMetrics.attempts}
                  />

                  <MetricRow
                    icon={<Clock size={14} color="#FFA500" />}
                    label="Avg. time taken"
                    value={currentMetrics.avgTimeTaken}
                  />

                  <MetricRow
                    icon={<Check size={14} color="#10b981" />}
                    label="Successfully Reached"
                    value={formatMetricValue(
                      "successfullyReached",
                      currentMetrics.successfullyReached
                    )}
                  />

                  <MetricRow
                    icon={<Users size={14} color="#2E6F40" />}
                    label="Win Back Probability Score"
                    value={formatMetricValue(
                      "winBackScore",
                      currentMetrics.winBackScore
                    )}
                  />

                  <MetricRow
                    icon={<DollarSign size={14} color="#4383ff" />}
                    label="Potential Revenue Gain"
                    value={formatIndianCurrency(
                      currentMetrics.potentialRevenue
                    )}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

const MetricRow: React.FC<MetricRowProps> = ({ icon, label, value }) => (
  <Box className="metric-row">
    <Box className="metric-label-container">
      <Box className="metric-icon">{icon}</Box>
      <Typography variant="body2" className="metric-label">
        {label}
      </Typography>
    </Box>
    <Typography variant="body2" className="metric-value">
      {value}
    </Typography>
  </Box>
);

export default WinBackRateCard;
