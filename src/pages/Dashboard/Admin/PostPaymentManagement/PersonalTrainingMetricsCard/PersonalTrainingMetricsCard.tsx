import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCircle,
  X,
  RotateCcw,
  TrendingDown,
  Clock,
  DollarSign,
} from "lucide-react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import MessageIcon from "@mui/icons-material/Message";
import PTMIcon from "../../../../../assets/media/gif/personal_training_icon.gif";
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
import "./PersonalTrainingMetricsCard.scss";

interface ChartDataPoint {
  day: string;
  ptTaken: number;
  ptNotTaken: number;
  repeatPT: number;
  lossPT: number;
  averageSession: number;
  potentialRevenueGain: number;
}

interface PTData {
  chartData: ChartDataPoint[];
  totalPTTaken: number;
  totalPTNotTaken: number;
  overallAdherence: number;
}

interface OverallMetrics {
  totalPTTaken: number;
  totalPTNotTaken: number;
  repeatPT: number;
  lossPT: number;
  averageSession: number;
  potentialRevenueGain: number;
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

interface PersonalTrainingMetricsCardProps {
  branchId: number | null;
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
}

const getInitialPTData = (): PTData => ({
  chartData: [],
  totalPTTaken: 0,
  totalPTNotTaken: 0,
  overallAdherence: 0,
});

const getInitialOverallMetrics = (): OverallMetrics => ({
  totalPTTaken: 0,
  totalPTNotTaken: 0,
  repeatPT: 0,
  lossPT: 0,
  averageSession: 0,
  potentialRevenueGain: 0,
});

const PersonalTrainingMetricsCard: React.FC<
  PersonalTrainingMetricsCardProps
> = ({ branchId, refreshData, setRefreshData }) => {
  const [viewMode, setViewMode] = useState<"number" | "percent">("number");
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [ptData, setPTData] = useState<PTData>(getInitialPTData());
  const [overallMetrics, setOverallMetrics] = useState<OverallMetrics>(
    getInitialOverallMetrics()
  );
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [selectedBarData, setSelectedBarData] = useState<ChartDataPoint | null>(
    null
  );

  const showAlert = useCallback(
    (
      message: string,
      severity: "error" | "warning" | "info" | "success"
    ): void => {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    },
    []
  );

  const fetchData = useCallback(() => {
    setLoading(true);
    if (!branchId) {
      setLoading(false);
      setPTData(getInitialPTData());
      setOverallMetrics(getInitialOverallMetrics());
      return;
    }
    setLoading(true);
    apiGet(`${API.PERSONAL_TRAINING_METRICS_API}?branchId=${branchId}`)
      .then((response) => {
        if (response?.status?.code === 1000 && response.data.keyMetrics) {
          const keyMetrics = response.data.keyMetrics;

          const chartData = keyMetrics.map((metric: any) => ({
            day: metric.days,
            ptTaken: metric.ptTaken,
            ptNotTaken: metric.ptNotTaken,
            repeatPT: metric.repeatPt,
            lossPT: metric.lossPt,
            averageSession: metric.averageSession,
            potentialRevenueGain: metric.potentialRevenueGain,
          }));

          const totalPTTaken = keyMetrics.reduce(
            (sum: number, item: any) => sum + item.ptTaken,
            0
          );
          const totalPTNotTaken = keyMetrics.reduce(
            (sum: number, item: any) => sum + item.ptNotTaken,
            0
          );
          const totalRepeatPT = keyMetrics.reduce(
            (sum: number, item: any) => sum + item.repeatPt,
            0
          );
          const totalLossPT = keyMetrics.reduce(
            (sum: number, item: any) => sum + item.lossPt,
            0
          );
          const totalPotentialRevenueGain = keyMetrics.reduce(
            (sum: number, item: any) => sum + item.potentialRevenueGain,
            0
          );
          const averageSession =
            keyMetrics.length > 0
              ? keyMetrics.reduce(
                  (sum: number, item: any) => sum + item.averageSession,
                  0
                ) / keyMetrics.length
              : 0;
          const totalSessions = totalPTTaken + totalPTNotTaken;
          const overallAdherence =
            totalSessions > 0 ? (totalPTTaken / totalSessions) * 100 : 0;

          setPTData({
            chartData,
            totalPTTaken,
            totalPTNotTaken,
            overallAdherence,
          });

          setOverallMetrics({
            totalPTTaken,
            totalPTNotTaken,
            repeatPT: totalRepeatPT,
            lossPT: totalLossPT,
            averageSession,
            potentialRevenueGain: totalPotentialRevenueGain,
          });
        } else {
          showAlert(
            response?.status?.message || "Failed to fetch PT metrics",
            "error"
          );
          setPTData(getInitialPTData());
          setOverallMetrics(getInitialOverallMetrics());
        }
      })
      .catch(() => {
        showAlert("An error occurred while fetching PT metrics.", "error");
        setPTData(getInitialPTData());
        setOverallMetrics(getInitialOverallMetrics());
      })
      .finally(() => setLoading(false));
  }, [branchId, showAlert]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (refreshData) {
      fetchData();
      setRefreshData(false);
    }
  }, [refreshData, setRefreshData, fetchData]);

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setViewMode(newValue === "%" ? "percent" : "number");
    }
  };

  const calculatePercentage = (value: number, total: number): number => {
    if (total === 0 || isNaN(value) || isNaN(total)) return 0;
    return (value / total) * 100;
  };

  const displayValue = (
    value: number | null | undefined,
    metricType: "count" | "currency" | "decimal" | "dual",
    totalForPercent?: number
  ): string => {
    if (value === null || value === undefined) return "-";

    if (metricType === "dual" && viewMode === "percent") {
      const total =
        totalForPercent ??
        overallMetrics.totalPTTaken + overallMetrics.totalPTNotTaken;
      if (total === 0) return "0.0%";
      return `${calculatePercentage(value, total).toFixed(1)}%`;
    }
    if (metricType === "currency") return `₹${value.toLocaleString("en-IN")}`;
    if (metricType === "decimal") return value.toFixed(1);
    return value.toString();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const handleChartClick = (chartEvent: any) => {
    if (
      chartEvent &&
      chartEvent.activePayload &&
      chartEvent.activePayload.length > 0
    ) {
      const clickedDataPoint = chartEvent.activePayload[0]
        .payload as ChartDataPoint;
      setSelectedBarData(
        selectedBarData?.day === clickedDataPoint.day ? null : clickedDataPoint
      );
    } else {
      setSelectedBarData(null);
    }
  };

  const CustomBarWithTopBorder = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    const getStrokeColor = () => {
      if (fill === "#8979FF") return "#8979FF";
      if (fill === "#FF928A") return "#FF928A";
      return "#000000";
    };
    const getValue = () => {
      if (!payload) return "";
      if (fill === "#8979FF") return payload.ptTaken || "";
      if (fill === "#FF928A") return payload.ptNotTaken || "";
      return "";
    };
    const displayValue = getValue();
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fill}
          fillOpacity={0.6}
        />
        <line
          x1={x}
          y1={y}
          x2={x + width}
          y2={y}
          stroke={getStrokeColor()}
          strokeWidth={4}
        />
        {displayValue && height > 15 && (
          <text
            x={x + width / 2}
            y={y + height / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#000000"
            fontSize="11"
            style={{ userSelect: "none", pointerEvents: "none" }}
          >
            {displayValue}
          </text>
        )}
      </g>
    );
  };

  if (loading) {
    return (
      <Box className="pt-metrics-wrapper">
        <Card className="pt-metrics-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="pt-metrics-wrapper">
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
      <Card className="pt-metrics-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={PTMIcon}
                  alt="personal training"
                  className="filter-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Personal Training Metrics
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
            </Box>
          </Box>
          <Box className="main-content">
            <Box className="chart-container">
              <Box className="legend-container">
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper pt-taken-wrapper">
                    <Box className="legend-dot pt-taken-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    PT Taken
                  </Typography>
                </Box>
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper pt-not-taken-wrapper">
                    <Box className="legend-dot pt-not-taken-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    PT Not Taken
                  </Typography>
                </Box>
                <Box className="legend-item">
                  <Box className="legend-dot-wrapper repeat-pt-wrapper">
                    <Box className="legend-dot repeat-pt-dot" />
                  </Box>
                  <Typography variant="caption" className="legend-text">
                    Repeat PT
                  </Typography>
                </Box>
              </Box>
              <Box className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={ptData.chartData}
                    margin={{ top: 5, right: 30, bottom: 20, left: 10 }}
                    onClick={handleChartClick}
                  >
                    <CartesianGrid
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      vertical={false}
                      stroke="#e0e0e0"
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={true}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      label={{
                        value: "Days",
                        position: "insideBottom",
                        offset: -10,
                        style: { textAnchor: "middle", fontSize: 12 },
                      }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10 }}
                      domain={[0, "dataMax + 20"]}
                      tickCount={6}
                      allowDecimals={false}
                    />
                    <RechartsTooltip
                      formatter={(value: number, name: string) => {
                        if (name === "ptTaken") return [`${value}`, "PT Taken"];
                        if (name === "ptNotTaken")
                          return [`${value}`, "PT Not Taken"];
                        if (name === "repeatPT")
                          return [`${value}`, "Repeat PT"];
                        return [value, name];
                      }}
                      labelFormatter={(label: string) => (
                        <span style={{ fontSize: "10px", color: "#666" }}>
                          Days: {label}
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
                      dataKey="ptTaken"
                      stackId="a"
                      fill="#8979FF"
                      shape={<CustomBarWithTopBorder />}
                      barSize={60}
                    />
                    <Bar
                      dataKey="ptNotTaken"
                      stackId="a"
                      fill="#FF928A"
                      shape={<CustomBarWithTopBorder />}
                      barSize={60}
                    />
                    <Line
                      type="monotone"
                      dataKey="repeatPT"
                      stroke="#4ECDC4"
                      strokeWidth={2}
                      dot={{
                        r: 4,
                        stroke: "#4ECDC4",
                        fill: "white",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 6,
                        stroke: "#4ECDC4",
                        fill: "white",
                        strokeWidth: 2,
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </Box>
            </Box>
            <Box className="metric-container">
              <Box className="metric-box">
                <Typography variant="subtitle1" className="metrics-title">
                  {selectedBarData
                    ? `Key Metrics - Days ${selectedBarData.day}`
                    : "Key Metrics - Overall"}
                </Typography>
                <Box className="metrics-rows">
                  <MetricRow
                    icon={<CheckCircle size={14} color="#8B5FBF" />}
                    label="PT Taken"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.ptTaken
                        : overallMetrics.totalPTTaken,
                      "dual"
                    )}
                  />
                  <MetricRow
                    icon={<X size={14} color="#FF6B6B" />}
                    label="PT Not Taken"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.ptNotTaken
                        : overallMetrics.totalPTNotTaken,
                      "dual"
                    )}
                  />
                  <MetricRow
                    icon={<RotateCcw size={14} color="#4ECDC4" />}
                    label="Repeat PT"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.repeatPT
                        : overallMetrics.repeatPT,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<TrendingDown size={14} color="#4A90E2" />}
                    label="Loss PT"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.lossPT
                        : overallMetrics.lossPT,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<Clock size={14} color="#95C11F" />}
                    label="Average Session"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.averageSession
                        : overallMetrics.averageSession,
                      "decimal"
                    )}
                  />
                  <MetricRow
                    icon={<DollarSign size={14} color="#F39C12" />}
                    label="Potential Revenue Gain"
                    value={displayValue(
                      selectedBarData
                        ? selectedBarData.potentialRevenueGain
                        : overallMetrics.potentialRevenueGain,
                      "currency"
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
      <Box className="metric-icon-wrapper">
        <Box className="metric-icon">{icon}</Box>
      </Box>
      <Typography variant="body2" className="metric-label">
        {label}
      </Typography>
    </Box>
    <Typography variant="body2" className="metric-value">
      {value}
    </Typography>
  </Box>
);

export default PersonalTrainingMetricsCard;
