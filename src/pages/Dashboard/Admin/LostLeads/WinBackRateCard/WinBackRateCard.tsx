
import React, { useState, useEffect } from "react";
import {
  Phone,
  MessageCircle,
  Check,
  Clock,
  Users,
  ArrowRightCircle,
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
  Legend,
} from "recharts";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./WinBackRateCard.scss";

interface ChartDataPoint {
  day: string;
  attempts: number;
  winBackRate: number;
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
  const [selectedBucketIndex, setSelectedBucketIndex] = useState<number | null>(null);
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<HTMLElement | null>(null);

  // Summary metrics (overall by default)
  const [metricsTitle, setMetricsTitle] = useState<string>("Key Metrics - Overall");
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

    apiGet(API.GET_WINBACK_RATE_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: WinBackData = response.data;
          setWinBackData(data);
          
          // Transform data for chart
          const formattedChartData: ChartDataPoint[] = data.timeBuckets.map((bucket) => {
            // Calculate win back rate: (successfully reached / attempts) * 100
            const winBackRateValue = (bucket.successfullyReached / bucket.attempts) * 100;
            
            return {
              day: bucket.days,
              attempts: bucket.attempts,
              winBackRate: winBackRateValue.toFixed(0), // Convert to percentage, no decimals
            };
          });
          
          setChartData(formattedChartData);
          
          // Calculate summary metrics (overall)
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
    // Calculate overall metrics (sum or weighted average)
    const totalAttempts = timeBuckets.reduce((sum, bucket) => sum + bucket.attempts, 0);
    
    // Calculate weighted average time
    const weightedTime = timeBuckets.reduce((sum, bucket) => {
      const minutes = parseInt(bucket.avgTimeTaken.split(" ")[0]);
      return sum + (minutes * bucket.attempts);
    }, 0);
    const avgTime = Math.round(weightedTime / totalAttempts);
    
    const totalReached = timeBuckets.reduce((sum, bucket) => sum + bucket.successfullyReached, 0);
    const totalEngaged = timeBuckets.reduce((sum, bucket) => sum + bucket.engaged, 0);
    const avgScore = Math.round(timeBuckets.reduce((sum, bucket) => sum + bucket.winBackScore, 0) / timeBuckets.length);
    const totalRevenue = timeBuckets.reduce((sum, bucket) => sum + bucket.potentialRevenue, 0);
    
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

  const handleBarClick = (data: any, index: number): void => {
    const selectedBucket = winBackData.timeBuckets[index];
    setMetricsTitle(`Key Metrics - (${selectedBucket.days} Days)`);
    setCurrentMetrics({
      attempts: selectedBucket.attempts,
      avgTimeTaken: selectedBucket.avgTimeTaken,
      successfullyReached: selectedBucket.successfullyReached,
      engaged: selectedBucket.engaged,
      winBackScore: selectedBucket.winBackScore,
      potentialRevenue: selectedBucket.potentialRevenue,
    });
    setSelectedBucketIndex(index);
  };

  const formatIndianCurrency = (amount: number): string => {
    return `₹${(amount).toLocaleString('en-IN')}`;
  };

  // Custom tooltip for the chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{ backgroundColor: 'white', padding: '10px', border: '1px solid #ccc' }}>
          <p className="label">{`${label} Days`}</p>
          <p style={{ color: '#6366f1' }}>{`Attempts: ${payload[0].value}`}</p>
          <p style={{ color: '#10b981' }}>{`Win Back Rate: ${payload[1].value}%`}</p>
        </div>
      );
    }
    return null;
  };

  // Format metric values based on viewMode
  const formatMetricValue = (key: string, value: number): string | number => {
    if (viewMode === "percent" && (key === "successfullyReached" || key === "engaged" || key === "winBackScore")) {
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
              Win Back Rate
            </Typography>
          </Box>

          <Box className="header-actions">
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
            
            <IconButton 
              size="small" 
              onClick={handleOpenSettings}
              className="settings-button"
            >
              <MoreVertical size={18} />
            </IconButton>
            
            <Menu
              anchorEl={settingsAnchorEl}
              open={Boolean(settingsAnchorEl)}
              onClose={handleCloseSettings}
              PaperProps={{
                elevation: 3,
                sx: { minWidth: 150 }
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
                    <Box className="legend-dot calls-dot" />
                    <Typography variant="caption" className="legend-text">
                      Attempts
                    </Typography>
                  </Box>
                  <Box className="legend-item">
                    <Box className="legend-dot adherence-dot" />
                    <Typography variant="caption" className="legend-text">
                      Win Back Rate
                    </Typography>
                  </Box>
                </Box>

                <Box className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartData}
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
                        domain={[0, 500]} // Set fixed domain to match reference
                      />
                      <RechartsTooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="attempts"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                        barSize={18}
                        onClick={(data, index) => handleBarClick(data, index)}
                        cursor="pointer"
                      />
                      <Line
                        type="monotone"
                        dataKey="winBackRate"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ r: 4, stroke: "#10b981", fill: "#10b981" }}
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
                  icon={<Clock size={14} color="#10b981" />}
                  label="Avg. time taken"
                  value={currentMetrics.avgTimeTaken}
                />

                <MetricRow
                  icon={<Check size={14} color="#10b981" />}
                  label="Successfully Reached"
                  value={formatMetricValue("successfullyReached", currentMetrics.successfullyReached)}
                />

                <MetricRow
                  icon={<ArrowRightCircle size={14} color="#f59e0b" />}
                  label="Engaged"
                  value={formatMetricValue("engaged", currentMetrics.engaged)}
                />

                <MetricRow
                  icon={<Users size={14} color="#10b981" />}
                  label="Win Back Probability Score"
                  value={formatMetricValue("winBackScore", currentMetrics.winBackScore)}
                />

                <MetricRow
                  icon={<DollarSign size={14} color="#4383ff" />}
                  label="Potential Revenue Gain"
                  value={formatIndianCurrency(currentMetrics.potentialRevenue)}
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

export default WinBackRateCard;