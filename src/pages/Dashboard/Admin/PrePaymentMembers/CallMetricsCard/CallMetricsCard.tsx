import React, { useState, useEffect } from "react";
import {
  Phone,
  MessageCircle,
  Check,
  PhoneCall,
  ArrowRightCircle,
  Users,
} from "lucide-react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import totalCallsIcon from "../../../../../assets/media/gif/total_calls.gif";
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
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./CallMetricsCard.scss";

interface ChartDataPoint {
  day: string;
  calls: number;
  adherence: number;
  completion: number;
}

interface CallsData {
  chartData: ChartDataPoint[];
  totalAttempts: number;
  totalCompleted: number;
  callAdherence: number;
}

interface EngagementData {
  totalCallsMade: number;
  averageAttemptsPerLead: number;
  firstCallSuccessRate: number;
  callbackRate: number;
  successRate: number;
  callCompletionRate: number;
  followUpCalls: number;
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

const CallMetricsCard: React.FC = () => {
  const [viewMode, setViewMode] = useState<"number" | "percent">("number");
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [messageDialogOpen, setMessageDialogOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [callsData, setCallsData] = useState<CallsData>({
    chartData: [],
    totalAttempts: 0,
    totalCompleted: 0,
    callAdherence: 0,
  });
  const [engagementData, setEngagementData] = useState<EngagementData>({
    totalCallsMade: 0,
    averageAttemptsPerLead: 0,
    firstCallSuccessRate: 0,
    callbackRate: 0,
    successRate: 0,
    callCompletionRate: 0,
    followUpCalls: 0,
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
      setViewMode(newValue === "%" ? "percent" : "number");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = (): void => {
    setLoading(true);

    apiGet(API.GET_CALLS_SUMMARY_API)
      .then((callsResponse) => {
        const callsStatusCode: number = callsResponse?.status?.code;
        const callsMessage: string = callsResponse?.status?.message;

        if (callsStatusCode === 1000) {
          const perDayData = callsResponse.data.perday;
          const formattedChartData: ChartDataPoint[] = Object.keys(
            perDayData
          ).map((date) => {
            const dayData = perDayData[date];
            const formattedDate = new Date(date).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
            });

            return {
              day: formattedDate,
              calls: dayData.attempts,
              adherence: dayData.adherence,
              completion: dayData.completed,
            };
          });

          setCallsData({
            chartData: formattedChartData,
            totalAttempts: callsResponse.data.totalAttempts,
            totalCompleted: callsResponse.data.totalCompleted,
            callAdherence: callsResponse.data.callAdherence,
          });

          apiGet(API.GET_ENGAGEMENT_SUMMARY_API)
            .then((engagementResponse) => {
              const engagementStatusCode: number =
                engagementResponse?.status?.code;
              const engagementMessage: string =
                engagementResponse?.status?.message;

              if (engagementStatusCode === 1000) {
                setEngagementData({
                  totalCallsMade: engagementResponse.data.totalCallsMade,
                  averageAttemptsPerLead:
                    engagementResponse.data.averageAttemptsPerLead,
                  firstCallSuccessRate:
                    engagementResponse.data.firstCallSuccessRate,
                  callbackRate: engagementResponse.data.callbackRate,
                  successRate: engagementResponse.data.successRate,
                  callCompletionRate:
                    engagementResponse.data.callCompletionRate,
                  followUpCalls: engagementResponse.data.followUpCalls,
                });
              } else {
                showAlert(engagementMessage, "error");
                resetEngagementData();
              }
              setLoading(false);
            })
            .catch(() => {
              showAlert(
                "Error occurred while fetching engagement data. Please try again.",
                "error"
              );
              resetEngagementData();
              setLoading(false);
            });
        } else {
          showAlert(callsMessage, "error");
          resetCallsData();
          resetEngagementData();
          setLoading(false);
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching call metrics data. Please try again.",
          "error"
        );
        resetCallsData();
        resetEngagementData();
        setLoading(false);
      });
  };

  const resetCallsData = (): void => {
    setCallsData({
      chartData: [],
      totalAttempts: 0,
      totalCompleted: 0,
      callAdherence: 0,
    });
  };

  const resetEngagementData = (): void => {
    setEngagementData({
      totalCallsMade: 0,
      averageAttemptsPerLead: 0,
      firstCallSuccessRate: 0,
      callbackRate: 0,
      successRate: 0,
      callCompletionRate: 0,
      followUpCalls: 0,
    });
  };

  const displayValue = (
    value: number | null | undefined,
    metricType: "alwaysPercent" | "count" | "dual"
  ): string => {
    if (value === null || value === undefined) return "";

    if (metricType === "alwaysPercent") {
      return `${value.toFixed(1)}%`;
    }

    if (metricType === "count") {
      return value.toString();
    }

    return viewMode === "percent" ? `${value.toFixed(1)}%` : value.toFixed(1);
  };

  const handleOpenMessageDialog = (): void => {
    setMessageDialogOpen(true);
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  if (loading) {
    return (
      <Box className="call-metrics-wrapper">
        <Card className="call-metrics-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="call-metrics-wrapper">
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
<<<<<<< HEAD
                <img
                  src={totalCallsIcon}
                  alt="total calls"
                  className="filter-icon"
                />
=======
                <img src={totalCallsIcon} alt="total calls" className="filter-icon" />
>>>>>>> 49aed89bb03b12350d281b3b4b71f8974cd14b72
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Total Calls Per Month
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

          <Box className="subtitle-container">
            <Typography variant="body1" className="subtitle-text">
              Overall Call Adherence{" "}
              {displayValue(callsData.callAdherence, "dual")}
            </Typography>
          </Box>

          <Box className="main-content">
            <Box className="chart-container">
              <Box className="legend-container">
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper calls-wrapper">
                    <Box className="legend-dot calls-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    No. of Calls
                  </Typography>
                </Box>
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper adherence-wrapper">
                    <Box className="legend-dot adherence-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    Call Adherence
                  </Typography>
                </Box>
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper completion-wrapper">
                    <Box className="legend-dot completion-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    Call Completion
                  </Typography>
                </Box>
              </Box>

              <Box className="chart-wrapper">
<<<<<<< HEAD
                <Box className="chart-with-fixed-axis">
                  <Box className="fixed-y-axis">
                    <Box className="y-axis-container">
                      {callsData.chartData.length > 0 &&
                        (() => {
                          const maxValue = Math.max(
                            ...callsData.chartData.map((d) =>
                              Math.max(d.calls, d.adherence, d.completion)
                            )
                          );
                          const domain = maxValue + 20;
                          const ticks = Array.from({ length: 6 }, (_, i) =>
                            Math.round((domain / 5) * i)
                          );

                          return ticks.reverse().map((tick, index) => (
                            <Box key={index} className="y-axis-tick">
                              <Typography
                                variant="caption"
                                style={{ fontSize: "10px", color: "#666" }}
                              >
                                {tick}
                              </Typography>
                            </Box>
                          ));
                        })()}
                    </Box>
                  </Box>
                  <Box className="scrollable-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={callsData.chartData}
                        margin={{ top: 5, right: 10, bottom: 20, left: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="5 5"
                          strokeWidth={2}
                          vertical={false}
                          stroke="#e0e0e0"
                        />
                        <XAxis
                          dataKey="day"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10 }}
                        />
                        <YAxis
                          hide={true}
                          domain={[0, "dataMax + 20"]}
                          tickCount={6}
                          allowDecimals={false}
                        />
                        <RechartsTooltip
                          formatter={(value: number, name: string) => {
                            if (name === "calls") return [`${value}`, "Calls"];
                            if (name === "adherence")
                              return [`${value.toFixed(1)}%`, "Adherence"];
                            if (name === "completion")
                              return [`${value}`, "Completion"];
                            return [value, name];
                          }}
                          labelFormatter={(label: string) => (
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
                          dataKey="calls"
                          fill="#6366f1"
                          radius={[4, 4, 0, 0]}
                          barSize={24}
                        />
                        <Line
                          type="monotone"
                          dataKey="adherence"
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
                        <Line
                          type="monotone"
                          dataKey="completion"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={{
                            r: 4,
                            stroke: "#f59e0b",
                            fill: "white",
                            strokeWidth: 2,
                          }}
                          activeDot={{
                            r: 6,
                            stroke: "#f59e0b",
                            fill: "white",
                            strokeWidth: 2,
                          }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Box>
=======
                <Box className="scrollable-chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={callsData.chartData}
                      margin={{ top: 5, right: 10, bottom: 20, left: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        vertical={false}
                        stroke="#e0e0e0"
                      />
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10 }}
                        domain={[0, 'dataMax + 20']}
                        tickCount={6}
                        allowDecimals={false}
                      />
                      <RechartsTooltip
                        formatter={(value: number, name: string) => {
                          if (name === "calls") return [`${value}`, "Calls"];
                          if (name === "adherence")
                            return [`${value.toFixed(1)}%`, "Adherence"];
                          if (name === "completion")
                            return [`${value.toFixed(1)}%`, "Completion"];
                          return [value, name];
                        }}
                        labelFormatter={(label: string) => (
                          <span style={{ fontSize: '10px', color: '#666' }}>{label}</span>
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
                        dataKey="calls"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                        barSize={24}
                      />
                      <Line
                        type="monotone"
                        dataKey="adherence"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ r: 4, stroke: "#10b981", fill: "white", strokeWidth: 2 }}
                        activeDot={{ r: 6, stroke: "#10b981", fill: "white", strokeWidth: 2 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="completion"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ r: 4, stroke: "#f59e0b", fill: "white", strokeWidth: 2 }}
                        activeDot={{ r: 6, stroke: "#f59e0b", fill: "white", strokeWidth: 2 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
>>>>>>> 49aed89bb03b12350d281b3b4b71f8974cd14b72
                </Box>
              </Box>
            </Box>

            <Box className="metric-container">
              <Box className="metric-box">
                <Typography variant="subtitle1" className="metrics-title">
                  Engagement Metrics
                </Typography>

                <Typography variant="body2" className="total-calls">
                  Total Calls Made:
                  <Box component="span" className="total-calls-value">
                    <CountUp
                      end={engagementData.totalCallsMade}
                      duration={1.5}
                      separator=","
                    />
                  </Box>
                </Typography>

                <Box className="metrics-rows">
                  <MetricRow
                    icon={<Phone size={14} color="#4383ff" />}
                    label="Average Attempts per Lead"
                    value={displayValue(
                      engagementData.averageAttemptsPerLead,
                      "count"
                    )}
                  />

                  <MetricRow
                    icon={<Check size={14} color="#10b981" />}
                    label="First Call Success Rate"
                    value={displayValue(
                      engagementData.firstCallSuccessRate,
                      "dual"
                    )}
                  />

                  <MetricRow
                    icon={<ArrowRightCircle size={14} color="#f59e0b" />}
                    label="Call-back Rate"
                    value={displayValue(engagementData.callbackRate, "dual")}
                  />

                  <MetricRow
                    icon={<Check size={14} color="#10b981" />}
                    label="Success Rate"
                    value={displayValue(engagementData.successRate, "dual")}
                  />

                  <MetricRow
                    icon={<PhoneCall size={14} color="#4383ff" />}
                    label="Call Completion Rate"
                    value={displayValue(
                      engagementData.callCompletionRate,
                      "dual"
                    )}
                  />

                  <MetricRow
                    icon={<Users size={14} color="#10b981" />}
                    label="Follow-Up Calls"
                    value={displayValue(engagementData.followUpCalls, "dual")}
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

export default CallMetricsCard;
