import React, { useState, useEffect } from "react";
import { Settings } from "lucide-react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import lostCustomerRepeatRateIcon from "../../../../../assets/media/gif/lost_customer_repeat_rate_icon.gif";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./LostCustomerRepeatRateCard.scss";

type LostCustomerRepeatRateCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
};

interface BucketData {
  label: string;
  retained: number;
  lost_again: number;
}

interface LostCustomerRepeatRateResponse {
  repeatRate: number;
  retained: number;
  lostAgain: number;
  buckets: BucketData[];
}

interface ChartDataPoint {
  day: string;
  repeatRate: number;
  retained: number;
  lostAgain: number;
  repeatRatePercent: number;
  retainedPercent: number;
  lostAgainPercent: number;
  backgroundBase: number;
}

const CustomDot = (props: any) => {
  const { cx, cy, dataKey } = props;
  const isLostAgain = dataKey.includes("lostAgain");
  const outerFillColor = isLostAgain ? "#FF8787" : "#9FE2BF";
  const innerColor = isLostAgain ? "#FF5A5F" : "#6FD195";

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={5}
        stroke={outerFillColor}
        strokeWidth={2}
        fill="transparent"
      />
      <circle
        cx={cx}
        cy={cy}
        r={3}
        fill={innerColor}
        stroke={outerFillColor}
        strokeWidth={1}
      />
    </g>
  );
};

const CustomActiveDot = (props: any) => {
  const { cx, cy, dataKey } = props;
  const isLostAgain = dataKey.includes("lostAgain");
  const outerFillColor = isLostAgain ? "#FF8787" : "#9FE2BF";
  const innerColor = isLostAgain ? "#FF5A5F" : "#6FD195";

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={7}
        stroke={outerFillColor}
        strokeWidth={2}
        fill="transparent"
      />
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill={innerColor}
        stroke={outerFillColor}
        strokeWidth={1}
      />
    </g>
  );
};

const formatDayRange = (label: string): string => {
  switch (label) {
    case "30":
      return "0-30";
    case "60":
      return "31-60";
    case "90":
      return "61-90";
    case ">90":
      return ">90";
    default:
      return label;
  }
};

const LostCustomerRepeatRateCard: React.FC<LostCustomerRepeatRateCardProps> = ({
  refreshData,
  setRefreshData,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [repeatRateData, setRepeatRateData] =
    useState<LostCustomerRepeatRateResponse | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const ticks = chartData.map((item) => item.day);
  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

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
    handleMenuClose();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const processChartData = (data: LostCustomerRepeatRateResponse): void => {
    if (!data || !data.buckets) {
      setChartData([]);
      return;
    }

    const processedData: ChartDataPoint[] = data.buckets.map((bucket) => {
      const total = bucket.retained + bucket.lost_again;
      const repeatRate = calculateRepeatRate(bucket);
      const retainedPercent = total > 0 ? (bucket.retained / total) * 100 : 0;
      const lostAgainPercent =
        total > 0 ? (bucket.lost_again / total) * 100 : 0;

      return {
        day: bucket.label,
        repeatRate: repeatRate,
        retained: bucket.retained,
        lostAgain: bucket.lost_again,
        repeatRatePercent: repeatRate,
        retainedPercent: retainedPercent,
        lostAgainPercent: lostAgainPercent,
        backgroundBase: 100,
      };
    });

    setChartData(processedData);
  };

  const calculateRepeatRate = (bucket: BucketData): number => {
    const total = bucket.retained + bucket.lost_again;
    if (total === 0) return 0;
    return (bucket.retained / total) * 100;
  };

  const resetData = (): void => {
    setRepeatRateData(null);
    setChartData([]);
  };

  useEffect(() => {
    fetchLostCustomerRepeatRate();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchLostCustomerRepeatRate();
      setRefreshData(false);
    }
  }, [refreshData]);

  const fetchLostCustomerRepeatRate = (): void => {
    setLoading(true);
    apiGet(API.GET_LOST_CUSTOMER_REPEAT_RATE)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const lostCustomerData = response.data;
          setRepeatRateData({
            repeatRate: lostCustomerData.repeatRate,
            retained: lostCustomerData.retained,
            lostAgain: lostCustomerData.lostAgain,
            buckets: lostCustomerData.buckets,
          });
          processChartData(lostCustomerData);
        } else {
          showAlert(
            message || "Failed to fetch lost customer repeat rate data",
            "error"
          );
          resetData();
        }
        setLoading(false);
      })
      .catch((error) => {
        showAlert(
          "Error occurred while fetching lost customer repeat rate data. Please try again.",
          "error"
        );
        resetData();
        setLoading(false);
      });
  };

  const getDataKey = (
    baseKey: "retained" | "lostAgain"
  ): "retained" | "lostAgain" | "retainedPercent" | "lostAgainPercent" =>
    showPercentage ? (`${baseKey}Percent` as any) : baseKey;

  const yMax = React.useMemo<number>(() => {
    const values = chartData.flatMap((item) => [
      item[getDataKey("retained")] as number,
      item[getDataKey("lostAgain")] as number,
    ]);

    const rawMax = Math.max(0, ...values);
    return showPercentage ? 100 : Math.max(rawMax, 100);
  }, [chartData, getDataKey, showPercentage]);
  const yTicks = React.useMemo<number[]>(() => {
    const step = 20;
    const count = Math.ceil(yMax / step);
    return Array.from({ length: count + 1 }, (_, i) => i * step);
  }, [yMax]);

  if (loading) {
    return (
      <Box className="lost-customer-repeat-rate-wrapper">
        <Card className="lost-customer-repeat-rate-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }
  return (
    <Box className="lost-customer-repeat-rate-wrapper">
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
      <Card className="lost-customer-repeat-rate-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="title-icon-wrapper">
                <img
                  src={lostCustomerRepeatRateIcon}
                  alt="Lost Customer Repeat Rate Icon"
                  className="title-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Lost Customer Repeat Rate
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
                  <Settings size={14} style={{ marginRight: 8 }} />
                  <Typography variant="body2">Settings</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Box>
          <Box className="metrics-summary">
            <Box className="metric-item repeat-rate">
              <Typography variant="body2" className="metric-label">
                Repeat Rate (%) -
              </Typography>
              <Typography variant="body2" className="metric-value positive">
                {repeatRateData?.repeatRate || 0}
              </Typography>
            </Box>
            <Box className="metric-item retained">
              <Typography variant="body2" className="metric-label">
                Retained -
              </Typography>
              <Typography variant="body2" className="metric-value positive">
                {showPercentage
                  ? `${(
                      ((repeatRateData?.retained ?? 0) /
                        ((repeatRateData?.retained ?? 0) +
                          (repeatRateData?.lostAgain ?? 0))) *
                        100 || 0
                    ).toFixed(1)}%`
                  : repeatRateData?.retained || 0}
              </Typography>
            </Box>
            <Box className="metric-item lost-again">
              <Typography variant="body2" className="metric-label">
                Lost Again -
              </Typography>
              <Typography variant="body2" className="metric-value negative">
                {showPercentage
                  ? `${(
                      ((repeatRateData?.lostAgain ?? 0) /
                        ((repeatRateData?.retained ?? 0) +
                          (repeatRateData?.lostAgain ?? 0))) *
                        100 || 0
                    ).toFixed(1)}%`
                  : repeatRateData?.lostAgain ?? 0}
              </Typography>
            </Box>
          </Box>
          <Box className="chart-container">
            <>
              <ResponsiveContainer width="90%" height={135}>
                <ComposedChart
                  data={chartData.map((item) => ({
                    ...item,
                    backgroundBase: 100,
                  }))}
                  margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                >
                  <defs>
                    <linearGradient
                      id="colorRetained"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#6FD195" stopOpacity={0.4} />
                      <stop
                        offset="100%"
                        stopColor="#6FD195"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                    <linearGradient
                      id="colorLostAgain"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#FF5A5F" stopOpacity={0.4} />
                      <stop
                        offset="100%"
                        stopColor="#FF5A5F"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#ccc"
                    strokeOpacity={1}
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={{
                      stroke: "#ccc",
                      strokeWidth: 1,
                    }}
                    tick={(props) => {
                      const { x, y, payload } = props;
                      return (
                        <text
                          x={x}
                          y={y + 10}
                          textAnchor="middle"
                          fill="#666"
                          fontSize={10}
                        >
                          {payload.value}
                        </text>
                      );
                    }}
                    dy={5}
                    label={{
                      value: "Days",
                      position: "insideBottom",
                      offset: 0,
                      fontSize: 10,
                      style: { marginTop: 10 },
                    }}
                    ticks={["30", "60", "90", ">90"]}
                    padding={{ left: 5 }}
                    allowDuplicatedCategory={false}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10 }}
                    domain={[0, yMax]}
                    dx={-5}
                    interval={0}
                    width={50}
                    ticks={yTicks}
                    padding={{ top: 0, bottom: 0 }}
                    label={{
                      fontSize: 8,
                      value: showPercentage ? "No. of Leads" : "No. of Leads",
                      angle: -90,
                      position: "insideLeft",
                      offset: -3,
                      style: { textAnchor: "middle", fontSize: 10 },
                    }}
                    tickFormatter={(value: number) =>
                      showPercentage ? `${value}` : `${value}`
                    }
                  />
                  <RechartsTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const uniquePayload = payload.filter(
                          (entry, index, self) =>
                            index ===
                            self.findIndex((e) => e.dataKey === entry.dataKey)
                        );

                        return (
                          <div
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.89)",
                              border: "1px solid #ccc",
                              borderRadius: "4px",
                              padding: "8px",
                              fontSize: "12px",
                              boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
                            }}
                          >
                            <p
                              style={{ margin: 0, fontWeight: 100 }}
                            >{`Day Range: ${formatDayRange(String(label))}`}</p>
                            {uniquePayload.map((entry, index) => {
                              let labelText = "";
                              if (entry.dataKey === getDataKey("retained")) {
                                labelText = "Retained Customers";
                              } else if (
                                entry.dataKey === getDataKey("lostAgain")
                              ) {
                                labelText = "Lost Again";
                              } else {
                                labelText = entry.name || "";
                              }

                              return (
                                <div
                                  key={`item-${index}`}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    marginTop: "4px",
                                  }}
                                >
                                  <span
                                    style={{
                                      display: "inline-block",
                                      width: "10px",
                                      height: "10px",
                                      backgroundColor: entry.color,
                                      borderRadius: "50%",
                                      marginRight: "8px",
                                    }}
                                  ></span>
                                  <span
                                    style={{
                                      color:
                                        entry.dataKey === getDataKey("retained")
                                          ? "#6FD195"
                                          : "#FF5A5F",
                                    }}
                                  >
                                    {`${labelText}: ${
                                      showPercentage
                                        ? `${entry.value}%`
                                        : entry.value
                                    }`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="linear"
                    dataKey={getDataKey("retained")}
                    fill="url(#colorRetained)"
                    stroke="none"
                    fillOpacity={1}
                    isAnimationActive={true}
                  />
                  <Area
                    type="linear"
                    dataKey={getDataKey("lostAgain")}
                    stroke="none"
                    fillOpacity={0.5}
                    fill="url(#colorLostAgain)"
                    isAnimationActive={true}
                  />
                  <Line
                    type="linear"
                    dataKey={getDataKey("lostAgain")}
                    stroke={"#FF5A5F"}
                    strokeWidth={2}
                    dot={<CustomDot />}
                    activeDot={<CustomActiveDot />}
                    isAnimationActive={true}
                  />
                  <Line
                    type="linear"
                    dataKey={getDataKey("retained")}
                    stroke={"#6FD195"}
                    strokeWidth={2}
                    dot={<CustomDot />}
                    activeDot={<CustomActiveDot />}
                    isAnimationActive={true}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LostCustomerRepeatRateCard;
