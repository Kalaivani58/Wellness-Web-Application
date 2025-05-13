import React, { useState, useEffect } from "react";
import {
  Phone,
  MoreVertical,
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
  Tooltip,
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
import * as API from "../../../../constants/api";
import { apiGet } from "../../../../services/apiServices";

const CallMetricsCard = () => {
  // States
  const [viewMode, setViewMode] = useState("number");
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callsData, setCallsData] = useState({
    chartData: [],
    totalAttempts: 0,
    totalCompleted: 0,
    callAdherence: 0,
  });
  const [engagementData, setEngagementData] = useState({
    totalCallsMade: 0,
    averageAttemptsPerLead: 0,
    firstCallSuccessRate: 0,
    callbackRate: 0,
    successRate: 0,
    callCompletionRate: 0,
    followUpCalls: 0,
  });

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch calls summary data using apiGet from apiServices
        const callsResponse = await apiGet(API.GET_CALLS_SUMMARY_API);

        // Fetch engagement summary data using apiGet from apiServices
        const engagementResponse = await apiGet(API.GET_ENGAGEMENT_SUMMARY_API);

        if (
          callsResponse.status.code === 1000 &&
          engagementResponse.status.code === 1000
        ) {
          // Process calls data for chart
          const perDayData = callsResponse.data.perday;
          const formattedChartData = Object.keys(perDayData).map((date) => {
            const dayData = perDayData[date];
            // Format date to show only day (e.g., "May 01")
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

          // Process engagement data
          setEngagementData({
            totalCallsMade: engagementResponse.data.totalCallsMade,
            averageAttemptsPerLead:
              engagementResponse.data.averageAttemptsPerLead,
            firstCallSuccessRate: engagementResponse.data.firstCallSuccessRate,
            callbackRate: engagementResponse.data.callbackRate,
            successRate: engagementResponse.data.successRate,
            callCompletionRate: engagementResponse.data.callCompletionRate,
            followUpCalls: engagementResponse.data.followUpCalls,
          });
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching call metrics data:", error);
        // Use fallback data in case of API failure
        setCallsData({
          chartData: [
            { day: "May 01", calls: 10, adherence: 100, completion: 100 },
            { day: "May 02", calls: 11, adherence: 90.91, completion: 80.91 },
            { day: "May 03", calls: 12, adherence: 83.33, completion: 73.33 },
            { day: "May 04", calls: 13, adherence: 82.31, completion: 92.31 },
            { day: "May 05", calls: 14, adherence: 85.71, completion: 75.71 },
          ],
          totalAttempts: 60,
          totalCompleted: 54,
          callAdherence: 90,
        });

        setEngagementData({
          totalCallsMade: 250,
          averageAttemptsPerLead: 83.33,
          firstCallSuccessRate: 75.0,
          callbackRate: 65.0,
          successRate: 36.0,
          callCompletionRate: 80.0,
          followUpCalls: 60,
        });

        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Display value based on view mode and metric type
  const displayValue = (value, metricType) => {
    if (value === null || value === undefined) return "";

    // For percentage metrics that should always show % regardless of view mode
    if (metricType === "alwaysPercent") {
      return `${value.toFixed(1)}%`;
    }

    // For count metrics that should NEVER show as percentage
    if (metricType === "count") {
      return value; // Return raw value for count metrics
    }

    // For dual metrics (can be shown in both formats)
    if (metricType === "dual") {
      return viewMode === "percent" ? `${value.toFixed(1)}%` : value.toFixed(1);
    }

    // Default formatting for other metrics
    return viewMode === "percent" ? `${value.toFixed(1)}%` : value.toFixed(0);
  };

  // Menu handlers
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Message dialog handlers
  const handleOpenMessageDialog = () => {
    setMessageDialogOpen(true);
  };

  const handleCloseMessageDialog = () => {
    setMessageDialogOpen(false);
  };

  return (
    <Card
      sx={{
        position: "relative",
        borderRadius: "12px",
        boxShadow:
          "0 4px 12px rgba(49, 226, 170, 0.3), 0 2px 4px rgba(0, 0, 0, 0.15)",
        width: "755px",
        height: "360px",
        overflow: "hidden",
      }}
    >
      {/* Blue line with message icon on hover */}
      <Box
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "4px",
          height: "40px",
          backgroundColor: "#2979ff",
          borderTopLeftRadius: "8px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onClick={handleOpenMessageDialog}
      >
        {showMessageIcon && (
          <MessageCircle
            size={16}
            style={{
              position: "absolute",
              color: "#fff",
              backgroundColor: "#2979ff",
              borderRadius: "50%",
              padding: "4px",
              left: "20px",
            }}
          />
        )}
      </Box>

      <CardContent sx={{ p: 2.5, height: "100%" }}>
        {/* Card Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Phone size={20} color="#4383ff" style={{ marginRight: "8px" }} />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 500, fontSize: "16px" }}
            >
              Total Calls Per Month
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            {/* Toggle for # and % view - Oval style */}
            <Box
              sx={{
                bgcolor: "#f1f3f5",
                borderRadius: 10,
                mr: 1,
                display: "flex",
                padding: "1px",
                height: "20px",
              }}
            >
              <Box
                onClick={() => setViewMode("number")}
                sx={{
                  bgcolor: viewMode === "number" ? "#2979ff" : "transparent",
                  color: viewMode === "number" ? "white" : "text.secondary",
                  px: 1.5,
                  py: 0.2,
                  borderRadius: "12px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "5px",
                  height: "18px",
                }}
              >
                <Typography variant="caption" fontSize="11px" fontWeight="bold">
                  #
                </Typography>
              </Box>
              <Box
                onClick={() => setViewMode("percent")}
                sx={{
                  bgcolor: viewMode === "percent" ? "#2979ff" : "transparent",
                  color: viewMode === "percent" ? "white" : "text.secondary",
                  px: 1.5,
                  py: 0.2,
                  borderRadius: "12px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "5px",
                  height: "18px",
                }}
              >
                <Typography variant="caption" fontSize="11px" fontWeight="bold">
                  %
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Subtitle with call adherence */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Typography
            variant="body1"
            sx={{
              color: "#2EAD84",
              fontWeight: 500,
              fontSize: "22px",
              mb: 1.5,
            }}
          >
            Overall Call Adherence{" "}
            {displayValue(callsData.callAdherence, "dual")}
          </Typography>
        </Box>

        {/* Main Content */}
        <Box sx={{ display: "flex", height: "calc(100% - 70px)" }}>
          {/* Left side: Chart */}
          <Box sx={{ flex: "0 0 60%", pr: 2 }}>
            {loading ? (
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CircularProgress size={36} />
              </Box>
            ) : (
              <>
                {/* Legend */}
                <Box
                  sx={{ display: "flex", mb: 1.5, gap: 2, flexWrap: "wrap" }}
                >
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: "#6366f1",
                        mr: 1,
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      No. of Calls
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: "#10b981",
                        mr: 1,
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      Call Adherence
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: "#f59e0b",
                        mr: 1,
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      Call Completion
                    </Typography>
                  </Box>
                </Box>

                {/* Chart */}
                <Box sx={{ height: "calc(100% - 50px)", width: "100%" }}>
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
                        formatter={(value, name) => {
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

          {/* Right side: Metrics */}
          <Box sx={{ flex: "0 0 40%", position: "relative" }}>
            <Box
              sx={{
                border: "1px solid #f0f0f0",
                borderRadius: "10px",
                p: 2,
                height: "calc(100% - 70px)",
                boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                backgroundColor: "#fafbfc",
                position: "absolute",
                width: "calc(100% - 100px)",
                top: "-10px",
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  mb: 1.5,
                  fontSize: "18px",
                  color: "#424242",
                }}
              >
                Engagement Metrics
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  mb: 1.5,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  color: "#424242",
                }}
              >
                Total Calls Made:
                <Box component="span" sx={{ ml: 0.5 }}>
                  <CountUp
                    end={engagementData.totalCallsMade}
                    duration={1.5}
                    separator=","
                  />
                </Box>
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {/* Each metric with dotted border */}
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

// Helper component for metrics rows with dotted border
const MetricRow = ({ icon, label, value }) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderBottom: "1px dotted #e0e0e0",
      pb: 0.7,
    }}
  >
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <Box sx={{ mr: 1 }}>{icon}</Box>
      <Typography variant="body2" sx={{ color: "#424242" }}>
        {label}
      </Typography>
    </Box>
    <Typography
      variant="body2"
      sx={{
        fontWeight: 600,
        minWidth: "40px",
        textAlign: "right",
        color: "#0277bd",
      }}
    >
      {value}
    </Typography>
  </Box>
);

export default CallMetricsCard;
