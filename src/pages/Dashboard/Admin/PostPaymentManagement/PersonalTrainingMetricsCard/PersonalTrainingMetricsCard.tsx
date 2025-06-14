import React, { useState, useEffect } from "react";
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
  IconButton,
  Menu,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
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
import CountUp from "react-countup";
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

interface EngagementData {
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

const PersonalTrainingMetricsCard: React.FC = () => {
  const [viewMode, setViewMode] = useState<"number" | "percent">("number");
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [messageDialogOpen, setMessageDialogOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [ptData, setPTData] = useState<PTData>({
    chartData: [],
    totalPTTaken: 0,
    totalPTNotTaken: 0,
    overallAdherence: 0,
  });
  const [engagementData, setEngagementData] = useState<EngagementData>({
    totalPTTaken: 0,
    totalPTNotTaken: 0,
    repeatPT: 0,
    lossPT: 0,
    averageSession: 0,
    potentialRevenueGain: 0,
  });
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [selectedBarData, setSelectedBarData] = useState<ChartDataPoint | null>(null);
  const CustomBarWithTopBorder = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    const getStrokeColor = () => {
      if (payload && payload.dataKey === 'ptTaken') return '#8979FF';
      if (payload && payload.dataKey === 'ptNotTaken') return '#FF928A';
      if (fill === '#8979FF') return '#8979FF';
      if (fill === '#FF928A') return '#FF928A';

      return '#000000';
    };
    const getValue = () => {
      if (!payload) return '';
      if (fill === '#8979FF') return payload.ptTaken || '';
      if (fill === '#FF928A') return payload.ptNotTaken || '';
      return '';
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
            y={y + height / 3}
            textAnchor="middle"
            fill="#000000"
            fontSize="11"

            style={{
              userSelect: 'none',
              pointerEvents: 'none'
            }}
          >
            {displayValue}
          </text>
        )}
      </g>
    );
  };

  const mockPTData: PTData = {
    chartData: [
      { day: "0-30", ptTaken: 20, ptNotTaken: 15, repeatPT: 5, lossPT: 2, averageSession: 2.5, potentialRevenueGain: 30000 },
      { day: "31-60", ptTaken: 15, ptNotTaken: 10, repeatPT: 8, lossPT: 3, averageSession: 3.0, potentialRevenueGain: 45000 },
      { day: "61-90", ptTaken: 12, ptNotTaken: 8, repeatPT: 7, lossPT: 1, averageSession: 3.5, potentialRevenueGain: 40000 },
      { day: ">90", ptTaken: 13, ptNotTaken: 7, repeatPT: 5, lossPT: 4, averageSession: 2.8, potentialRevenueGain: 25000 },
    ],
    totalPTTaken: 60,
    totalPTNotTaken: 40,
    overallAdherence: 60.0,
  };

  const mockEngagementData: EngagementData = {
    totalPTTaken: 60,
    totalPTNotTaken: 40,
    repeatPT: 25,
    lossPT: 10,
    averageSession: 3.2,
    potentialRevenueGain: 140000,
  };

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


    setTimeout(() => {
      setPTData(mockPTData);
      setEngagementData(mockEngagementData);
      setLoading(false);
    }, 1000);
  };

  const resetPTData = (): void => {
    setPTData({
      chartData: [],
      totalPTTaken: 0,
      totalPTNotTaken: 0,
      overallAdherence: 0,
    });
  };

  const resetEngagementData = (): void => {
    setEngagementData({
      totalPTTaken: 0,
      totalPTNotTaken: 0,
      repeatPT: 0,
      lossPT: 0,
      averageSession: 0,
      potentialRevenueGain: 0,
    });
  };

  const calculatePercentage = (value: number, total: number): number => {
    if (total === 0 || isNaN(value) || isNaN(total)) return 0;
    return (value / total) * 100;
  };

  const displayValue = (
    value: number | null | undefined,
    metricType: "alwaysPercent" | "count" | "dual" | "currency" | "decimal",
    totalPT?: number
  ): string => {
    if (value === null || value === undefined) return "-";

    if (metricType === "alwaysPercent") {
      return `${value.toFixed(1)}%`;
    }
    if (metricType === "count") {
      return value.toString();
    }
    if (metricType === "currency") {
      return `₹${value.toLocaleString('en-IN')}`;
    }
    if (metricType === "decimal") {
      return value.toFixed(1);
    }
    if (metricType === "dual") {
      if (viewMode === "percent") {
        if (!totalPT || totalPT === 0) return "-";
        const percentage = calculatePercentage(value, totalPT);
        return `${percentage.toFixed(1)}%`;
      } else {
        return value.toString();
      }
    }
    return value.toFixed(1);
  };

  const displayOverallAdherence = (): string => {
    if (ptData.totalPTTaken === 0 || ptData.totalPTNotTaken === 0) return "-";

    if (viewMode === "percent") {
      const total = ptData.totalPTTaken + ptData.totalPTNotTaken;
      const percentage = calculatePercentage(ptData.totalPTTaken, total);
      return `${percentage.toFixed(1)}%`;
    } else {
      return ptData.overallAdherence.toFixed(1);
    }
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const handleChartClick = (chartEvent: any) => {
    if (chartEvent && chartEvent.activePayload && chartEvent.activePayload.length > 0) {
      const clickedDataPoint = chartEvent.activePayload[0].payload as ChartDataPoint;
      if (selectedBarData && selectedBarData.day === clickedDataPoint.day) {
        setSelectedBarData(null);
      } else {
        setSelectedBarData(clickedDataPoint);
      }
    } else {

      setSelectedBarData(null);
    }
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
                        style: { textAnchor: "middle", fontSize: 12 }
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
                        if (name === "ptNotTaken") return [`${value}`, "PT Not Taken"];
                        if (name === "repeatPT") return [`${value}`, "Repeat PT"];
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
                      fillOpacity={0.6}
                      radius={[0, 0, 0, 0]}
                      shape={<CustomBarWithTopBorder />}
                      barSize={60}
                    />
                    <Bar
                      dataKey="ptNotTaken"
                      stackId="a"
                      fill="#FF928A"
                      fillOpacity={0.6}
                      radius={[0, 0, 0, 0]}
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
                      selectedBarData ? selectedBarData.ptTaken : engagementData.totalPTTaken,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<X size={14} color="#FF6B6B" />}
                    label="PT Not Taken"
                    value={displayValue(
                      selectedBarData ? selectedBarData.ptNotTaken : engagementData.totalPTNotTaken,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<RotateCcw size={14} color="#4ECDC4" />}
                    label="Repeat PT"
                    value={displayValue(
                      selectedBarData ? selectedBarData.repeatPT : engagementData.repeatPT,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<TrendingDown size={14} color="#4A90E2" />}
                    label="Loss PT"
                    value={displayValue(
                      selectedBarData ? selectedBarData.lossPT : engagementData.lossPT,
                      "count"
                    )}
                  />
                  <MetricRow
                    icon={<Clock size={14} color="#95C11F" />}
                    label="Average Session"
                    value={displayValue(
                      selectedBarData ? selectedBarData.averageSession : engagementData.averageSession,
                      "decimal"
                    )}
                  />
                  <MetricRow
                    icon={<DollarSign size={14} color="#F39C12" />}
                    label="Potential Revenue Gain"
                    value={displayValue(
                      selectedBarData ? selectedBarData.potentialRevenueGain : engagementData.potentialRevenueGain,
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