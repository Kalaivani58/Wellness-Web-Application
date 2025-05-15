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
} from "@mui/material";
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
          const formattedChartData: ChartDataPoint[] = Object.keys(perDayData).map((date) => {
            const dayData = perDayData[date];
            const formattedDate = new Date(date).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
            });

            return {
              day: formattedDate,
              calls: dayData.attempts,
              adherence: dayData.adherence,
              completion: (dayData.completed / dayData.attempts) * 100,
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
              const engagementStatusCode: number = engagementResponse?.status?.code;
              const engagementMessage: string = engagementResponse?.status?.message;

              if (engagementStatusCode === 1000) {
                setEngagementData({
                  totalCallsMade: engagementResponse.data.totalCallsMade,
                  averageAttemptsPerLead: engagementResponse.data.averageAttemptsPerLead,
                  firstCallSuccessRate: engagementResponse.data.firstCallSuccessRate,
                  callbackRate: engagementResponse.data.callbackRate,
                  successRate: engagementResponse.data.successRate,
                  callCompletionRate: engagementResponse.data.callCompletionRate,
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


  return (
    <Card className="call-metrics-card">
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
        onClick={handleOpenMessageDialog}
      >
        {showMessageIcon && (
          <MessageCircle
            size={16}
            className="message-icon"
          />
        )}
      </Box>

      <CardContent className="card-content">
        <Box className="card-header">
          <Box className="title-container">
            <Phone size={20} color="#4383ff" className="title-icon" />
            <Typography variant="subtitle1" className="card-title">
              Total Calls Per Month
            </Typography>
          </Box>

          <Box className="toggle-container">
            <Box className="toggle-wrapper">
              <Box
                onClick={() => setViewMode("number")}
                className={`toggle-option ${viewMode === "number" ? "active" : ""}`}
              >
                <Typography variant="caption" className="toggle-text">
                  #
                </Typography>
              </Box>
              <Box
                onClick={() => setViewMode("percent")}
                className={`toggle-option ${viewMode === "percent" ? "active" : ""}`}
              >
                <Typography variant="caption" className="toggle-text">
                  %
                </Typography>
              </Box>
            </Box>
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
            {loading ? (
              <Box className="loading-container">
                <CircularProgress size={36} />
              </Box>
            ) : (
              <>
                <Box className="legend-container">
                  <Box className="legend-item">
                    <Box className="legend-dot calls-dot" />
                    <Typography variant="caption" className="legend-text">
                      No. of Calls
                    </Typography>
                  </Box>
                  <Box className="legend-item">
                    <Box className="legend-dot adherence-dot" />
                    <Typography variant="caption" className="legend-text">
                      Call Adherence
                    </Typography>
                  </Box>
                  <Box className="legend-item">
                    <Box className="legend-dot completion-dot" />
                    <Typography variant="caption" className="legend-text">
                      Call Completion
                    </Typography>
                  </Box>
                </Box>

                <Box className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={callsData.chartData}
                      margin={{ top: 5, right: 10, bottom: 20, left: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f0f0f0"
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
                        domain={[0, "dataMax + 10"]}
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
                      />
                      <Bar
                        dataKey="calls"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                        barSize={18}
                      />
                      <Line
                        type="monotone"
                        dataKey="adherence"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ r: 4, stroke: "#10b981", fill: "#10b981" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="completion"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ r: 4, stroke: "#f59e0b", fill: "#f59e0b" }}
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